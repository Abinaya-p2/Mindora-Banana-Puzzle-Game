
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from typing import List

from app.database.connection import get_db
from app.models.user import User
from app.schemas.game_result import (
    GameResultCreate,
    GameResultResponse,
    GameStatisticsResponse
)
from app.services.game_result_service import (
    create_game_result,
    get_game_history,
    get_game_statistics
)
from app.routes.dependencies import get_current_user


router = APIRouter(
    prefix="/api/game/results",
    tags=["Game Results"]
)


# =========================
# SAVE GAME RESULT
# =========================

@router.post(
    "",
    response_model=GameResultResponse
)
def save_game_result(
    result_data: GameResultCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return create_game_result(
        db=db,
        user_id=current_user.user_id,
        result_data=result_data
    )


# =========================
# GET GAME HISTORY
# =========================

@router.get(
    "",
    response_model=List[GameResultResponse]
)
def game_history(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return get_game_history(
        db=db,
        user_id=current_user.user_id
    )


# =========================
# GET GAME STATISTICS
# =========================

@router.get(
    "/statistics",
    response_model=GameStatisticsResponse
)
def game_statistics(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return get_game_statistics(
        db=db,
        user_id=current_user.user_id
    )
