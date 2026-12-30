"""
ScreenShot_To_HTML — FastAPI Backend

A lightweight server that accepts screenshot uploads and streams
back generated HTML + Tailwind CSS code via WebSocket.
"""

from __future__ import annotations

import json
import traceback

from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware

from config import ALLOWED_ORIGINS, DEFAULT_MODEL, OPENROUTER_API_KEY, PORT
from openrouter import stream_code_generation

# ── App ─────────────────────────────────────────────────────────────────────
app = FastAPI(
    title="ScreenShot_To_HTML",
    description="Convert screenshots to HTML + Tailwind CSS using AI",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ── Health Check ────────────────────────────────────────────────────────────
@app.get("/")
async def health_check():
    return {
        "status": "running",
        "project": "ScreenShot_To_HTML",
        "api_key_configured": bool(OPENROUTER_API_KEY),
    }


@app.get("/api/models")
async def get_available_models():
    """Return a curated list of vision-capable models on OpenRouter."""
    return {
        "default": DEFAULT_MODEL,
        "models": [
            {
                "id": "google/gemini-2.0-flash-exp:free",
                "name": "Gemini 2.0 Flash (Free)",
                "provider": "Google",
                "free": True,
            },
            {
                "id": "google/gemini-2.5-flash-preview",
                "name": "Gemini 2.5 Flash Preview",
                "provider": "Google",
                "free": False,
            },
            {
                "id": "anthropic/claude-sonnet-4",
                "name": "Claude Sonnet 4",
                "provider": "Anthropic",
                "free": False,
            },
            {
                "id": "openai/gpt-4o",
                "name": "GPT-4o",
                "provider": "OpenAI",
                "free": False,
            },
            {
                "id": "openai/gpt-4o-mini",
                "name": "GPT-4o Mini",
                "provider": "OpenAI",
                "free": False,
            },
            {
                "id": "meta-llama/llama-4-scout:free",
                "name": "Llama 4 Scout (Free)",
                "provider": "Meta",
                "free": True,
            },
        ],
    }


# ── WebSocket: Streaming Code Generation ────────────────────────────────────
@app.websocket("/ws/generate")
async def websocket_generate(ws: WebSocket):
    """
    Accept a screenshot over WebSocket and stream back generated HTML.

    Expected incoming JSON message:
    {
        "image": "<base64 data URL>",
        "model": "google/gemini-2.0-flash-exp:free",  // optional
        "apiKey": "sk-or-..."                          // optional override
    }
    """
    await ws.accept()

    try:
        # Receive the request payload
        raw = await ws.receive_text()
        try:
            payload = json.loads(raw)
        except json.JSONDecodeError:
            await ws.send_json({"type": "error", "value": "Invalid JSON payload."})
            await ws.close()
            return

        if not isinstance(payload, dict):
            await ws.send_json({"type": "error", "value": "Payload must be a JSON object."})
            await ws.close()
            return

        image_data = payload.get("image", "")
        model = payload.get("model", DEFAULT_MODEL)
        api_key = payload.get("apiKey")  # Optional frontend override

        if not isinstance(image_data, str) or not image_data.strip():
            await ws.send_json({"type": "error", "value": "No image data provided."})
            await ws.close()
            return

        if not isinstance(model, str) or not model.strip():
            model = DEFAULT_MODEL

        if api_key is not None and not isinstance(api_key, str):
            await ws.send_json({"type": "error", "value": "Invalid API key format."})
            await ws.close()
            return

        # Send status update
        await ws.send_json({"type": "status", "value": "Analyzing screenshot..."})

        # Stream chunks back to the client
        full_code = ""
        async for chunk in stream_code_generation(image_data, model, api_key):
            full_code += chunk
            await ws.send_json({"type": "chunk", "value": chunk})

        # Strip markdown fences if the model wraps the code in them
        cleaned = _strip_markdown_fences(full_code)
        if cleaned != full_code:
            # Re-send the cleaned version as a full replacement
            await ws.send_json({"type": "setCode", "value": cleaned})

        await ws.send_json({"type": "status", "value": "Complete!"})
        await ws.send_json({"type": "complete"})
        await ws.close()

    except WebSocketDisconnect:
        pass
    except ValueError as e:
        await ws.send_json({"type": "error", "value": str(e)})
        await ws.close()
    except Exception:
        traceback.print_exc()
        await ws.send_json({
            "type": "error",
            "value": "Generation failed due to an unexpected server error.",
        })
        await ws.close()


def _strip_markdown_fences(code: str) -> str:
    """Remove ```html ... ``` wrappers that some models add."""
    stripped = code.strip()
    if stripped.startswith("```html"):
        stripped = stripped[7:]
    elif stripped.startswith("```"):
        stripped = stripped[3:]
    if stripped.endswith("```"):
        stripped = stripped[:-3]
    return stripped.strip()


# ── Run ─────────────────────────────────────────────────────────────────────
if __name__ == "__main__":
    import uvicorn

    uvicorn.run("app:app", host="0.0.0.0", port=PORT, reload=True)
