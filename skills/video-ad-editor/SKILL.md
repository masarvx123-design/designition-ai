---
name: video-ad-editor
description: Majed Alzaabi style talking-head & social ad editing pipeline: silence removal, Whisper Arabic word timestamps, deep-filter denoising, and FFmpeg 60fps reel mastering.
---

# Video Ad Editor Skill (Majed Alzaabi Pipeline)

Use this skill when editing talking-head reels, social ads, or podcast clips into high-retention Arabic/English short-form videos.

## Automated Pipeline
1. **Audio Denoise & Loudness:** Clean voiceovers with `deep-filter` or FFmpeg `loudnorm=I=-14:TP=-1.5:LRA=11`.
2. **Silence Trimming:** Detect silences (`silencedetect=noise=-32dB:d=0.35`) and cut dead air while preserving natural 80ms breathing room.
3. **Whisper Word-Level Timestamps:** Extract exact word timestamps for viral Arabic captions (2–4 words per frame, highlighted active word in `#FF5500`).
4. **Visual Hook & B-Roll:** Never use repetitive newspaper cutouts (`TextMatchCut`); open with real product UI, Thumbnail Poster Studio exports (`?poster=1`), or Alpha WebM kinetic titles (`?studio=1&transparent=1`).
5. **FFmpeg Master:** Export `1080x1080` (1:1 feed) or `1080x1920` (9:16 reel) at `60fps`, `libx264 -crf 18 -pix_fmt yuv420p`, and verify with `ffprobe`.
