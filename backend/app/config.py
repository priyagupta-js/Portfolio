from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict

# Repo root: backend/app/config.py -> parents[2]
REPO_ROOT = Path(__file__).resolve().parents[2]
DEFAULT_CONTENT_PATH = REPO_ROOT / "frontend" / "src" / "data" / "content.json"


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    nvidia_api_key: str = ""
    # Comma-separated. Production must be only https://priyagupta-js.github.io
    allowed_origins: str = "https://priyagupta-js.github.io"

    # --- Chatbot (NVIDIA API, OpenAI-compatible) ---
    nvidia_base_url: str = "https://integrate.api.nvidia.com/v1"
    nvidia_model: str = "meta/llama-3.3-70b-instruct"
    nvidia_timeout_seconds: float = 30.0
    # Ask the API to constrain output to the verdict JSON schema (nvext.guided_json).
    # If the model rejects it, the client retries once without it.
    nvidia_guided_json: bool = True

    # Where the chatbot reads the portfolio content: a file path or an http(s) URL.
    # Empty = the repo's frontend/src/data/content.json (works locally and when the
    # whole repo is deployed). Set a URL if the deployed backend can't see frontend/.
    content_source: str = ""
    content_cache_seconds: float = 600.0

    # Abuse / cost limits
    chat_rate_limit_per_minute: int = 10  # per client IP
    chat_global_limit_per_minute: int = 60  # all clients together
    chat_history_turns: int = 6  # previous messages sent to the LLM

    # Fixed replies (first person, like the chat's other answers). The model's own
    # words are never shown for these.
    chat_personal_reply: str = (
        "I keep personal details private, but I'm happy to talk about my work. "
        "Ask me about my projects, skills, experience or the services I offer."
    )
    chat_off_topic_reply: str = (
        "I'm only set up to answer questions about my work, so I can't help with that one. "
        "Try asking about my projects, skills, experience or services."
    )
    chat_unclear_reply: str = (
        "Sorry, I couldn't answer that just now. Could you rephrase it, or pick one of the suggested questions?"
    )

    # Small talk ("hi", "thanks", "bye" on their own): answered without an LLM call.
    chat_greeting_reply: str = (
        "Hi! How can I help you? You can ask me about my projects, skills, experience or the services I offer."
    )
    chat_thanks_reply: str = "Happy to help! Is there anything else you'd like to know about my work?"
    chat_goodbye_reply: str = (
        "Thanks for stopping by! If you'd like to work together, the contact form is the quickest way to reach me."
    )

    log_level: str = "INFO"

    @property
    def origins(self) -> list[str]:
        return [o.strip() for o in self.allowed_origins.split(",") if o.strip()]

    @property
    def resolved_content_source(self) -> str:
        return self.content_source.strip() or str(DEFAULT_CONTENT_PATH)


settings = Settings()
