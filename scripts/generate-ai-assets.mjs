import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

const { FONTS_CATALOG, getGoogleFontsCssUrl, getGoogleFontsSpecimenUrl } = await import(
  new URL('../data/fonts.ts', import.meta.url).href
);
const { MOTION_EFFECTS } = await import(
  new URL('../data/motionEffects.ts', import.meta.url).href
);
const { VECTOR_STICKERS_CATALOG } = await import(
  new URL('../data/vectorStickersCatalog.ts', import.meta.url).href
);

const publicDir = path.join(rootDir, 'public');
const apiDir = path.join(publicDir, 'api');
const wellKnownDir = path.join(publicDir, '.well-known');
const mcpSrcDir = path.join(rootDir, 'packages', 'mcp-server', 'src');

fs.mkdirSync(apiDir, { recursive: true });
fs.mkdirSync(wellKnownDir, { recursive: true });
fs.mkdirSync(mcpSrcDir, { recursive: true });

const enrichedFonts = FONTS_CATALOG.map((font) => {
  const cssUrl = getGoogleFontsCssUrl(font);
  const specimenUrl = getGoogleFontsSpecimenUrl(font);
  return {
    ...font,
    cssUrl,
    specimenUrl,
    cssImport: `@import url('${cssUrl}');`,
    htmlLink: `<link rel="stylesheet" href="${cssUrl}" />`,
    cssRule: `font-family: '${font.family}', ${font.style === 'serif' || font.style === 'naskh' ? 'serif' : font.style === 'mono' ? 'monospace' : 'sans-serif'};`,
  };
});

// 1. public/api/fonts.json & public/api/effects.json
const fontsJsonPayload = {
  name: 'Designition AI Font & Motion Library (ديزاينيشن AI)',
  version: '2.0.0',
  totalFonts: enrichedFonts.length,
  totalEffects: MOTION_EFFECTS.length,
  arabicFonts: enrichedFonts.filter((f) => f.isArabic).length,
  englishFonts: enrichedFonts.filter((f) => !f.isArabic).length,
  updatedAt: new Date().toISOString(),
  fonts: enrichedFonts,
};

const effectsJsonPayload = {
  name: 'Designition AI Writing Motion & Match Cut Effects (ديزاينيشن AI)',
  version: '2.0.0',
  totalEffects: MOTION_EFFECTS.length,
  defaultDurationSeconds: 5,
  effects: MOTION_EFFECTS,
};

fs.writeFileSync(path.join(apiDir, 'fonts.json'), JSON.stringify(fontsJsonPayload, null, 2), 'utf-8');
fs.writeFileSync(path.join(apiDir, 'effects.json'), JSON.stringify(effectsJsonPayload, null, 2), 'utf-8');
fs.writeFileSync(
  path.join(apiDir, 'stickers.json'),
  JSON.stringify({ total: VECTOR_STICKERS_CATALOG.length, stickers: VECTOR_STICKERS_CATALOG }, null, 2),
  'utf-8'
);
fs.writeFileSync(path.join(mcpSrcDir, 'fonts-data.json'), JSON.stringify(enrichedFonts, null, 2), 'utf-8');
fs.writeFileSync(path.join(mcpSrcDir, 'effects-data.json'), JSON.stringify(MOTION_EFFECTS, null, 2), 'utf-8');
fs.writeFileSync(path.join(mcpSrcDir, 'stickers-data.json'), JSON.stringify(VECTOR_STICKERS_CATALOG, null, 2), 'utf-8');

// 2. public/llms.txt
const llmsTxt = `# ديزاينيشن AI (Designition AI) — AI-First Font Library & Writing Motion Video Studio

> Open-source library of ${enrichedFonts.length}+ curated Arabic & English fonts + ${MOTION_EFFECTS.length} Writing Motion & Match Cut video effects (with 5s HD video export & color/gradient blending), designed for humans and AI agents (Antigravity, Claude, ChatGPT, Cursor, Copilot).

## Machine-Readable Endpoints
- Full Fonts JSON Catalog: /api/fonts.json
- Full Motion Effects JSON (${MOTION_EFFECTS.length} effects): /api/effects.json
- Full Vector SVG Stickers JSON (${VECTOR_STICKERS_CATALOG.length} unique SVGs): /api/stickers.json
- Complete Markdown Catalog: /llms-full.txt
- OpenAPI 3.1 Spec (ChatGPT Actions): /api/openapi.yaml
- AI Plugin Manifest: /.well-known/ai-plugin.json

## Automatic 5-Second Video & Poster Generation URLs
AI agents can open or link directly to generate a 5s Match Cut / Alpha WebM video or HD PNG Poster/Thumbnail:
- Video Studio (Multi-Scene + Alpha WebM): \`/?studio=1&word=<WORD>&effect=<EFFECT_ID>&font=<FONT_ID>&duration=5&autoExport=1\`
- Thumbnail & Poster Studio: \`/?poster=1&title=<TITLE>&subtitle=<SUBTITLE>&badge=<BADGE>&ratio=16:9&theme=white-orange&autoExport=1\`
- 150 Unique Vector Stickers: \`/?stickers=1\`

Popular Effect IDs:
- \`match-cut-classic\`: Newspaper/editorial Match Cut with locked highlighted word (Arabic & English)
- \`match-cut-radial-blur\`: Motion-blurred editorial lines + sharp center word
- \`match-cut-dark-grid\`: Dark studio grid + glowing highlight
- \`ink-pen-draw\`, \`marker-highlight-swipe\`, \`circle-sketch-loop\`, \`spring-pop\`, \`word-rise-rtl\`, \`chromatic-split\`

## Quick Usage for AI Agents
1. Fetch \`/api/fonts.json\` and \`/api/effects.json\` or use the \`designition-ai\` MCP server.
2. Call \`list_motion_effects\` or \`generate_motion_config\` to build a 5s video config for any Arabic/English word.
3. Inject \`htmlLink\` into \`<head>\` or \`cssImport\` into CSS, and apply \`cssRule\`.
`;

