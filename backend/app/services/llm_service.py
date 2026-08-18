
from fastapi import BackgroundTasks
from app.services.persistence_service import increment_message_count_async,save_message_async
from app.services.redis_service import increment_message_count
from app.services.redis_service import (
    add_recent_message,reset_message_count
)
from app.services.summary_service import generate_summary
from app.core.llm import llm as model
import json


llm=model
def generate_response(context: str):

    response = llm.invoke(
        context
    )

    return response.content




def stream_chat_response(
        conversation_id: str,
        context: str,
        background_tasks:BackgroundTasks
):

    yield json.dumps({
        "type": "conversation",
        "conversation_id": conversation_id
    }) + "\n"

    full_response = ""

    for chunk in llm.stream(
        context
    ):

        if chunk.content:

            full_response += chunk.content

            yield chunk.content

    add_recent_message(
        conversation_id=conversation_id,
        role="assistant",
        content=full_response
    )

    background_tasks.add_task(
    save_message_async,
    conversation_id,
    "assistant",
    full_response
)

    background_tasks.add_task(
        increment_message_count_async,
        conversation_id
    )

    count = increment_message_count(
    conversation_id
)

    if count % 20 == 0:
        background_tasks.add_task(
            generate_summary,
            conversation_id
        )
        reset_message_count(
        conversation_id
    )


