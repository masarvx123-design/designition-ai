---
name: remotion-motion
description: Programmatic React video production in 60fps MP4/WebM using Remotion, Designition AI fonts, Multi-Scene Reel Timelines, and transparent Alpha WebM overlays.
---

# Remotion Motion Skill (Designition AI)

Use this skill when generating programmatic reels, explainers, kinetic typography, or data-driven MP4/WebM videos with **Remotion** (`@remotion/cli`, `remotion`) combined with **Designition AI** (`https://masarvx123-design.github.io/designition-ai/`).

## Core Rules
1. **Deterministic Frame Math:** Drive all motion from `useCurrentFrame()` and `useVideoConfig()` (`fps = 60`). Never use `setTimeout`, `setInterval`, or CSS transitions.
2. **Spring & Interpolation:** Use `spring({ frame, fps, config: { damping: 14, stiffness: 160 } })` and `interpolate()` with `extrapolateRight: 'clamp'`.
3. **Arabic RTL Typography:**
   - Never animate Arabic characters individually (`split('')`) or add `letter-spacing`. Always animate by word or line with `direction: 'rtl'`.
   - Load fonts directly from Designition AI `/api/fonts.json` (`googleFontsUrl`).
4. **Multi-Scene Reel Composition:** Chain scenes with `<Sequence from={...} durationInFrames={...}>` and `<TransitionSeries>`.
5. **Alpha Overlays & Vector Stickers:** Import any of the 150 SVG stickers from Designition AI (`/api/stickers.json`) as crisp React `<svg>` components or export transparent `vp9` WebM overlays (`?studio=1&transparent=1`).
