
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.models.game_result import GameResult
from app.models.user_level_progress import UserLevelProgress


# Create a new game result
def create_game_result(db: Session, user_id: int, result_data):

    game_result = GameResult(
        user_id=user_id,
        level_id=result_data.level_id,
        score=result_data.score,
        correct_answers=result_data.correct_answers,
        total_questions=result_data.total_questions,
        is_won=result_data.is_won
    )

    db.add(game_result)
    db.commit()
    db.refresh(game_result)

    return game_result


# Get game history for the logged-in user
def get_game_history(db: Session, user_id: int):

    return (
        db.query(GameResult)
        .filter(GameResult.user_id == user_id)
        .order_by(GameResult.played_at.desc(), GameResult.result_id.desc())
        .all()
    )


# Get game statistics for the logged-in user
def get_game_statistics(db: Session, user_id: int):

    # Total Score: Sum of completed levels' highest scores
    total_score = db.query(
        func.coalesce(
            func.sum(UserLevelProgress.highest_score), 0
        )
    ).filter(
        UserLevelProgress.user_id == user_id,
        UserLevelProgress.is_completed == True
    ).scalar()

    # Personal Best: Highest score from completed levels
    personal_best = db.query(
        func.coalesce(
            func.max(UserLevelProgress.highest_score), 0
        )
    ).filter(
        UserLevelProgress.user_id == user_id,
        UserLevelProgress.is_completed == True
    ).scalar()

    # Get game results for the user
    results = db.query(GameResult).filter(
        GameResult.user_id == user_id
    )

    # Total games played
    games_played = results.count()

    # Total games won
    games_won = results.filter(
        GameResult.is_won == True
    ).count()

    # Calculate win rate
    win_rate = (
        (games_won / games_played) * 100
        if games_played > 0
        else 0
    )

    return {
        "total_score": int(total_score or 0),
        "personal_best": int(personal_best or 0),
        "games_played": games_played,
        "games_won": games_won,
        "win_rate": round(win_rate, 2)
    }
