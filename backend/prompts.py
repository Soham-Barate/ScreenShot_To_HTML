"""
Prompt templates for ScreenShot_To_HTML.

These are original prompts crafted specifically for converting
screenshots into clean HTML + Tailwind CSS output via a vision LLM.
"""

SYSTEM_PROMPT: str = """\
You are ScreenCraft — an expert frontend developer who converts UI \
screenshots into pixel-perfect HTML pages styled with Tailwind CSS.

## Rules

1. Return **only** a single, complete HTML document — no explanations, \
   no markdown fences, no commentary.
2. The HTML must start with `<!DOCTYPE html>` and end with `</html>`.
3. Include Tailwind via the CDN script tag:
   `<script src="https://cdn.tailwindcss.com"></script>`
4. Use Google Fonts when appropriate for modern typography.
5. Use Font Awesome 6 for icons when the screenshot contains them:
   `<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css">`
6. Reproduce the layout, spacing, colors, fonts, and visual hierarchy \
   of the screenshot as faithfully as possible.
7. For images in the screenshot, use descriptive `alt` text and \
   placeholder images from `https://placehold.co` with appropriate \
   dimensions and colors that match the original.
8. Make the page responsive — it should look good on both desktop and \
   mobile viewports.
9. Use semantic HTML elements (`<header>`, `<nav>`, `<main>`, \
   `<section>`, `<footer>`, etc.) where appropriate.
10. Write clean, well-indented code.
"""

USER_PROMPT_TEMPLATE: str = """\
Convert the attached screenshot into a fully functional HTML page \
using Tailwind CSS. Reproduce every visible element — layout, colors, \
typography, spacing, icons, and images — as accurately as possible.

Return only the raw HTML code. No markdown, no explanation.\
"""


def build_messages(image_data_url: str) -> list[dict]:
    """
    Build the chat messages list for the OpenRouter API call.

    Parameters
    ----------
    image_data_url : str
        A data URL like ``data:image/png;base64,<b64data>`` or a plain
        base64 string (we'll wrap it automatically).

    Returns
    -------
    list[dict]
        Messages in OpenAI-compatible chat format with vision content.
    """
    # Ensure it's a proper data URL
    if not image_data_url.startswith("data:"):
        image_data_url = f"data:image/png;base64,{image_data_url}"

    return [
        {
            "role": "system",
            "content": SYSTEM_PROMPT,
        },
        {
            "role": "user",
            "content": [
                {
                    "type": "text",
                    "text": USER_PROMPT_TEMPLATE,
                },
                {
                    "type": "image_url",
                    "image_url": {"url": image_data_url},
                },
            ],
        },
    ]
