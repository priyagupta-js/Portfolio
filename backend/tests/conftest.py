import json
from pathlib import Path

import pytest

from app.chatbot import ChatService, KnowledgeStore, Replies

FIXTURE_CONTENT = Path(__file__).parent / "fixtures" / "content.json"
REPLIES = Replies(
    personal="Personal reply.",
    off_topic="Off-topic reply.",
    unclear="Unclear reply.",
    greeting="Greeting reply.",
    thanks="Thanks reply.",
    goodbye="Goodbye reply.",
)


class FakeLLM:
    """Returns canned output and records the messages it was sent."""

    def __init__(self, reply: str | Exception = ""):
        self.reply = reply
        self.calls: list[list[dict]] = []

    async def complete(self, messages: list[dict]) -> str:
        self.calls.append(messages)
        if isinstance(self.reply, Exception):
            raise self.reply
        return self.reply


def verdict(in_scope: bool, answer: str = "", sections: list[str] | None = None, refusal: str = "none") -> str:
    return json.dumps({"in_scope": in_scope, "refusal": refusal, "answer": answer, "sections": sections or []})


@pytest.fixture
def content() -> dict:
    return json.loads(FIXTURE_CONTENT.read_text(encoding="utf-8"))


@pytest.fixture
def make_service():
    def _make(llm: FakeLLM, source: str = str(FIXTURE_CONTENT)) -> ChatService:
        return ChatService(KnowledgeStore(source), llm, REPLIES, history_turns=6)

    return _make
