from sqlalchemy.orm import Session

from app.models.message import Message
from app.models.conversation import Conversation


def get_messages(
    conversation_id: str,
    user_id:str,
    cursor_id: int | None,
    limit: int,
    db: Session
):
    print("---------------------------------------------------")
    print("enterd service ")

    conversation = (
    db.query(Conversation)
    .filter(
        Conversation.conversation_id == conversation_id,
        Conversation.user_id == user_id
    )
    .first())

    if not conversation:
        raise ValueError(
            "Conversation not found"
        )

    query = (
        db.query(Message)
        .filter(
            Message.conversation_id == conversation_id
        )
    )

    if cursor_id is not None:
        query = query.filter(
            Message.id < cursor_id
        )

    messages = (
        query
        .order_by(Message.id.desc())
        .limit(limit + 1)
        .all()
    )

    has_more = len(messages) > limit

    if has_more:
        messages = messages[:limit]

    messages.reverse()
    print("fetched messages")

    return {
        "messages": messages,
        "has_more": has_more
    }


def save_message(conversation_id: str,role: str,content: str,db: Session):
    message = Message(
        conversation_id=conversation_id,
        role=role,
        content=content
    )

    db.add(message)
    db.commit()
    db.refresh(message)

    return message

def increment_message_count(
        conversation: Conversation,
        db: Session
):
    conversation.message_count += 1

    db.commit()

    db.refresh(conversation)

    return conversation