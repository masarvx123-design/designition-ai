---
name: anime-spring-motion
description: High-velocity spring-physics kinetic typography, elastic staggered reveals, and SVG path morphing using Anime.js v4.
---

# Anime.js Spring Motion Skill

Use this skill for ultra-snappy elastic reveals, SVG vector sticker animations, and spring-physics UI/text choreography.

## Key Patterns
- **Spring Physics:** `animate(target, { translateY: [40, 0], opacity: [0, 1], ease: spring({ bounce: 0.35, duration: 650 }) })`.
- **Staggered Words (Arabic Safe):** Wrap Arabic words (never individual letters) in `<span class="word">` and stagger with `delay: stagger(70)`.
- **SVG Stroke Draw-On:** Combine with Designition AI `/api/stickers.json` SVGs using `svg.createDrawable()` to animate arrows, circles, and badges drawing onto the screen.
