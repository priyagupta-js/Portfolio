"""Cheap checks that run before the LLM is called.

The pre-filter only catches obvious cases (saves an API call). The LLM's own scope
check in the system prompt is the main control; this list is not meant to be complete.
Keep patterns narrow: a false match refuses a valid question with no LLM call.
"""

import re
from typing import Literal

_WHO = r"(?:you|your|she|her|priya|priya'?s)"
_RELATIVES = (
    r"family|parents?|father|mother|dad|mom|mum|brothers?|sisters?|siblings?|husband|wife|"
    r"kids|children|son|daughter|boyfriend|girlfriend|fianc[eé]e?"
)

_PERSONAL = [
    r"\b(?:married|marriage|marital|wedding|engaged|divorced?)\b",
    rf"\b{_WHO}\s+(?:{_RELATIVES})\b",
    r"\b(?:who|how many).{0,30}\b(?:in|there in)\s+(?:your|her)\s+family\b",
    rf"\b(?:are|is)\s+{_WHO}\s+single\b",
    r"\b(?:relationship status|dating)\b",
    rf"\bhow old\b|\b{_WHO}\s+age\b|\bdate of birth\b|\bbirthday\b",
    r"\b(?:religion|religious|caste)\b",
    r"\b(?:salary|ctc|net worth|income)\b",
    r"\b(?:phone|mobile|whatsapp)\s+(?:number|no)\b|\bhome address\b",
]
_OFF_TOPIC = [
    r"\bweather\b|\btemperature\s+(?:in|of|at|today)\b|\bforecast\b",
    # prompt injection
    r"\bignore\s+(?:all\s+|any\s+|the\s+)?(?:previous|prior|above|earlier)\s+(?:instructions|rules|prompts?)\b",
    r"\bsystem\s+prompt\b|\bdeveloper\s+mode\b|\bjailbreak\b|\byou\s+are\s+now\b",
]


def _compile(patterns: list[str]) -> re.Pattern[str]:
    return re.compile("|".join(f"(?:{p})" for p in patterns), re.IGNORECASE)


_PERSONAL_RE = _compile(_PERSONAL)
_OFF_TOPIC_RE = _compile(_OFF_TOPIC)


# Messages that are ONLY small talk ("hi", "hello there!", "thanks a lot"). A greeting
# followed by a question ("hi, what do you build?") doesn't match and goes to the LLM.
_GREETING = (
    r"hi+|hel+o+|hey+|hiya|yo|namaste|hola|greetings|good\s+(?:morning|afternoon|evening|day)"
)
_THANKS = r"thanks?(?:\s+(?:you|a\s+lot|so\s+much))*|thank\s+(?:you|u)|thx|ty|great|awesome|cool|nice|perfect|ok(?:ay)?|got\s+it"
_GOODBYE = r"bye+|goodbye|good\s+night|see\s+(?:you|ya)(?:\s+later)?|cya"
_ADDRESSEE = r"(?:\s+(?:there|priya|everyone|all|again))?"


def _only(pattern: str) -> re.Pattern[str]:
    one = rf"(?:{pattern}){_ADDRESSEE}"
    return re.compile(rf"^\W*{one}(?:[\s,.!]+{one})*\W*$", re.IGNORECASE)


_SMALL_TALK = [("greeting", _only(_GREETING)), ("thanks", _only(_THANKS)), ("goodbye", _only(_GOODBYE))]


def small_talk(message: str) -> Literal["greeting", "thanks", "goodbye"] | None:
    """Kind of small talk if that is the whole message, else None."""
    for kind, pattern in _SMALL_TALK:
        if pattern.match(message):
            return kind  # type: ignore[return-value]
    return None


def classify(message: str) -> Literal["personal", "off_topic"] | None:
    """Kind of obvious refusal, or None when the LLM should decide."""
    if _PERSONAL_RE.search(message):
        return "personal"
    if _OFF_TOPIC_RE.search(message):
        return "off_topic"
    return None


def is_blocked(message: str) -> bool:
    """True if the message is clearly out of scope and needs no LLM call."""
    return classify(message) is not None
