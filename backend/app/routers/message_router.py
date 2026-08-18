from fastapi import APIRouter
from fastapi import Depends
from app.core.dependencies import get_current_user

from sqlalchemy.orm import Session

from app.core.database import get_db

from app.schemas.message import (
    MessageListResponse
)

from app.services.message_service import (
    get_messages
)

router = APIRouter(
    prefix="/messages",
    tags=["Messages"]
)


@router.get("/{conversation_id}",response_model=MessageListResponse)
def fetch_messages(
    conversation_id: str,
    cursor_id: int | None = None,
    limit: int = 10,
    current_user = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    print("------------------------------------------")
    print("entered router")

    temp=get_messages(
        conversation_id=conversation_id,
        cursor_id=cursor_id,
        user_id=current_user,
        limit=limit,
        db=db
    )
    print("leaving router")
    return temp