---
name: prompt-motion
description: Code-driven continuous-transformation motion graphics (120 BPM, deterministic seek(t), studio white/orange palette, Web Audio beat sync) integrated directly inside Designition AI (?prompt-motion=1).
---

# Prompt Motion Skill (Designition AI Built-In)

Use this skill whenever generating continuous-transformation motion graphics, showreels, or deterministic `seek(t)` animations.

## 5 Golden Rules
1. **Continuous Transformation:** Zero hard cuts or cheap crossfades; every element morphs smoothly from the previous state.
2. **Rhythmic Pacing:** Lock motion pulses to **120 BPM** (1 beat = 0.5s) with seamless loop start/end frames.
3. **Studio Palette:** Pure White (`#FFFFFF`), Dark Slate (`#111827`), Electric Orange (`#FF5500`).
4. **Banned Effects:** No random confetti bursts, cheap neon glows, lens flares, or artificial camera shake.
5. **Deterministic Time Math:** Drive every frame from `style = f(t)` (`window.seek(t)`).

## Built-In Website & MCP Access
- Open directly in Designition AI: `https://masarvx123-design.github.io/designition-ai/?prompt-motion=1`
- MCP Tool: `generate_prompt_motion`
- CLI: `node packages/mcp-server/dist/cli.js prompt-motion "<HEADLINE>" --preset continuous-morph --duration 6`
