
from pydantic import BaseModel, Field
from datetime import datetime


# Save Level Progress Schema
class UserLevelProgressUpdate(BaseModel):
    is_completed: bool = False
    highest_score: int = Field(default=0, ge=0)
    
# User Level Progress Response Schema
class UserLevelProgressResponse(BaseModel):
    progress_id: int
    user_id: int
    level_id: int
    is_unlocked: bool
    is_completed: bool
    highest_score: int
    updated_at: datetime

    model_config = {
        "from_attributes": True
    }
