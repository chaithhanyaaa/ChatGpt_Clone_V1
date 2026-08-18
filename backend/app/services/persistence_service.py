from app.core.database import SessionLocal

from app.models.conversation import Conversation
from app.models.message import Message


def save_conversation_async(
        conversation_id: str,
        user_id: int,
        title: str = "New Chat"
):

    db = SessionLocal()

    try:

        conversation = Conversation(
            conversation_id=conversation_id,
            user_id=user_id,
            title=title
        )

        db.add(conversation)

        db.commit()

    except Exception as e:

        db.rollback()

        print(
            f"Conversation Save Error: {e}"
        )

    finally:

        db.close()


def save_message_async(
        conversation_id: str,
        role: str,
        content: str
):

    db = SessionLocal()

    try:

        message = Message(
            conversation_id=conversation_id,
            role=role,
            content=content
        )

        db.add(message)

        db.commit()

    except Exception as e:

        db.rollback()

        print(
            f"Message Save Error: {e}"
        )

    finally:

        db.close()


def increment_message_count_async(
        conversation_id: str
):

    db = SessionLocal()

    try:

        conversation = (
            db.query(Conversation)
            .filter(
                Conversation.conversation_id
                == conversation_id
            )
            .first()
        )

        if conversation:

            conversation.message_count += 1

            db.commit()

    except Exception as e:

        db.rollback()

        print(
            f"Message Count Error: {e}"
        )

    finally:

        db.close()


def update_summary_async(
        conversation_id: str,
        summary: str
):

    db = SessionLocal()

    try:

        conversation = (
            db.query(Conversation)
            .filter(
                Conversation.conversation_id
                == conversation_id
            )
            .first()
        )

        if conversation:

            conversation.summary = summary

            db.commit()

    except Exception as e:

        db.rollback()

        print(
            f"Summary Update Error: {e}"
        )

    finally:

        db.close()