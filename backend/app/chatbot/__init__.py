"""Portfolio chatbot: answers only professional questions, from content.json.

Self-contained (imports nothing from app.routers), so it can be moved into its own
package later without changes.
"""

from app.chatbot.knowledge import Knowledge, KnowledgeStore, KnowledgeUnavailable, build_knowledge
from app.chatbot.llm import LLMError, NvidiaClient, parse_verdict
from app.chatbot.schemas import ChatRequest, ChatResponse
from app.chatbot.service import ChatService, Replies

__all__ = [
    "ChatRequest",
    "ChatResponse",
    "ChatService",
    "Knowledge",
    "KnowledgeStore",
    "KnowledgeUnavailable",
    "LLMError",
    "NvidiaClient",
    "Replies",
    "build_knowledge",
    "parse_verdict",
]
