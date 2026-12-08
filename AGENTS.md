# AGENTS.md — ديزاينيشن AI (Designition AI)

This repository is **ديزاينيشن AI (Designition AI)** — an open-source Arabic & English Font Library (190+ fonts), Multi-Scene Motion & Alpha WebM Video Studio, 200 Unique Vector SVG Stickers (Static + 12 Video Animations), 150 Interactive UI Components, and Blender 3D Extrusion Converter.

## Autonomous AI Agent Rules
- Read `SKILL.md`, `llms.txt`, and the 8 specialized skills in `skills/` (`remotion-motion`, `video-ad-editor`, `anime-spring-motion`, `rough-sketch-annotations`, `viral-arabic-captions`, `threejs-blender-3d`, `web-bento-ui-arsenal`, `prompt-motion`).
- Use `packages/mcp-server/dist/index.js` (`designition-ai-mcp`) or `packages/mcp-server/dist/cli.js` automatically for fonts, motion videos, and SVG stickers (`search_stickers`).
- Query `/api/fonts.json`, `/api/effects.json`, and `/api/stickers.json` for machine-readable catalogs.
- Never break Arabic ligatures (`letter-spacing: 0`, no per-character CSS transforms on Arabic).
