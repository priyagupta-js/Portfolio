"""NVIDIA API client (OpenAI-compatible /chat/completions) and verdict parsing."""

import json
import re
from typing import Protocol

import httpx
from pydantic import ValidationError

from app.chatbot.schemas import VERDICT_JSON_SCHEMA, LLMVerdict


class LLMError(Exception):
    """The LLM API failed (network, HTTP error, or unexpected response)."""


class LLMClient(Protocol):
    async def complete(self, messages: list[dict]) -> str: ...


class NvidiaClient:
    def __init__(
        self,
        api_key: str,
        base_url: str,
        model: str,
        timeout: float = 30.0,
        guided_json: bool = True,
        transport: httpx.AsyncBaseTransport | None = None,
    ):
        self.api_key = api_key
        self.base_url = base_url.rstrip("/")
        self.model = model
        self.timeout = timeout
        self.guided_json = guided_json
        self._transport = transport

    def _payload(self, messages: list[dict], guided: bool) -> dict:
        payload: dict = {
            "model": self.model,
            "messages": messages,
            "temperature": 0.2,
            "max_tokens": 400,
            "stream": False,
        }
        if guided:
            payload["nvext"] = {"guided_json": VERDICT_JSON_SCHEMA}
        return payload

    async def complete(self, messages: list[dict]) -> str:
        headers = {"Authorization": f"Bearer {self.api_key}", "Accept": "application/json"}
        try:
            async with httpx.AsyncClient(timeout=self.timeout, transport=self._transport) as client:
                url = f"{self.base_url}/chat/completions"
                r = await client.post(url, json=self._payload(messages, self.guided_json), headers=headers)
                if r.status_code in (400, 422) and self.guided_json:
                    # Some models don't accept guided decoding: retry once without it.
                    r = await client.post(url, json=self._payload(messages, False), headers=headers)
                if r.status_code >= 400:
                    raise LLMError(f"NVIDIA API returned HTTP {r.status_code}")
                data = r.json()
                return data["choices"][0]["message"]["content"] or ""
        except httpx.HTTPError as exc:
            raise LLMError(f"NVIDIA API request failed: {exc.__class__.__name__}") from exc
        except (KeyError, IndexError, TypeError, ValueError) as exc:
            raise LLMError("Unexpected NVIDIA API response") from exc


_FENCE = re.compile(r"^```(?:json)?\s*|\s*```$", re.IGNORECASE)


def parse_verdict(raw: str) -> LLMVerdict | None:
    """Parse the model output into a verdict; None if it isn't valid JSON of that shape."""
    text = _FENCE.sub("", (raw or "").strip())
    start, end = text.find("{"), text.rfind("}")
    if start == -1 or end <= start:
        return None
    try:
        return LLMVerdict.model_validate(json.loads(text[start : end + 1]))
    except (ValueError, ValidationError):
        return None
