from fastapi import APIRouter
from fastapi import Depends
from fastapi import BackgroundTasks
from typing import List
from sqlalchemy.orm import Session
from fastapi.responses import StreamingResponse
from app.schemas.chat import ChatResponse
from app.schemas.chat import ChatRequest
from app.services.chat_service import get_chats
from app.core.database import get_db


from app.core.dependencies import (
    get_current_user
)

from app.services.chat_service import (
    get_or_create_conversation_id
)

from app.services.redis_service import (
    add_recent_message
)

from app.services.context_service import (
    build_context
)

from app.services.llm_service import (stream_chat_response)

from app.services.persistence_service import (
    save_conversation_async,
    save_message_async,
    increment_message_count_async
)


router = APIRouter(
    prefix="/chat",
    tags=["Chat"]
)


@router.post("/")
def chat(
        request: ChatRequest,
        background_tasks: BackgroundTasks,
        current_user=Depends(get_current_user)):

    is_new_chat = request.conversation_id is None

    conversation_id = get_or_create_conversation_id(
        request.conversation_id,
        current_user
    )

    # Save conversation only for new chats
    if is_new_chat:

        background_tasks.add_task(
            save_conversation_async,
            conversation_id,
            current_user,
            request.message[:50]
        )

    add_recent_message(
        conversation_id=conversation_id,
        role="user",
        content=request.message
    )

    background_tasks.add_task(
        save_message_async,
        conversation_id,
        "user",
        request.message
    )

    background_tasks.add_task(
        increment_message_count_async,
        conversation_id
    )

    # Build context
    context = build_context(
        conversation_id
    )

    # Stream response
    return StreamingResponse(
        stream_chat_response(
            conversation_id,
            context,
            background_tasks
        ),
        media_type="text/plain",
        headers={"X-Conversation-ID": conversation_id}
    )



@router.get(
    "/",
    response_model=List[ChatResponse]
)
def fetch_chats(
    user_id = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    return get_chats(
        user_id=user_id,
        db=db
    )

