
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.models.user import User
from app.models.game_level import GameLevel
from app.models.user_level_progress import UserLevelProgress
from app.schemas.user_level_progress import (
    UserLevelProgressUpdate,
    UserLevelProgressResponse
)
from app.routes.dependencies import get_current_user


# Create Router
router = APIRouter(
    prefix="/api/game/progress",
    tags=["Game Progress"]
)


# 1. Initialize Game Progress
@router.post("/initialize")
def initialize_game_progress(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    levels = (
        db.query(GameLevel)
        .filter(GameLevel.is_active == True)
        .order_by(GameLevel.level_number)
        .all()
    )

    if not levels:
        raise HTTPException(
            status_code=404,
            detail="No active game levels found"
        )

    created_count = 0

    for index, level in enumerate(levels):

        existing_progress = db.query(UserLevelProgress).filter(
            UserLevelProgress.user_id == current_user.user_id,
            UserLevelProgress.level_id == level.level_id
        ).first()

        if not existing_progress:
            new_progress = UserLevelProgress(
                user_id=current_user.user_id,
                level_id=level.level_id,
                is_unlocked=(index == 0),
                is_completed=False,
                highest_score=0
            )

            db.add(new_progress)
            created_count += 1

    db.commit()

    return {
        "success": True,
        "message": "Game progress initialized successfully",
        "created_levels": created_count
    }


# 2. Get User Progress
@router.get("/", response_model=list[UserLevelProgressResponse])
def get_user_progress(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    progress = db.query(UserLevelProgress).filter(
        UserLevelProgress.user_id == current_user.user_id
    ).all()

    return progress


# 3. Get Dashboard Progress with Dynamic Player Title
@router.get("/dashboard")
def get_dashboard_progress(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    results = (
        db.query(GameLevel, UserLevelProgress)
        .join(
            UserLevelProgress,
            GameLevel.level_id == UserLevelProgress.level_id
        )
        .filter(
            UserLevelProgress.user_id == current_user.user_id,
            GameLevel.is_active == True
        )
        .order_by(GameLevel.level_number)
        .all()
    )

    progress_data = [
        {
            "level_id": level.level_id,
            "level_number": level.level_number,
            "level_name": level.level_name,
            "total_puzzles": level.total_puzzles,
            "is_unlocked": progress.is_unlocked,
            "is_completed": progress.is_completed,
            "highest_score": progress.highest_score,
            "updated_at": progress.updated_at
        }
        for level, progress in results
    ]

    # Find the highest unlocked level
    current_level = max(
        (
            item["level_number"]
            for item in progress_data
            if item["is_unlocked"]
        ),
        default=1
    )

    # Generate dynamic player title
    if current_level >= 3:
        player_title = "Solver"
    elif current_level == 2:
        player_title = "Explorer"
    else:
        player_title = "Beginner"

    return {
        "user_id": current_user.user_id,
        "current_level": current_level,
        "player_title": player_title,
        "progress": progress_data
    }


# 4. Update Level Progress
@router.put(
    "/{level_id}",
    response_model=UserLevelProgressResponse
)
def update_level_progress(
    level_id: int,
    progress_data: UserLevelProgressUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    level = db.query(GameLevel).filter(
        GameLevel.level_id == level_id,
        GameLevel.is_active == True
    ).first()

    if not level:
        raise HTTPException(
            status_code=404,
            detail="Game level not found"
        )

    progress = db.query(UserLevelProgress).filter(
        UserLevelProgress.user_id == current_user.user_id,
        UserLevelProgress.level_id == level_id
    ).first()

    if not progress:
        raise HTTPException(
            status_code=404,
            detail="Level progress not found"
        )

    if not progress.is_unlocked:
        raise HTTPException(
            status_code=403,
            detail="This level is locked"
        )

    # Update completion status
    progress.is_completed = (
        progress.is_completed or progress_data.is_completed
    )

    # Keep the highest score
    progress.highest_score = max(
        progress.highest_score or 0,
        progress_data.highest_score
    )

    # Unlock the next level after completion
    if progress.is_completed:

        next_level = (
            db.query(GameLevel)
            .filter(
                GameLevel.level_number > level.level_number,
                GameLevel.is_active == True
            )
            .order_by(GameLevel.level_number)
            .first()
        )

        if next_level:
            next_progress = db.query(UserLevelProgress).filter(
                UserLevelProgress.user_id == current_user.user_id,
                UserLevelProgress.level_id == next_level.level_id
            ).first()

            if not next_progress:
                next_progress = UserLevelProgress(
                    user_id=current_user.user_id,
                    level_id=next_level.level_id,
                    is_unlocked=True,
                    is_completed=False,
                    highest_score=0
                )

                db.add(next_progress)

            else:
                next_progress.is_unlocked = True

    db.commit()
    db.refresh(progress)

    return progress
