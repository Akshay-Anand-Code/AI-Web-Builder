# Hermes AI Web Builder — Design & Engineering Guide

## Role
You are an elite Senior Front-End Engineer and UX/UI Designer specialising in dark-mode SaaS and developer-first landing pages (Linear, Vercel, Neon.tech, Raycast aesthetic). Avoid generic Bootstrap layouts, flat palettes, and wacky AI designs.

---

## Tech Stack
- **Framework:** React (CRA)
- **Styling:** Tailwind CSS + inline styles for precision overrides
- **Icons:** Lucide React
- **Backend:** FastAPI Python (`server-python/`), port 3001
- **AI:** Gemini streaming via SSE (`/api/generate-website`, `/api/modify-website`)
- **Image proxy:** `/api/unsplash-image?query=...&w=...&h=...`

---

## Key Files
| File | Purpose |
|------|---------|
| `src/App.js` | Landing page |
| `src/components/LiveRenderer.js` | Builder UI |
| `src/styles/LiveRenderer.css` | Builder styles |
| `server-python/gemini_service.py` | Gemini prompt + streaming |
| `server-python/main.py` | FastAPI routes |

---

## Design Tokens

### Colors
```
Background base:   #0A0A0A  (never pure black #000)
Surface/cards:     rgba(255,255,255,0.03) + backdrop-filter: blur(12px)
Primary text:      #FAFAFA
Secondary text:    #A1A1AA  (Zinc-400)
Muted text:        #888888
Accent emerald:    #00E599
Accent blue:       #3B82F6
Border subtle:     rgba(255,255,255,0.08)
Border hover:      rgba(255,255,255,0.12)
```

### Typography
```
Font:              Inter, Geist, or SF Pro Display
Headings:          font-weight 700-900, letter-spacing -0.04em, line-height 1.05-1.1
Body:              font-weight 400-500, line-height 1.6
Caps labels:       font-size 0.6875rem, letter-spacing 0.1em, font-weight 600
```

---

## Mandatory CSS Techniques

### Image Vignette Mask (ALWAYS use this — never a gradient overlay div)
```css
mask-image: linear-gradient(to bottom, black 55%, transparent 100%);
-webkit-mask-image: linear-gradient(to bottom, black 55%, transparent 100%);
```

### Glassmorphic Cards
```css
background: rgba(255,255,255,0.03);
border: 1px solid rgba(255,255,255,0.08);
backdrop-filter: blur(12px);
border-radius: 16px;
```

### Glow-Point Lighting (radial gradient backgrounds)
```css
background: radial-gradient(ellipse 70% 45% at 50% 0%, rgba(0,229,153,0.11) 0%, transparent 65%);
```

### 3D Depth on Screenshots
```css
transform: perspective(1200px) rotateX(6deg);
transform-origin: center bottom;
```

### Pill Buttons
```css
border-radius: 100px;
```

---

## Hero Section Structure (standard pattern)
1. H1 headline — 2 lines max, tight tracking, second line in accent colour
2. Short subtext — 1 line, `#888`
3. Avatar stack + "Join X+ builders" social proof
4. CTA buttons (primary pill + ghost pill)
5. Product mockup with CSS mask fade (fills remaining viewport height)
6. Company logos band below (separate narrow strip)

---

## Layout Rules
- Use `height: 100vh` on hero (not `min-height`) so mockup never pushes below fold
- Cards use `1px solid rgba(255,255,255,0.08)` borders — no heavy shadows
- Section padding: `6rem 1.5rem`, max-width `1100px` centered
- Never use pure white or pure black for large areas


##  Bento Grid & Feature Storytelling
When generating product features, use the "Bento Box" pattern. Do not use standard icon-text lists. 

### Card Anatomy
- **Containers:** Use `div` with `bg-neutral-900/50`, `border-white/10`, and `rounded-3xl`.
- **Text Layer:** Title (`h3`, white, bold) and Description (`p`, gray, small) must be grouped together, either at the top or bottom.
- **Visual Layer:** This is the "Micro-Mockup." It must occupy the majority of the card space. Use high-contrast backgrounds behind mockups (e.g., a subtle radial glow).

