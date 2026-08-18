from langchain_groq import ChatGroq
from app.core.config import settings

llm = ChatGroq(
    model=settings.MODEL_NAME,
    groq_api_key=settings.API_KEY
)

for chunk in llm.stream("hello"):
    print(chunk.content, end="")