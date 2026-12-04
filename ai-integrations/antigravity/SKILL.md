---
name: designition-ai
description: Search 125+ Arabic & English fonts AND generate 5-second Match Cut & Writing Motion videos (110+ effects, color/gradient blending) using ديزاينيشن AI (Designition AI). Use whenever creating Arabic/English kinetic typography, viral Match Cut shorts, or choosing fonts.
---

# ديزاينيشن AI (Designition AI) — Font & Writing Motion Skill

Use **ديزاينيشن AI** whenever the user wants:
1. **Arabic or English typography** (125+ curated Google Fonts).
2. **Viral Match Cut / Newspaper Highlight Shorts** (locked center word with highlight marker + rapid editorial background flashes — Arabic or English).
3. **5-Second Writing Motion Videos** across **110+ kinetic, calligraphy, and 3D/FX effects** with solid or gradient color blending.

## Automatic AI Execution Paths

### 1. Instant 5-Second Video Generation via Designition AI Web Studio
Open or direct the user/browser to the studio URL with query parameters to auto-load and optionally auto-export a 5s HD video:
```
https://masarvx123-design.github.io/designition-ai/?studio=1&word=<WORD>&effect=<EFFECT_ID>&font=<FONT_ID>&duration=5&autoExport=1
```
- `word`: Any Arabic or English word/phrase (e.g. `مسار`, `ديزاينيشن`, `AURA`, `Match Cut`)
- `effect`: Any of the 110+ effect IDs from `public/api/effects.json`:
  - **Match Cut (Shorts Style):** `match-cut-classic`, `match-cut-radial-blur`, `match-cut-dark-grid`, `match-cut-arabic-press`, `match-cut-orange-pulse`, `match-cut-magazine`, `match-cut-news-ticker`
  - **Writing & Strokes:** `ink-pen-draw`, `brush-sweep`, `marker-highlight-swipe`, `double-underline-draw`, `circle-sketch-loop`, `calligraphy-qalam`, `neon-tube-trace`
  - **Arabic-Safe Kinetic:** `word-rise-rtl`, `word-slide-rtl`, `word-highlight-sweep`, `kashida-pulse`, `reel-hook-slam`, `subtitle-highlight`
  - **Kinetic & 3D FX:** `spring-pop`, `snap-zoom-in`, `whip-pan-rtl`, `chromatic-split`, `digital-glitch`, `extrude-3d-shadow`
- `font`: Font ID from `public/api/fonts.json` (e.g. `rakkas`, `alexandria`, `cairo`, `ibm-plex-sans-arabic`, `amiri`, `bebas-neue`)

### 2. Via MCP Server (`designition-ai`) or CLI
- **MCP Tools:** `search_fonts`, `recommend_fonts`, `get_font_css`, `get_font_pairing`, `list_motion_effects`, `generate_motion_config`
- **CLI:**
  ```bash
  node packages/mcp-server/dist/cli.js search "إنفوجرافيك" --arabic
  node packages/mcp-server/dist/cli.js effects match-cut
  node packages/mcp-server/dist/cli.js motion "مسار" --effect match-cut-classic --duration 5
  ```

### 3. Quick Typography Rules
- **UI & Infographics (Arabic):** `IBM Plex Sans Arabic`, `Alexandria`, `Cairo`, `Tajawal`, `Readex Pro`
- **Poetry & Literary:** `Amiri`, `El Messiri`, `Scheherazade New`, `Noto Naskh Arabic`
- **Posters & Match Cut Reels:** `Lalezar`, `Rakkas`, `Jomhuria`, `Reem Kufi`, `Qahiri`
- **Never** add `letter-spacing` to Arabic text or animate Arabic characters individually.
