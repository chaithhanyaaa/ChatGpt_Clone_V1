from datetime import datetime
from typing import List

from pydantic import BaseModel


class MessageResponse(BaseModel):

    id: int
    role: str
    content: str
    created_at: datetime

    class Config:
        from_attributes = True


class MessageListResponse(BaseModel):

    messages: List[MessageResponse]
    has_more: bool