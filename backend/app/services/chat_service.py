from sqlalchemy.orm import Session
from app.models.conversation import Conversation
import uuid
from fastapi import HTTPException

from app.services.redis_service import (
    create_conversation,
    verify_conversation_owner,
    generate_conversation_id
)

from sqlalchemy.orm import Session

from fastapi import HTTPException

from app.models.conversation import Conversation

def get_chats(user_id: int,db: Session):
  chats = (
    db.query(Conversation)
    .filter(
        Conversation.user_id == user_id
    )
    .order_by(
        Conversation.updated_at.desc()
    )
    .all()
  )
  return chats


def process_chat():
    pass






def get_or_create_conversation_id(
        conversation_id: str | None,
        user_id: int
):
    
    # Existing Conversation
    if conversation_id:

        is_owner = verify_conversation_owner(
            conversation_id,
            user_id
        )

        if not is_owner:
            raise HTTPException(
                status_code=403,
                detail="Unauthorized access to conversation"
            )

        return conversation_id

    # New Conversation
    new_conversation_id = generate_conversation_id()

    create_conversation(
        conversation_id=new_conversation_id,
        user_id=user_id
    )

    return new_conversation_id