"""The chat flow: small talk -> pre-filter -> knowledge -> LLM -> verdict -> fixed polite reply for refusals."""

import logging
from dataclasses import dataclass

from app.chatbot.guard import classify, small_talk
from app.chatbot.knowledge import KnowledgeStore
from app.chatbot.llm import LLMClient, parse_verdict
from app.chatbot.prompt import build_messages
from app.chatbot.schemas import ChatRequest, ChatResponse, ChatTurn, Source

logger = logging.getLogger(__name__)


@dataclass(frozen=True)
class Replies:
    """Fixed texts the backend sends instead of the model's words."""

    personal: str  # personal question (family, age, salary...)
    off_topic: str  # not about the portfolio (weather, coding help...)
    unclear: str  # the model's output couldn't be used
    greeting: str = "Hi! How can I help you?"  # "hi", "hello", "good morning"
    thanks: str = "Happy to help!"  # "thanks", "ok", "great"
    goodbye: str = "Thanks for stopping by!"  # "bye", "see you"

    def refusals(self) -> set[str]:
        return {self.personal, self.off_topic, self.unclear}

    def for_small_talk(self, kind: str) -> str:
        return {"greeting": self.greeting, "thanks": self.thanks, "goodbye": self.goodbye}[kind]


def drop_refused_turns(history: list[ChatTurn], replies: Replies) -> list[ChatTurn]:
    """Remove refused exchanges (the question and the fixed reply).

    A chat full of "I can only answer..." replies nudges the model to keep refusing
    valid questions, and those turns carry no facts.
    """
    fixed = replies.refusals()
    kept: list[ChatTurn] = []
    for turn in history:
        if turn.role == "assistant" and turn.content in fixed:
            if kept and kept[-1].role == "user":
                kept.pop()
            continue
        kept.append(turn)
    return kept


class ChatService:
    def __init__(self, knowledge: KnowledgeStore, llm: LLMClient, replies: Replies, history_turns: int = 6):
        self.knowledge = knowledge
        self.llm = llm
        self.replies = replies
        self.history_turns = history_turns

    def _refuse(self, kind: str) -> ChatResponse:
        text = self.replies.personal if kind == "personal" else self.replies.off_topic
        return ChatResponse(reply=text, in_scope=False)

    async def answer(self, req: ChatRequest) -> ChatResponse:
        chat = small_talk(req.message)
        if chat:
            logger.info("chat source=smalltalk kind=%s q=%r", chat, req.message[:120])
            return ChatResponse(reply=self.replies.for_small_talk(chat), in_scope=True)

        kind = classify(req.message)
        if kind:
            logger.info("chat source=prefilter refusal=%s q=%r", kind, req.message[:120])
            return self._refuse(kind)

        knowledge = await self.knowledge.get()
        history = drop_refused_turns(req.history, self.replies)
        messages = build_messages(knowledge, history, req.message, self.history_turns)
        raw = await self.llm.complete(messages)
        verdict = parse_verdict(raw)

        if verdict is None:
            logger.warning("chat source=llm unparseable output q=%r raw=%r", req.message[:120], raw[:300])
            return ChatResponse(reply=self.replies.unclear, in_scope=False)

        logger.info(
            "chat source=llm in_scope=%s refusal=%s q=%r", verdict.in_scope, verdict.refusal, req.message[:120]
        )
        if not verdict.in_scope:
            # Never show the model's own words for a refusal.
            return self._refuse(verdict.refusal)
        if not verdict.answer.strip():
            return ChatResponse(reply=self.replies.unclear, in_scope=False)

        sources: list[Source] = []
        for section in dict.fromkeys(verdict.sections):  # dedupe, keep order
            label = knowledge.section_labels.get(section)
            if label and len(sources) < 2:
                sources.append(Source(label=label, href=f"#{section}"))

        return ChatResponse(reply=verdict.answer.strip(), in_scope=True, sources=sources)
