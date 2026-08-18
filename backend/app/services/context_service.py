from app.services.redis_service import (
    get_summary,
    get_recent_messages
)


def build_context(
        conversation_id: str
):

    summary = get_summary(
        conversation_id
    )

   
    recent_messages = get_recent_messages(conversation_id)

    print("RECENT MESSAGE COUNT:", len(recent_messages))
    print(recent_messages)

    context_parts = []

    if summary:
        context_parts.append(
            f"Conversation Summary:\n{summary}"
        )

    context_parts.append(
        "\nRecent Messages:"
    )

    for message in recent_messages:

        context_parts.append(
            f"{message['role']}: {message['content']}"
        )

    return "\n".join(
        context_parts
    )