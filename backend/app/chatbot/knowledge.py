"""Build the chatbot's knowledge from the site's content.json.

Only professional sections are used, and UI labels are skipped, so the bot can only
repeat what the public site already says. Placeholders like "[Company name]" are
removed so the bot never quotes them.
"""

import json
import re
import time
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any

import httpx

_PLACEHOLDER = re.compile(r"\[[^\]]*\]")
_BOLD = re.compile(r"\*\*(.+?)\*\*")
_SPACES = re.compile(r"\s+")

# Short labels for the source pills (same style as the pre-written answers).
# hero.meta / about.facts carry only an icon and a value ("MapPin" + "Pune, India").
# The icon says what the value is, so turn it into a label the model can read.
_FACT_LABELS = {
    "MapPin": "Location (city she is based in)",
    "Briefcase": "Current role",
    "Globe": "Freelance",
    "Languages": "Languages spoken",
    "Laptop": "Work setup",
    "GraduationCap": "Education",
    "Clock": "Availability",
}

_FALLBACK_LABELS = {
    "work": "Shipped work",
    "how": "Process",
    "experience": "Experience",
    "services": "Services",
    "skills": "Tools",
    "about": "About",
    "contact": "Contact",
}


class KnowledgeUnavailable(Exception):
    """content.json could not be loaded and there is no cached copy."""


@dataclass
class Knowledge:
    name: str
    text: str
    section_labels: dict[str, str] = field(default_factory=dict)


def clean(value: Any) -> str:
    if not isinstance(value, str):
        return ""
    text = _PLACEHOLDER.sub("", value)
    text = _SPACES.sub(" ", _BOLD.sub(r"\1", text)).strip()
    # Nothing left but punctuation (the whole value was a placeholder) -> empty.
    return text if text.strip(" .,;:-–—|") else ""


def _line(prefix: str, value: Any) -> str | None:
    text = clean(value)
    return f"{prefix}{text}" if text else None


def _names(pairs: Any) -> list[str]:
    """[["slug", "Name"], ...] or [{"name": ...}, ...] -> ["Name", ...]"""
    out: list[str] = []
    for item in pairs or []:
        if isinstance(item, list) and len(item) >= 2:
            out.append(clean(item[1]))
        elif isinstance(item, dict):
            name = clean(item.get("name"))
            badge = clean(item.get("badge"))
            out.append(f"{name} ({badge})" if name and badge else name)
    return [n for n in out if n]


def _fact(item: dict) -> str | None:
    text = clean(item.get("text"))
    if not text:
        return None
    label = _FACT_LABELS.get(item.get("icon", ""))
    return f"- {label}: {text}" if label else f"- {text}"


