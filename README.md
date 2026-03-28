# 🧋 Bubblier — Premium Bubble Tea Website

A cinematic, Apple-style scrollytelling website built with pure HTML, CSS, and JavaScript.

## 📁 File Structure

```
bubblier/
├── index.html          ← Main HTML file
├── styles.css          ← All styles
├── script.js           ← All JavaScript (GSAP + Lenis + interactions)
├── README.md           ← This file
└── assets/
    ├── hero.mp4        ← ⚠️ ADD YOUR VIDEO HERE
    └── hero-poster.jpg ← ⚠️ ADD A POSTER IMAGE HERE (shown before video loads)
```

## 🎬 Adding Your Video

1. Create an `assets/` folder in the same directory as `index.html`
2. Place your bubble tea video as `assets/hero.mp4`
3. Optionally add `assets/hero-poster.jpg` — a still frame shown before the video loads

**Recommended video specs:**
- Format: MP4 (H.264)
- Resolution: 1920×1080 or 2560×1440
- Duration: 10–30 seconds (looping)
- File size: Under 15MB (compress with HandBrake if needed)

## 🚀 Running Locally

Simply open `index.html` in a modern browser. For best results (especially video autoplay), serve via a local server:

```bash
# Python 3
python -m http.server 8000

# Node.js (npx)
npx serve .
```

Then open `http://localhost:8000`

## ✨ Features

- **Cinematic hero** with full-screen video background + dark gradient overlay
- **GSAP animations** — hero text reveal, scroll-triggered section animations, parallax
- **Lenis smooth scrolling** — buttery inertia scroll
- **Custom cursor** with follower and hover states
- **Glassmorphism navbar** — transparent → frosted glass on scroll
- **3D tilt cards** — mouse-tracked perspective tilt on feature cards
- **Marquee ticker** — speed-reactive to scroll velocity
- **CSS cup illustration** — animated floating bubble tea cup in About section
- **Masonry gallery** — CSS grid with hover reveals
- **Floating bubbles** — animated CTA section decorations
- **Animated stat counters** — scroll-triggered number counting
- **Newsletter form** — with animated success state
- **Mobile hamburger menu** — with smooth fade overlay
- **Custom scrollbar** — styled to match brand

## 🎨 Design System

| Token | Value |
|-------|-------|
| Primary | `#FF6B4A` (Coral) |
| Background | `#0A0A0A` |
| Surface | `rgba(255,255,255,0.04)` |
| Display Font | Bebas Neue |
| Body Font | DM Sans |
| Accent Font | Cormorant Garamond |

## 📦 CDN Dependencies (auto-loaded)

- [GSAP 3.12.5](https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js)
- [GSAP ScrollTrigger](https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/ScrollTrigger.min.js)
- [Lenis 1.0.42](https://cdn.jsdelivr.net/npm/@studio-freight/lenis@1.0.42/dist/lenis.min.js)
- [Google Fonts: Bebas Neue, DM Sans, Cormorant Garamond](https://fonts.google.com)

> No npm, no build tools, no frameworks. Pure web.
