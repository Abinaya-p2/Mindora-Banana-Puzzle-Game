
from sqlalchemy import Column, Integer, Boolean, DateTime, ForeignKey
from sqlalchemy.sql import func

from app.database.connection import Base


class UserLevelProgress(Base):
    __tablename__ = "user_level_progress"

    progress_id = Column(Integer, primary_key=True, index=True)

    user_id = Column(
        Integer,
        ForeignKey("users.user_id"),
        nullable=False
    )

    level_id = Column(
        Integer,
        ForeignKey("game_levels.level_id"),
        nullable=False
    )

    is_unlocked = Column(Boolean, default=False)
    is_completed = Column(Boolean, default=False)
    highest_score = Column(Integer, default=0)

    updated_at = Column(
        DateTime,
        server_default=func.now(),
        onupdate=func.now()
    )
