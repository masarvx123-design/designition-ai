---
name: rough-sketch-annotations
description: Hand-drawn viral retention annotations (circles, underlines, highlights, brackets, arrows) using Rough Notation and Designition AI 150 SVG Stickers.
---

# Rough Sketch Annotations Skill

Use this skill to add energetic hand-drawn highlights, circles, underlines, and arrows over text, UI screenshots, and video frames.

## Workflow
1. **DOM Highlights:** Use `rough-notation` (`type: 'circle' | 'underline' | 'highlight' | 'bracket'`, `color: '#FF5500'`, `animationDuration: 500`) on key words.
2. **Canvas / Video Overlays:** Pull hand-drawn arrows and doodles directly from Designition AI's `/api/stickers.json` (`category: "arrows"` or `"doodles"`) and animate `strokeDashoffset` from `pathLength` to `0`.
3. **Color Discipline:** Use `#FF5500` (Electric Orange) for primary highlights on `#FFFFFF` / `#F8F9FA` backgrounds.
