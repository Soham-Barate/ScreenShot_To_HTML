"""
Configuration module for ScreenShot_To_HTML backend.
Loads environment variables and defines application constants.
"""

import os
from dotenv import load_dotenv

load_dotenv()

# ── OpenRouter ──────────────────────────────────────────────────────────────
OPENROUTER_API_KEY: str = os.getenv("OPENROUTER_API_KEY", "")
OPENROUTER_BASE_URL: str = "https://openrouter.ai/api/v1/chat/completions"

# Default model — a free vision-capable model on OpenRouter.
# Users can override this from the frontend dropdown.
DEFAULT_MODEL: str = os.getenv(
    "DEFAULT_MODEL", "google/gemini-2.0-flash-exp:free"
)

# ── Server ──────────────────────────────────────────────────────────────────
PORT: int = int(os.getenv("PORT", "7001"))
ALLOWED_ORIGINS: list[str] = ["*"]

# ── Limits ──────────────────────────────────────────────────────────────────
MAX_IMAGE_SIZE_MB: int = 10
MAX_TOKENS: int = 16384
