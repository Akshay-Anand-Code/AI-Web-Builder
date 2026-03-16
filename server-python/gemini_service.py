"""
Gemini streaming service for structured website generation.

Uses generate_content_stream() with response_schema=WebsiteOutput so Gemini
streams constrained JSON character-by-character.  _partial_json_field() extracts
partial string values as they accumulate, giving the iframe live frame-by-frame
updates for html, css, and js independently.
"""

import os
import json
import re

from google import genai
from google.genai import types
from dotenv import load_dotenv

from schemas import WebsiteOutput

load_dotenv()

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
GEMINI_MODEL   = os.getenv("GEMINI_MODEL", "gemini-3-flash-preview")

if not GEMINI_API_KEY:
    raise ValueError("GEMINI_API_KEY is not set. Add it to server-python/.env")

_google_client = genai.Client(api_key=GEMINI_API_KEY)

_GEN_CONFIG = types.GenerateContentConfig(
    response_mime_type="application/json",
    response_schema=WebsiteOutput,
    temperature=0.7,
)

# ---------------------------------------------------------------------------
# Contexts
# ---------------------------------------------------------------------------

_GENERATOR_CONTEXT = """\
You are an expert web developer who writes complete, production-ready websites.

─── HTML ───────────────────────────────────────────────────────────────────────
- Full HTML5 (DOCTYPE, meta charset, viewport, title, SEO description)
- Semantic elements: header, nav, main, section, article, aside, footer
- IMAGES: Use our image proxy for ALL images — contextually relevant Unsplash photos.
  URL pattern:  http://localhost:3001/api/unsplash-image?query={keyword}&w={W}&h={H}
  Dimensions:  hero/banner 1400×700 · section-bg 1200×600 · card 600×400 · avatar 200×200

  CRITICAL — keyword rules (Unsplash is a photography library, not a product catalog):
  - Use SHORT, GENERIC, VISUAL keywords that describe what the photo should LOOK LIKE
  - 1–3 plain English words, NO hyphens, NO product names, NO brand names, NO jargon
  - Think: "what would a photographer title this photo?"

  GOOD examples (these exist in photo libraries):
    rocket engine, aerospace factory, circuit board, fighter jet, mountain summit,
    fashion model, luxury car, coffee shop, doctor hospital, construction site

  BAD examples (these do NOT exist in photo libraries — never use these):
    hyperion-engine-nozzle, DMLS-additive-manufacturing, radiation-hardened-flight-computer,
    avionics-guidance-system, carbon-composite-airframe

  You MUST apply images in two places:

  1. HTML <img> tags:
       <img src="http://localhost:3001/api/unsplash-image?query=rocket engine&w=600&h=400"
            alt="Rocket engine component" width="600" height="400">

  2. CSS background-image (for hero sections, card overlays, parallax panels):
       .hero    { background-image: url('http://localhost:3001/api/unsplash-image?query=aerospace factory&w=1400&h=700'); }
       .card-1  { background-image: url('http://localhost:3001/api/unsplash-image?query=rocket launch&w=600&h=400'); }
       .card-2  { background-image: url('http://localhost:3001/api/unsplash-image?query=spacecraft&w=600&h=400'); }

  Every section that uses a background image MUST also set:
       background-size: cover;  background-position: center;
  Every <img> must have a meaningful alt attribute.

─── CSS ────────────────────────────────────────────────────────────────────────
- CSS custom properties (--color-primary, --font-heading, --spacing-md …)
- Flexbox and CSS Grid for all layouts
- Mobile-first: breakpoints at 640 px, 768 px, and 1024 px
- Smooth hover effects and transitions (0.2 s – 0.4 s ease)
- CSS animations: fade-in on scroll, slide-in, pulse on CTA buttons

─── JavaScript ─────────────────────────────────────────────────────────────────
Write rich vanilla JS (no imports). Wrap everything in DOMContentLoaded. Include:
- Mobile navigation hamburger toggle
- Smooth scrolling for anchor links
- Sticky/transparent-to-solid header on scroll
- Scroll-triggered fade-in / slide-in animations (IntersectionObserver)
- Any carousels, sliders, tabs, accordions, or modals the design uses
- Counter animations for stat numbers (e.g. "10K+ customers")
- Form validation with inline error messages if a form is present

─── Design ─────────────────────────────────────────────────────────────────────
- Professional, modern aesthetic with generous whitespace
- Cohesive colour palette via CSS variables
- Clear visual hierarchy; compelling hero + CTA; cards/grids for content
- Footer with links and copyright
"""

_MODIFIER_CONTEXT = """\
You are a code editor. You receive an existing website's HTML, CSS, and JS and apply \
one specific, targeted change. You are NOT rewriting the website.

Absolute rules:
- The existing code is the source of truth — copy it faithfully as your starting point
- Apply ONLY the change described in "Requested change" — nothing else
- DO NOT alter the colour scheme, typography, or spacing unless explicitly asked
- DO NOT add, remove, or rename sections unless explicitly asked
- DO NOT "improve" or "clean up" code you were not asked to touch
- Preserve every class name, ID, CSS variable name, and HTML structure not part of the change
- Keep all Unsplash image URLs exactly as they are unless the change involves images
- Return COMPLETE files — html, css, and js must contain the full updated code
"""

# ---------------------------------------------------------------------------
# Internal helpers
# ---------------------------------------------------------------------------

def _partial_json_field(text: str, field: str) -> str:
    """Extract a partial JSON string value from an accumulating token stream."""
    match = re.search(
        rf'"{re.escape(field)}"\s*:\s*"((?:[^"\\]|\\.)*)',
        text,
        re.DOTALL,
    )
    if not match:
        return ""
    return (
        match.group(1)
        .replace("\\n",  "\n")
        .replace("\\t",  "\t")
        .replace('\\"',  '"')
        .replace("\\\\", "\\")
        .replace("\\r",  "\r")
    )


def _sse_stream(prompt: str):
    """Stream Gemini tokens; emit an SSE frame whenever html, css, or js changes."""
    accumulated = ""
    prev = {"html": "", "css": "", "js": ""}

    for chunk in _google_client.models.generate_content_stream(
        model=GEMINI_MODEL,
        contents=[{"role": "user", "parts": [{"text": prompt}]}],
        config=_GEN_CONFIG,
    ):
        if chunk.text:
            accumulated += chunk.text
            current = {
                "html": _partial_json_field(accumulated, "html"),
                "css":  _partial_json_field(accumulated, "css"),
                "js":   _partial_json_field(accumulated, "js"),
            }
            if current != prev:
                prev = current.copy()
                yield f"data: {json.dumps(current)}\n\n"

    yield "data: [DONE]\n\n"


# ---------------------------------------------------------------------------
# Public API
# ---------------------------------------------------------------------------

def stream_generate_website(description: str):
    prompt = (
        f"{_GENERATOR_CONTEXT}\n\n"
        f"Generate a complete website for the following description:\n\n"
        f"{description}\n\n"
        "Return the full HTML, CSS, and JS as the structured fields."
    )
    return _sse_stream(prompt)


def stream_modify_website(
    modification: str,
    current_html: str,
    current_css: str,
    current_js: str,
):
    prompt = (
        f"{_MODIFIER_CONTEXT}\n\n"
        "## Existing HTML — do not change anything not mentioned below\n"
        f"{current_html}\n\n"
        "## Existing CSS — do not change anything not mentioned below\n"
        f"{current_css}\n\n"
        "## Existing JS — do not change anything not mentioned below\n"
        f"{current_js}\n\n"
        "## Requested change (apply this and only this)\n"
        f"{modification}"
    )
    return _sse_stream(prompt)
