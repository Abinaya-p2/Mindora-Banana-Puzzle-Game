
from pydantic import BaseModel, Field
from datetime import datetime


# Create Game Result
class GameResultCreate(BaseModel):
    level_id: int
    score: int = Field(ge=0)
    correct_answers: int = Field(ge=0)
    total_questions: int = Field(gt=0)
    is_won: bool


# Game Result Response
class GameResultResponse(BaseModel):
    result_id: int
    user_id: int
    level_id: int
    score: int
    correct_answers: int
    total_questions: int
    is_won: bool
    played_at: datetime

    model_config = {"from_attributes": True}


# Game Statistics Response
class GameStatisticsResponse(BaseModel):
    total_score: int
    personal_best: int
    games_played: int
    games_won: int
    win_rate: float
