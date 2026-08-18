from datetime import datetime

from pydantic import BaseModel,Field


class ChatResponse(BaseModel):
    conversation_id: str
    title: str
    updated_at: datetime



class ChatRequest(BaseModel):
    conversation_id: str | None = None
    message: str = Field(
        min_length=1,
        max_length=10000
    )