from pydantic import BaseModel, Field
from typing import Optional


class WebsiteOutput(BaseModel):
    html: Optional[str] = Field(
        default=None,
        description=(
            "Complete HTML5 markup for the website. Must include: "
            "DOCTYPE declaration, head section with meta charset/viewport/title/description, "
            "and full body content with semantic elements (header, nav, main, sections, footer). "
            "Use https://picsum.photos/seed/{descriptive-slug}/{W}/{H} for ALL images — "
            "both in <img src=...> and in CSS background-image: url(...)."
        )
    )
    css: Optional[str] = Field(
        default=None,
        description=(
            "Complete CSS stylesheet for the website. Must include: "
            "CSS custom properties for theming, base/reset styles, layout (Flexbox/Grid), "
            "component styles, hover/transition effects, and media queries for mobile responsiveness."
        )
    )
    js: Optional[str] = Field(
        default=None,
        description=(
            "Vanilla JavaScript for interactivity — no imports or require(). "
            "Include: smooth scroll, mobile nav toggle, scroll-triggered animations, "
            "carousels/sliders, modals/lightboxes, counter animations, form validation, "
            "sticky header on scroll, and any other interactions the design calls for. "
            "Wrap everything in a DOMContentLoaded listener."
        )
    )


class GenerateRequest(BaseModel):
    description: str = Field(..., description="Text description of the website to generate")


class ModifyRequest(BaseModel):
    modificationDescription: str = Field(..., description="Description of the changes to make")
    currentHtml: str = Field(..., description="Current HTML code of the website")
    currentCss: str = Field(..., description="Current CSS code of the website")
    currentJs: str = Field(default="", description="Current JavaScript code of the website")