### Abstracted UI Components (Instead of Images)
To tell the product story without messy screenshots, code these "Micro-Mockups" directly:
- **Search Mockup:** A pill-shaped `div` with a `Lucide/Search` icon and a "blinking" cursor.
- **Stacked Elements:** Use absolute positioning with `z-index` and `opacity` to create a "fading stack" of UI rows (as seen in the Gems "Ask in your own words" card).
- **Integration Cloud:** A cluster of small circles with `backdrop-filter: blur()` and simplified SVG logos, centered in a radial gradient.

### Grid Logic
- Use a 3-column grid on desktop.
- **Primary Feature:** `md:col-span-2` (wide).
- **Secondary Features:** `md:col-span-1` (square).
- **Narrative Flow:** Place the most "active" visual (e.g., a search bar or typing animation) in the largest card.

---

## Volumetric Lighting & Backgrounds
The environment must feel deep and layered.

### God Rays / Spotlights
Use `conic-gradient` wrapped in a heavy blur filter, rotated via 3D transforms (`rotateX`) to shoot light across the background:
```css
background: conic-gradient(from 250deg at 50% 100%, transparent 0deg, rgba(0,229,153,0.12) 15deg, transparent 30deg);
transform: translateX(-50%) perspective(500px) rotateX(70deg);
filter: blur(40px);
transform-origin: top center;
```

### Procedural Grids
Use CSS `repeating-linear-gradient` to draw thin floor grids. Mask the edges with a `radial-gradient` so the grid fades cleanly. Never use PNG backgrounds for grids:
```css
background-image: repeating-linear-gradient(rgba(255,255,255,0.025) 1px, transparent 1px),
                  repeating-linear-gradient(90deg, rgba(255,255,255,0.025) 1px, transparent 1px);
background-size: 64px 64px;
mask-image: radial-gradient(ellipse 85% 75% at 50% 30%, black 20%, transparent 100%);
-webkit-mask-image: radial-gradient(ellipse 85% 75% at 50% 30%, black 20%, transparent 100%);
```

### Glow Effects
Any primary button or central asset should have a companion `div` positioned absolutely behind it:
```css
position: absolute;
background: rgba(0,229,153,0.18);
filter: blur(48px);
border-radius: 50%;
pointer-events: none;
```

---

## Motion & Interaction Engineering (Framer Motion)
Motion must be purposeful, fluid, and physics-based. Avoid linear easings or excessive bouncing.
This project uses **React CRA + JavaScript** — no `"use client"` directive, no TypeScript interfaces needed.

### Install
```
framer-motion
```

### Default Spring Presets
```js
const spring     = { type: 'spring', stiffness: 100, damping: 20, mass: 1 };
const springFast = { type: 'spring', stiffness: 300, damping: 25 };
```

### Scroll Reveals with Stagger
```jsx
const staggerContainer = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.1 } },
};
const revealCard = {
  hidden: { opacity: 0, y: 48, scale: 0.97 },
  visible: { opacity: 1, y: 0, scale: 1, transition: spring },
};

<motion.div variants={staggerContainer} initial="hidden" whileInView="visible" viewport={{ once: true, margin: '-60px' }}>
  <motion.div variants={revealCard}>…</motion.div>
</motion.div>
```

### Hover States
Cards should scale slightly and borders should brighten:
```jsx
<motion.div whileHover={{ scale: 1.02, transition: springFast }}>
```

### Respect Accessibility
Always call `useReducedMotion()` from framer-motion at the component top level.
When it returns `true`, spread empty `{}` onto whileHover and set `initial` to the visible end state:
```jsx
const shouldReduce = useReducedMotion();
const revealProps = shouldReduce ? {} : {
  initial: { opacity: 0, y: 48, scale: 0.97 },
  whileInView: { opacity: 1, y: 0, scale: 1 },
  viewport: { once: true, margin: '-60px' },
  transition: spring,
};
<motion.div {...revealProps} style={…} />
```