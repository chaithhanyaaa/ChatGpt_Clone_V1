from langchain_groq import ChatGroq
from app.core.config import settings
llm=ChatGroq(
    model=settings.MODEL_NAME,
    temperature=0.0,
    groq_api_key=settings.API_KEY
)
