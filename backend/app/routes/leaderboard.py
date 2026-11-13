
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.database.connection import get_db
from app.models.user import User
from app.models.user_level_progress import UserLevelProgress
from app.routes.dependencies import get_current_user


router = APIRouter(
    prefix="/api/leaderboard",
    tags=["Leaderboard"]
)


# ==========================================
# GET ALL USERS RANKED BY TOTAL SCORE
# ==========================================

def get_ranked_users(db: Session):

    results = (
        db.query(
            User.user_id,
            User.username,
            User.profile_image,
            func.coalesce(
                func.sum(UserLevelProgress.highest_score), 0
            ).label("total_score")
        )
        .outerjoin(
            UserLevelProgress,
            User.user_id == UserLevelProgress.user_id
        )
        .group_by(
            User.user_id,
            User.username,
            User.profile_image
        )
        .order_by(
            func.coalesce(
                func.sum(UserLevelProgress.highest_score), 0
            ).desc(),
            User.username.asc()
        )
        .all()
    )

    leaderboard = []

    previous_score = None
    current_rank = 0

    for position, row in enumerate(results, start=1):

        total_score = int(row.total_score or 0)

        # Equal scores receive the same rank
        if total_score != previous_score:
            current_rank = position

        leaderboard.append({
            "rank": current_rank,
            "user_id": row.user_id,
            "username": row.username,
            "profile_image": row.profile_image,
            "total_score": total_score
        })

        previous_score = total_score

    return leaderboard


# ==========================================
# 1. COMPLETE LEADERBOARD API
# ==========================================

@router.get("/")
def get_leaderboard(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    leaderboard = get_ranked_users(db)

    return {
        "success": True,
        "total_users": len(leaderboard),
        "leaderboard": leaderboard
    }


# ==========================================
# 2. LOGGED-IN USER RANK API
# ==========================================

@router.get("/me")
def get_my_leaderboard_rank(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    leaderboard = get_ranked_users(db)

    my_result = next(
        (
            player for player in leaderboard
            if player["user_id"] == current_user.user_id
        ),
        None
    )

    return {
        "success": True,
        "my_rank": my_result
    }
