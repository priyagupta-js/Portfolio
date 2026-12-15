"""Request/response models for POST /chat and the verdict the LLM must return."""

from typing import Literal

from pydantic import BaseModel, Field, field_validator

MAX_MESSAGE_CHARS = 500
MAX_TURN_CHARS = 1000
MAX_HISTORY_TURNS = 10

# Page sections the bot may point to (ids of the sections on the page, without "#").
SectionId = Literal["work", "how", "experience", "services", "skills", "about", "contact"]


class ChatTurn(BaseModel):
    role: Literal["user", "assistant"]
    content: str = Field(min_length=1, max_length=MAX_TURN_CHARS)


class ChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=MAX_MESSAGE_CHARS)
    history: list[ChatTurn] = Field(default_factory=list, max_length=MAX_HISTORY_TURNS)

    @field_validator("message")
    @classmethod
    def not_blank(cls, v: str) -> str:
        v = v.strip()
        if not v:
            raise ValueError("message must not be blank")
        return v


class Source(BaseModel):
    label: str
    href: str


class ChatResponse(BaseModel):
    reply: str
    in_scope: bool
    sources: list[Source] = Field(default_factory=list)


# Why a question was not answered; picks which polite reply the backend sends.
RefusalKind = Literal["none", "personal", "off_topic"]


class LLMVerdict(BaseModel):
    """The JSON object the model must produce."""

    in_scope: bool
    refusal: RefusalKind = "none"
    answer: str = ""
    sections: list[SectionId] = Field(default_factory=list)


VERDICT_JSON_SCHEMA: dict = LLMVerdict.model_json_schema()
