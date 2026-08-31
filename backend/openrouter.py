"""
OpenRouter API client for ScreenShot_To_HTML.

Handles streaming chat completions from any vision-capable model
available on OpenRouter.
"""

from __future__ import annotations

import json
from typing import AsyncGenerator

import httpx

from config import (
    MAX_TOKENS,
    OPENROUTER_API_KEY,
    OPENROUTER_BASE_URL,
)
from prompts import build_messages


async def stream_code_generation(
    image_data_url: str,
    model: str,
    api_key: str | None = None,
) -> AsyncGenerator[str, None]:
    """
    Stream HTML code generated from a screenshot.

    Parameters
    ----------
    image_data_url : str
        Base64 data URL of the uploaded screenshot.
    model : str
        OpenRouter model identifier (e.g. ``google/gemini-2.0-flash-exp:free``).
    api_key : str | None
        Override API key. Falls back to the env-configured key.

    Yields
    ------
    str
        Chunks of generated HTML code as they arrive from the API.

    Raises
    ------
    ValueError
        If no API key is configured.
    httpx.HTTPStatusError
        If the API returns a non-2xx response.
    """
    key = api_key or OPENROUTER_API_KEY
    if not key:
        raise ValueError(
            "No OpenRouter API key configured. "
            "Set OPENROUTER_API_KEY in your .env file."
        )

    messages = build_messages(image_data_url)

    payload = {
        "model": model,
        "messages": messages,
        "max_tokens": MAX_TOKENS,
        "stream": True,
    }

    headers = {
        "Authorization": f"Bearer {key}",
        "Content-Type": "application/json",
        "HTTP-Referer": "https://github.com/Goddex-123/ScreenShot_To_HTML",
        "X-Title": "ScreenShot_To_HTML",
    }

    async with httpx.AsyncClient(timeout=120.0) as client:
        async with client.stream(
            "POST",
            OPENROUTER_BASE_URL,
            json=payload,
            headers=headers,
        ) as response:
            response.raise_for_status()

            async for line in response.aiter_lines():
                if not line.startswith("data: "):
                    continue

                data_str = line[6:]  # Strip "data: " prefix

                if data_str.strip() == "[DONE]":
                    break

                try:
                    chunk = json.loads(data_str)
                    delta = chunk.get("choices", [{}])[0].get("delta", {})
                    content = delta.get("content")
                    if content:
                        yield content
                except (json.JSONDecodeError, IndexError, KeyError):
                    # Skip malformed chunks
                    continue
