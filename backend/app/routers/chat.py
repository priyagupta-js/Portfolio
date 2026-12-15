import logging
from functools import lru_cache

from fastapi import APIRouter, Depends, HTTPException, Request

from app.chatbot import (
    ChatRequest,
    ChatResponse,
    ChatService,
    KnowledgeStore,
    KnowledgeUnavailable,
    LLMError,
    NvidiaClient,
    Replies,
)
from app.chatbot.ratelimit import RateLimiter
from app.config import settings

logger = logging.getLogger(__name__)
router = APIRouter(tags=["chat"])

per_ip_limiter = RateLimiter(settings.chat_rate_limit_per_minute)
global_limiter = RateLimiter(settings.chat_global_limit_per_minute)


def client_ip(request: Request) -> str:
    # Render sits behind a proxy: the visitor's IP is the first X-Forwarded-For entry.
    forwarded = request.headers.get("x-forwarded-for", "")
    if forwarded:
        return forwarded.split(",")[0].strip()
    return request.client.host if request.client else "unknown"


def rate_limit(request: Request) -> None:
    if not per_ip_limiter.allow(client_ip(request)) or not global_limiter.allow("all"):
        raise HTTPException(status_code=429, detail="Too many questions. Please wait a minute and try again.")


@lru_cache
def _build_service() -> ChatService:
    return ChatService(
        knowledge=KnowledgeStore(settings.resolved_content_source, settings.content_cache_seconds),
        llm=NvidiaClient(
            api_key=settings.nvidia_api_key,
            base_url=settings.nvidia_base_url,
            model=settings.nvidia_model,
            timeout=settings.nvidia_timeout_seconds,
            guided_json=settings.nvidia_guided_json,
        ),
        replies=Replies(
            personal=settings.chat_personal_reply,
            off_topic=settings.chat_off_topic_reply,
            unclear=settings.chat_unclear_reply,
            greeting=settings.chat_greeting_reply,
            thanks=settings.chat_thanks_reply,
            goodbye=settings.chat_goodbye_reply,
        ),
        history_turns=settings.chat_history_turns,
    )


def get_chat_service() -> ChatService:
    if not settings.nvidia_api_key:
        raise HTTPException(status_code=503, detail="The assistant is not configured.")
    return _build_service()


@router.post("/chat", response_model=ChatResponse, dependencies=[Depends(rate_limit)])
async def chat(body: ChatRequest, service: ChatService = Depends(get_chat_service)) -> ChatResponse:
    try:
        return await service.answer(body)
    except (LLMError, KnowledgeUnavailable) as exc:
        logger.error("chat failed: %s", exc)
        # The frontend falls back to its pre-written answers on any non-200.
        raise HTTPException(status_code=503, detail="The assistant is unavailable right now.") from None
