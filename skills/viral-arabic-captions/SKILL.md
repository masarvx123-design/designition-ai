---
name: viral-arabic-captions
description: High-retention Arabic RTL & English animated captions with millisecond word sync, spring pop, active-word orange highlight, and zero broken ligatures.
---

# Viral Arabic Captions Skill

Use this skill for Hormozi / Fares / Masar AI style short-form captions.

## Strict Arabic RTL Rules
1. **Zero Letter-Splitting:** Never split Arabic words into characters; animate whole words or phrases.
2. **Active Word Highlight:** Scale the spoken word to `1.12` with `#FF5500` pill background or `#FFFFFF` text on dark pill.
3. **Safe Margins:** Keep captions inside the central 70% safe zone (avoid TikTok/Reels bottom 220px UI).
4. **Font Pairing:** Use `Cairo`, `Tajawal`, `IBM Plex Sans Arabic`, or `Alexandria` from Designition AI `/api/fonts.json`.
5. **Instant Alpha Export:** Export transparent WebM caption/title overlays via Designition AI `?studio=1&transparent=1`.
