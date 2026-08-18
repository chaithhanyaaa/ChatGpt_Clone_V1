from sqlalchemy import Column
from sqlalchemy import Integer
from sqlalchemy import String,Text
from sqlalchemy import DateTime,ForeignKey

from datetime import datetime

from app.core.database import Base
class Conversation(Base):

    __tablename__ = "conversations"

    user_id = Column(
        Integer,
        ForeignKey("users.id"),
        primary_key=True
    )

    

    conversation_id = Column(
        String(36),
        primary_key=True
    )

    title = Column(
        String(255),
        nullable=False
    )

    updated_at = Column(
        DateTime,
        nullable=False
    )






    



    title = Column(
        String(255),
        nullable=False
    )

    summary = Column(
        Text,
        nullable=True
    )

    message_count = Column(
        Integer,
        default=0,
        nullable=False
    )

    created_at = Column(
        DateTime,
        default=datetime.utcnow
    )

    updated_at = Column(
        DateTime,
        default=datetime.utcnow,
        onupdate=datetime.utcnow
    )