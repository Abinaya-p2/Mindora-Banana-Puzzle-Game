
from sqlalchemy import Column, Integer, String, Boolean

from app.database.connection import Base


class GameLevel(Base):
    __tablename__ = "game_levels"

    level_id = Column(Integer, primary_key=True, index=True)
    level_number = Column(Integer, nullable=False)
    level_name = Column(String(100), nullable=False)
    total_puzzles = Column(Integer, default=10)
    is_active = Column(Boolean, default=True)
