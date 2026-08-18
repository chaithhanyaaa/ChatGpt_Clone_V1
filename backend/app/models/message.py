from datetime import datetime

from sqlalchemy import Column
from sqlalchemy import BigInteger
from sqlalchemy import String
from sqlalchemy import Text
from sqlalchemy import DateTime

from app.core.database import Base


class Message(Base):

    __tablename__ = "messages"

    id = Column(
        BigInteger,
        primary_key=True,
        autoincrement=True
    )

    conversation_id = Column(
        String(100),
        nullable=False,
        index=True
    )

    role = Column(
        String(20),
        nullable=False
    )

    content = Column(
        Text,
        nullable=False
    )

    created_at = Column(
        DateTime,
        default=datetime.utcnow,
        nullable=False
    )