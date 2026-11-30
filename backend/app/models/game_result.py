from sqlalchemy import (
    Column,
    Integer,
    Boolean,
    DateTime,
    ForeignKey
)
from sqlalchemy.sql import func

from app.database.connection import Base


class GameResult(Base):
    __tablename__ = "game_results"

    result_id = Column(
        Integer,
        primary_key=True,
        index=True
    )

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

    score = Column(Integer, default=0, nullable=False)

    correct_answers = Column(Integer, default=0, nullable=False)

    total_questions = Column(Integer, default=0, nullable=False)

    is_won = Column(Boolean, default=False, nullable=False)

    played_at = Column(
        DateTime,
        server_default=func.now(),
        nullable=False
    )