def build_knowledge(content: dict) -> Knowledge:
    site = content.get("site", {})
    hero = content.get("hero", {})
    work = content.get("work", {})
    exp = content.get("experience", {})
    skills = content.get("skills", {})
    services = content.get("services", {})
    process = content.get("process", {})
    about = content.get("about", {})
    chat = content.get("chat", {})

    lines: list[str | None] = []
    add = lines.append

    add(f"# {clean(site.get('title')) or clean(site.get('name'))}")
    add(_line("", site.get("description")))
    add(_line("Status: ", hero.get("status")))
    add(_line("", hero.get("lede")))
    seen_facts: set[str] = set()
    for f in [*hero.get("meta", []), *about.get("facts", [])]:
        line = _fact(f)
        if line and line not in seen_facts:
            seen_facts.add(line)
            add(line)
    for aud in (hero.get("audienceSwitch", {}).get("audiences") or {}).values():
        add(_line(f"- {clean(aud.get('heading'))} ", aud.get("text")))

    add("\n## Contact (section: contact)")
    add(_line("Email: ", site.get("email")))
    add(_line("GitHub: ", site.get("github")))
    add(_line("LinkedIn: ", site.get("linkedin")))
    add("Contact form: on the site, in the Contact section.")

    add("\n## Projects (section: work)")
    status_by_name = {
        clean(i.get("name")): clean(i.get("status")) for i in hero.get("shipped", {}).get("items", [])
    }
    for p in work.get("projects", []):
        name = clean(p.get("name"))
        tags = ", ".join(t for t in (clean(t.get("text")) for t in p.get("tags", [])) if t)
        status = status_by_name.get(name)
        add(f"\n### {name}" + (f" ({tags})" if tags else "") + (f" - status: {status}" if status else ""))
        for s in p.get("story", []):
            add(_line(f"- {clean(s.get('label'))}: ", s.get("text")))
        stack = _names(p.get("stack"))
        if stack:
            add("- Stack: " + ", ".join(stack))
        for link in p.get("links", []):
            if link.get("href"):
                add(f"- {clean(link.get('label'))}: {link['href']}")

    add("\n## Experience and education (section: experience)")
    add(_line("", exp.get("intro")))
    for i in exp.get("items", []):
        parts = [clean(i.get("when")), clean(i.get("title")), clean(i.get("org")), clean(i.get("place"))]
        head = " | ".join(x for x in parts if x)
        body = clean(i.get("text"))
        add(f"- {head}" + (f": {body}" if body else ""))

    add("\n## Skills and tools (section: skills)")
    for g in skills.get("groups", []):
        items = _names(g.get("items"))
        if items:
            add(f"- {clean(g.get('title'))}: " + ", ".join(items))

    add("\n## Freelance services (section: services)")
    add(_line("", services.get("intro")))
    for s in services.get("items", []):
        points = "; ".join(x for x in (clean(p) for p in s.get("points", [])) if x)
        add(f"- {clean(s.get('title'))}: {clean(s.get('text'))}" + (f" ({points})" if points else ""))
    add(_line("Terms: ", services.get("cta")))

    add("\n## How she works (section: how)")
    add(_line("", process.get("intro")))
    for s in process.get("steps", []):
        add(f"- {clean(s.get('title'))}: {clean(s.get('text'))}")

    add("\n## About (section: about)")
    for para in about.get("paragraphs", []):
        add(_line("", para))

    add("\n## Pre-written answers (reuse their facts)")
    for qa in chat.get("qa", []):
        q, a = clean(qa.get("q")), clean(qa.get("a"))
        if q and a:
            add(f"- Q: {q} A: {a}")

    text = "\n".join(l for l in lines if l)

    labels = dict(_FALLBACK_LABELS)
    for link in content.get("nav", {}).get("links", []):
        href, label = link.get("href", ""), clean(link.get("label"))
        if href.startswith("#") and href[1:] in labels and label:
            labels[href[1:]] = label
    labels["work"] = _FALLBACK_LABELS["work"]  # matches the pre-written answers

    return Knowledge(name=clean(site.get("name")) or "the portfolio owner", text=text, section_labels=labels)


class KnowledgeStore:
    """Loads content.json from a path or URL and caches the built knowledge."""

    def __init__(self, source: str, ttl_seconds: float = 600.0, transport: httpx.AsyncBaseTransport | None = None):
        self.source = source
        self.ttl = ttl_seconds
        self._transport = transport
        self._cached: Knowledge | None = None
        self._loaded_at = 0.0

    async def _load_raw(self) -> dict:
        if self.source.startswith(("http://", "https://")):
            async with httpx.AsyncClient(timeout=10.0, transport=self._transport) as client:
                r = await client.get(self.source)
                r.raise_for_status()
                return r.json()
        return json.loads(Path(self.source).read_text(encoding="utf-8"))

    async def get(self) -> Knowledge:
        fresh = self._cached is not None and (time.monotonic() - self._loaded_at) < self.ttl
        if fresh:
            return self._cached  # type: ignore[return-value]
        try:
            self._cached = build_knowledge(await self._load_raw())
            self._loaded_at = time.monotonic()
        except (OSError, ValueError, httpx.HTTPError) as exc:
            if self._cached is None:
                raise KnowledgeUnavailable(str(exc)) from exc
            # Keep serving the last good copy; try again after another TTL.
            self._loaded_at = time.monotonic()
        return self._cached
