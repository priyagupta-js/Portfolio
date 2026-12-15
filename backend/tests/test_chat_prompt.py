import json

from app.chatbot.knowledge import build_knowledge
from app.chatbot.prompt import build_system_prompt


def test_prompt_states_scope_rules_and_examples(content):
    prompt = build_system_prompt(build_knowledge(content))
    # Location is public, only the exact home address is personal.
    assert "the city and country she is based in" in prompt
    assert "exact home address" in prompt
    # Earlier refusals must not bias later questions.
    assert "Judge every question on its own" in prompt
    # Examples cover answering services/location and both refusal kinds.
    assert "greetings and small talk" in prompt
    for line in ["Hey, how are you?", "What services does Priya provide?", "Where does she live?", '"refusal": "personal"', '"refusal": "off_topic"']:
        assert line in prompt, line
    assert "Location (city she is based in): Pune, India" in prompt


def test_prompt_examples_are_valid_verdicts(content):
    from app.chatbot.schemas import LLMVerdict

    prompt = build_system_prompt(build_knowledge(content))
    examples = [line.removeprefix("You: ") for line in prompt.splitlines() if line.startswith("You: {")]
    assert len(examples) == 6
    for e in examples:
        LLMVerdict.model_validate(json.loads(e))
