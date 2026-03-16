"""
Hermes AI Web Builder — FastAPI backend (v2)

Drop-in replacement for the Node.js/Express server.
Exposes the same two SSE endpoints the React frontend already calls:
  POST /api/generate-website   body: { description }
  POST /api/modify-website     body: { modificationDescription, currentHtml, currentCss }

Both return Server-Sent Events with frames shaped as:
  data: {"html": "...", "css": "...", "js": "..."}
  ...
  data: [DONE]

Start with:
  uvicorn main:app --port 3001 --reload
"""

import os
import httpx
from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse, RedirectResponse
from dotenv import load_dotenv

from schemas import GenerateRequest, ModifyRequest
from gemini_service import stream_generate_website, stream_modify_website

load_dotenv()

UNSPLASH_ACCESS_KEY = os.getenv("UNSPLASH_ACCESS_KEY", "")

app = FastAPI(
    title="Hermes AI Web Builder",
    description="FastAPI + Gemini 3 Flash + Instructor — structured website generation",
    version="2.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ---------------------------------------------------------------------------
# Routes
# ---------------------------------------------------------------------------

@app.get("/")
def health_check():
    return {
        "status": "ok",
        "message": "Hermes AI Web Builder API is running",
        "stack": "FastAPI + Gemini + Instructor",
    }


@app.get("/api/unsplash-image")
async def unsplash_image(
    query: str = Query(..., description="Search keyword for the image"),
    w: int = Query(800, description="Image width"),
    h: int = Query(600, description="Image height"),
):
    """
    Proxy endpoint that fetches a contextually relevant image from Unsplash.
    Keeps the API key server-side. Falls back to Picsum if Unsplash fails.
    """
    if UNSPLASH_ACCESS_KEY:
        try:
            # Normalize query: hyphens → spaces for better Unsplash matching
            search_query = query.replace("-", " ").replace("_", " ")
            async with httpx.AsyncClient(timeout=5.0) as client:
                # Try the full query first, then fall back to the first word only
                for attempt_query in [search_query, search_query.split()[0]]:
                    resp = await client.get(
                        "https://api.unsplash.com/search/photos",
                        params={
                            "query": attempt_query,
                            "per_page": 1,
                            "orientation": "landscape",
                        },
                        headers={
                            "Authorization": f"Client-ID {UNSPLASH_ACCESS_KEY}",
                        },
                    )
                    print(f"[unsplash] query={attempt_query!r} status={resp.status_code} body={resp.text[:200]}")
                    resp.raise_for_status()
                    data = resp.json()
                    results = data.get("results", [])
                    if results:
                        image_url = results[0]["urls"]["raw"]
                        print(f"[unsplash] → {image_url[:80]}")
                        return RedirectResponse(
                            url=f"{image_url}?w={w}&h={h}&fit=crop&crop=center&q=80&auto=format",
                            status_code=302,
                        )
        except Exception as e:
            print(f"[unsplash] ERROR query={query!r}: {type(e).__name__}: {e}")
            # fall through to Picsum fallback

    # Fallback: Picsum with a stable seed derived from the query
    seed = abs(hash(query)) % 1000
    return RedirectResponse(
        url=f"https://picsum.photos/seed/{seed}/{w}/{h}",
        status_code=302,
    )


@app.post("/api/generate-website")
def generate_website(request: GenerateRequest):
    if not request.description.strip():
        raise HTTPException(status_code=400, detail="description is required")

    return StreamingResponse(
        stream_generate_website(request.description),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",   # prevent Nginx from buffering SSE
        },
    )


@app.post("/api/modify-website")
def modify_website(request: ModifyRequest):
    if not request.modificationDescription.strip():
        raise HTTPException(
            status_code=400, detail="modificationDescription is required"
        )
    if not request.currentHtml.strip():
        raise HTTPException(status_code=400, detail="currentHtml is required")
    if not request.currentCss.strip():
        raise HTTPException(status_code=400, detail="currentCss is required")

    return StreamingResponse(
        stream_modify_website(
            request.modificationDescription,
            request.currentHtml,
            request.currentCss,
            request.currentJs,
        ),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",
        },
    )
