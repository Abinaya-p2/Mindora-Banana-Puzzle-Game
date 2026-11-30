
from pydantic import BaseModel, Field


# Create Game Level Schema
class GameLevelCreate(BaseModel):
    level_number: int = Field(gt=0)
    level_name: str = Field(min_length=1, max_length=100)
    total_puzzles: int = Field(default=10, gt=0)
    is_active: bool = True


# Game Level Response Schema
class GameLevelResponse(BaseModel):
    level_id: int
    level_number: int
    level_name: str
    total_puzzles: int
    is_active: bool

    model_config = {
        "from_attributes": True
    }
