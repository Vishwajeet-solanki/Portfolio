# Vishwajeet Singh Solanki — Portfolio

A fast, animated, single-page developer portfolio. Zero build step — pure HTML, CSS &
vanilla JS with [GSAP](https://gsap.com/) (via CDN) for motion.

**Live:** _deploy via GitHub Pages (see below)_

## ✨ Features

- **Intro preloader** with animated progress
- **Custom cursor** (dot + trailing ring) with hover/click states
- **Click ripple** effects on buttons & interactive elements
- **Magnetic buttons** that follow the pointer
- **3D tilt** project cards with a pointer-tracking glow
- **Scroll-reveal** animations (GSAP ScrollTrigger)
- **Animated stat counters** (50M entries, 8M+ req/min, …)
- **Rotating role text** in the hero
- **Interactive particle field** on `<canvas>` that links to your cursor
- **Dark / light theme** toggle (persisted to `localStorage`)
- **Scroll progress** bar + active-section nav highlighting
- Fully **responsive** with a mobile slide-in menu
- Respects `prefers-reduced-motion`

## 📁 Structure

```
Portfolio/
├── index.html                 # markup + all content
├── css/style.css              # design system + animations
├── js/main.js                 # all interactions (modular IIFEs)
└── assets/
    └── Vishwajeet_Solanki_CV.pdf
```

## 🚀 Run locally

No tooling required — just open `index.html`. For the "Download CV" link and
fonts to behave, serve it over HTTP:

```bash
# any one of these from the project root
python3 -m http.server 8000
# then visit http://localhost:8000
```

## 🌐 Deploy (GitHub Pages)

1. Push to `main` (already the default branch).
2. On GitHub → **Settings → Pages → Source: Deploy from branch → `main` / root**.
3. Your site goes live at `https://vishwajeet-solanki.github.io/Portfolio/`.

## ➕ Adding a new project

Copy any `.proj-card` block in `index.html` (Projects section) and edit the
title, description, points, and tags. The tilt, glow, and reveal animations
apply automatically — no JS changes needed.

## 🎨 Theming

All colors live as CSS custom properties at the top of `css/style.css`
(`--accent`, `--accent-2`, `--accent-3`). Change three values to re-skin the site.

---

Built with ⚡ by Vishwajeet Singh Solanki.
