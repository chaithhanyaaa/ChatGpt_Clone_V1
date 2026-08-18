import json

from app.core.redis_client import redis_client

def add_recent_message(
        conversation_id: str,
        role: str,
        content: str
):

    print("ADDING TO:", conversation_id)

    key = f"recent:{conversation_id}"

    message = {
        "role": role,
        "content": content
    }

    redis_client.rpush(
        key,
        json.dumps(message)
    )

    print(
        "LIST LENGTH:",
        redis_client.llen(key)
    )

    redis_client.ltrim(
        key,
        -20,
        -1
    )
def get_recent_messages(conversation_id: str):

    key = f"recent:{conversation_id}"

    messages = redis_client.lrange(
        key,
        0,
        -1
    )

    return [
        json.loads(message)
        for message in messages
    ]


import uuid


def generate_conversation_id() -> str:
    return str(uuid.uuid4())

def create_conversation(
        conversation_id: str,
        user_id: int
):
    
    key = f"conversation:{conversation_id}"

    data = {
        "conversation_id": conversation_id,
        "user_id": user_id,
        "summary": "",
        "message_count": 0
    }

    redis_client.set(
        key,
        json.dumps(data)
    )





def get_conversation(
        conversation_id: str
):

    key = f"conversation:{conversation_id}"

    data = redis_client.get(key)

    if not data:
        return None

    return json.loads(data)



def verify_conversation_owner(
        conversation_id: str,
        user_id: int
):
    conversation = get_conversation(
        conversation_id
    )

    if not conversation:
        return False

    return (
        conversation["user_id"]
        == user_id
    )



def save_summary(
        conversation_id: str,
        summary: str
):
    
    key = f"summary:{conversation_id}"

    redis_client.set(
        key,
        summary
    )


def get_summary(
        conversation_id: str
):
    
    key = f"summary:{conversation_id}"

    summary = redis_client.get(key)

    if not summary:
        return ""

    return summary

def increment_message_count(
        conversation_id: str
) -> int:

    key = f"count:{conversation_id}"

    return redis_client.incr(key)


def reset_message_count(
        conversation_id: str
):

    key = f"count:{conversation_id}"

    redis_client.set(
        key,
        0
    )