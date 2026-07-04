import asyncio
import json
import logging
from functools import lru_cache

from google import genai
from google.genai import types

from app.core.config import settings

logger = logging.getLogger(__name__)

AUTO_REJECT_THRESHOLD = 0.75
FLAG_THRESHOLD = 0.40

@lru_cache(maxsize=1)
def _get_client() -> genai.Client:
    if not settings.GEMINI_API_KEY:
        raise RuntimeError("GEMINI_API_KEY is not set. Add it to your .env file.")
    return genai.Client(api_key=settings.GEMINI_API_KEY)

async def classify_comment(content: str) -> dict:
    """
    Classify a comment for toxicity and moderation category.
    Returns: {is_violation: bool, category: str, toxicity_score: float, reason: str}
    """
    client = _get_client()

    prompt = (
        "You are an automated comment moderation AI. Analyze the following user comment for toxicity, spam, hate speech, harassment, or other violations.\n\n"
        f"Comment: \"{content}\"\n\n"
        "Output your classification in STRICT JSON format with no markdown formatting or fences. The JSON object must contain exactly these keys:\n"
        "- \"is_violation\": boolean indicating if it violates standard community guidelines.\n"
        "- \"category\": string describing the violation type (e.g., \"hate_speech\", \"spam\", \"harassment\", \"profanity\", or \"safe\" if no violation).\n"
        "- \"toxicity_score\": float between 0.0 (completely safe) and 1.0 (highly toxic).\n"
        "- \"reason\": short string explaining the decision.\n"
    )

    def _call() -> dict:
        try:
            response = client.models.generate_content(
                model="gemini-2.5-flash",
                contents=prompt,
                config=types.GenerateContentConfig(
                    temperature=0.0,
                ),
            )
            text = response.text.strip()
            if text.startswith("```json"):
                text = text[7:]
            if text.startswith("```"):
                text = text[3:]
            if text.endswith("```"):
                text = text[:-3]
            text = text.strip()
            
            return json.loads(text)
        except Exception as e:
            logger.error(f"Moderation AI failed: {e}")
            return {
                "is_violation": True,
                "category": "unclassified",
                "toxicity_score": 0.40,
                "reason": "AI classification failed, flagged for manual review."
            }

    loop = asyncio.get_event_loop()
    return await loop.run_in_executor(None, _call)