fs.writeFileSync(path.join(publicDir, 'llms.txt'), llmsTxt, 'utf-8');

// 3. public/llms-full.txt
const llmsFullLines = [
  `# ديزاينيشن AI (Designition AI) — Complete Font & Motion Catalog (${enrichedFonts.length} Fonts, ${MOTION_EFFECTS.length} Effects)`,
  '',
  '## Motion Effects (110+)',
  ...MOTION_EFFECTS.map((e) => `- \`${e.id}\` (${e.category}): **${e.nameAr}** / ${e.nameEn} — ${e.descriptionAr}`),
  '',
  '## Fonts',
  ...enrichedFonts.map(
    (f) =>
      `## ${f.nameEn} (${f.nameAr}) — \`${f.id}\`
- **Family:** \`${f.family}\` | **Arabic:** ${f.isArabic ? 'Yes' : 'No'} | **Style:** ${f.style} | **License:** ${f.license}
- **Weights:** ${f.weights.join(', ')}
- **Categories:** ${f.categories.join(', ')}
- **CSS Import:** \`${f.cssImport}\`
- **CSS Rule:** \`${f.cssRule}\``
  ),
];

fs.writeFileSync(path.join(publicDir, 'llms-full.txt'), llmsFullLines.join('\n'), 'utf-8');

// 4. public/api/openapi.yaml
const openapiYaml = `openapi: 3.1.0
info:
  title: Designition AI Font & Motion API (ديزاينيشن AI)
  version: 2.0.0
  description: >
    Query ${enrichedFonts.length}+ curated Arabic and English fonts and ${MOTION_EFFECTS.length}+ writing motion / match-cut video effects.
servers:
  - url: https://masarvx123-design.github.io/designition-ai
    description: Designition AI GitHub Pages deployment
paths:
  /api/fonts.json:
    get:
      operationId: getAllFonts
      summary: Get the complete catalog of ${enrichedFonts.length}+ Arabic & English fonts
      responses:
        "200":
          description: Full JSON catalog of fonts
  /api/effects.json:
    get:
      operationId: getMotionEffects
      summary: Get all ${MOTION_EFFECTS.length}+ Writing Motion & Match Cut video effects
      responses:
        "200":
          description: Full JSON catalog of motion effects
  /api/stickers.json:
    get:
      operationId: getVectorStickers
      summary: Get all ${VECTOR_STICKERS_CATALOG.length} unique SVG vector stickers and editing accessories
      responses:
        "200":
          description: Full JSON catalog of unique SVG stickers
`;

fs.writeFileSync(path.join(apiDir, 'openapi.yaml'), openapiYaml, 'utf-8');

// 5. public/.well-known/ai-plugin.json
const aiPlugin = {
  schema_version: 'v1',
  name_for_human: 'Designition AI Font & Motion Studio (ديزاينيشن AI)',
  name_for_model: 'khatt_ai',
  description_for_human: `Browse ${enrichedFonts.length}+ Arabic & English fonts and generate 5-second Match Cut & Writing Motion videos with ${MOTION_EFFECTS.length}+ effects.`,
  description_for_model: `Search ${enrichedFonts.length}+ Arabic & English fonts, recommend pairings, and generate 5-second Match Cut & Writing Motion video configurations across ${MOTION_EFFECTS.length}+ effects.`,
  auth: { type: 'none' },
  api: {
    type: 'openapi',
    url: '/api/openapi.yaml',
  },
};

fs.writeFileSync(path.join(wellKnownDir, 'ai-plugin.json'), JSON.stringify(aiPlugin, null, 2), 'utf-8');

console.log(`Generated AI assets: ${enrichedFonts.length} fonts + ${MOTION_EFFECTS.length} motion effects.`);
