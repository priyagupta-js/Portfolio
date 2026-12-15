import asyncio
import json

import httpx
import pytest

from app.chatbot.llm import LLMError, NvidiaClient, parse_verdict

MESSAGES = [{"role": "user", "content": "hi"}]


def ok(content: str) -> httpx.Response:
    return httpx.Response(200, json={"choices": [{"message": {"role": "assistant", "content": content}}]})


def client(handler, guided: bool = True) -> NvidiaClient:
    return NvidiaClient("key-123", "https://api.test/v1", "test/model", guided_json=guided,
                        transport=httpx.MockTransport(handler))


def test_sends_openai_style_request_with_guided_json():
    seen: list[httpx.Request] = []

    def handler(req):
        seen.append(req)
        return ok('{"in_scope": true, "answer": "Hi"}')

    assert asyncio.run(client(handler).complete(MESSAGES)) == '{"in_scope": true, "answer": "Hi"}'
    req = seen[0]
    body = json.loads(req.content)
    assert str(req.url) == "https://api.test/v1/chat/completions"
    assert req.headers["authorization"] == "Bearer key-123"
    assert body["model"] == "test/model" and body["messages"] == MESSAGES and body["stream"] is False
    assert body["nvext"]["guided_json"]["properties"]["in_scope"]["type"] == "boolean"


def test_retries_without_guided_json_on_400():
    bodies: list[dict] = []

    def handler(req):
        bodies.append(json.loads(req.content))
        return httpx.Response(400) if len(bodies) == 1 else ok("{}")

    asyncio.run(client(handler).complete(MESSAGES))
    assert "nvext" in bodies[0] and "nvext" not in bodies[1]


def test_no_guided_json_when_disabled():
    bodies: list[dict] = []

    def handler(req):
        bodies.append(json.loads(req.content))
        return ok("{}")

    asyncio.run(client(handler, guided=False).complete(MESSAGES))
    assert "nvext" not in bodies[0]


@pytest.mark.parametrize(
    "handler",
    [
        lambda req: httpx.Response(500),
        lambda req: httpx.Response(401),
        lambda req: httpx.Response(200, json={"unexpected": True}),
        lambda req: httpx.Response(200, text="not json"),
    ],
)
def test_errors_become_llm_error(handler):
    with pytest.raises(LLMError):
        asyncio.run(client(handler).complete(MESSAGES))


def test_network_error_becomes_llm_error():
    def handler(req):
        raise httpx.ConnectTimeout("slow")

    with pytest.raises(LLMError):
        asyncio.run(client(handler).complete(MESSAGES))


@pytest.mark.parametrize(
    "raw",
    [
        '{"in_scope": true, "answer": "Yes", "sections": ["work"]}',
        '```json\n{"in_scope": true, "answer": "Yes", "sections": ["work"]}\n```',
        'Sure! {"in_scope": true, "answer": "Yes", "sections": ["work"]} Hope that helps.',
    ],
)
def test_parse_verdict_accepts_json_variants(raw):
    v = parse_verdict(raw)
    assert v is not None and v.in_scope and v.answer == "Yes" and v.sections == ["work"]


@pytest.mark.parametrize(
    "raw",
    ["", "I can't answer that.", '{"answer": "missing in_scope"}', '{"in_scope": true, "sections": ["kitchen"]}', "{bad json}"],
)
def test_parse_verdict_rejects_bad_output(raw):
    assert parse_verdict(raw) is None
