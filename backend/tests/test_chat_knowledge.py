import asyncio
import json

import httpx
import pytest

from app.chatbot.knowledge import KnowledgeStore, KnowledgeUnavailable, build_knowledge, clean
from app.config import DEFAULT_CONTENT_PATH


def test_clean_removes_placeholders_and_bold():
    assert clean("Live at x.com. [Add a result.]") == "Live at x.com."
    assert clean("[Company name]") == ""
    assert clean("I started in **2022**.") == "I started in 2022."
    assert clean(None) == ""


def test_knowledge_has_professional_facts(content):
    text = build_knowledge(content).text
    for fact in ["Test Person", "Alpha", "Docs were hard to search.", "FastAPI, Neo4j", "https://github.com/test/alpha",
                 "MCA | VIT | Chennai", "AI agents (Learning)", "Fixed quotes.", "Understand",
                 "Location (city she is based in): Pune, India", "Languages spoken: English, Hindi",
                 "test@example.com", "Q: What's your stack? A: Next.js and FastAPI.", "status: Live"]:
        assert fact in text, fact


def test_knowledge_skips_placeholders_and_ui_labels(content):
    text = build_knowledge(content).text
    for absent in ["[", "Company name", "What the first version does", "Skip to content", "Built with",
                   "Ask about projects", "Read case study", "Post title", "Name", "/assets/"]:
        assert absent not in text, absent


def test_facts_are_labelled_by_icon_and_deduplicated(content):
    text = build_knowledge(content).text
    assert text.count("Pune, India") == 1  # in hero.meta and about.facts
    assert "- Unlabelled fact" in text  # unknown icon: value only


def test_section_labels_use_nav_and_fallbacks(content):
    labels = build_knowledge(content).section_labels
    assert labels["about"] == "About"  # from nav
    assert labels["skills"] == "Tools"  # fallback, matches pre-written answers
    assert labels["work"] == "Shipped work"


def test_real_content_json_builds():
    """Guards against content.json changes that break the chatbot."""
    if not DEFAULT_CONTENT_PATH.exists():
        pytest.skip("frontend/src/data/content.json not present")
    k = build_knowledge(json.loads(DEFAULT_CONTENT_PATH.read_text(encoding="utf-8")))
    assert k.name and "## Projects" in k.text and "[" not in k.text
    assert len(k.text) < 40_000  # stays small enough to send on every request


def test_store_loads_file_and_caches(tmp_path, content):
    path = tmp_path / "content.json"
    path.write_text(json.dumps(content), encoding="utf-8")
    store = KnowledgeStore(str(path), ttl_seconds=600)
    first = asyncio.run(store.get())
    path.write_text("{ broken", encoding="utf-8")
    assert asyncio.run(store.get()) is first  # cached, file not re-read


def test_store_keeps_last_good_copy_when_reload_fails(tmp_path, content):
    path = tmp_path / "content.json"
    path.write_text(json.dumps(content), encoding="utf-8")
    store = KnowledgeStore(str(path), ttl_seconds=0)
    first = asyncio.run(store.get())
    path.write_text("{ broken", encoding="utf-8")
    assert asyncio.run(store.get()) is first


def test_store_raises_without_any_copy(tmp_path):
    with pytest.raises(KnowledgeUnavailable):
        asyncio.run(KnowledgeStore(str(tmp_path / "missing.json")).get())


def test_store_loads_url(content):
    transport = httpx.MockTransport(lambda req: httpx.Response(200, json=content))
    store = KnowledgeStore("https://example.com/content.json", transport=transport)
    assert asyncio.run(store.get()).name == "Test Person"


def test_store_url_error_raises():
    transport = httpx.MockTransport(lambda req: httpx.Response(404))
    with pytest.raises(KnowledgeUnavailable):
        asyncio.run(KnowledgeStore("https://example.com/content.json", transport=transport).get())
