#!/usr/bin/env node
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { getAllFonts, getFontByIdOrName, recommendFonts, searchFonts } from './store.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
function getEffectsData(): Array<{ id: string; nameAr: string; nameEn: string; category: string; descriptionAr: string }> {
  const p = path.join(__dirname, 'effects-data.json');
  return JSON.parse(fs.readFileSync(p, 'utf-8'));
}

function getStickersData(): Array<{ id: string; nameAr: string; nameEn: string; category: string; tags: string[]; svg: string }> {
  const p = path.join(__dirname, 'stickers-data.json');
  return fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, 'utf-8')) : [];
}

const server = new McpServer({
  name: 'designition-ai',
  version: '2.0.0',
});

server.tool(
  'search_fonts',
  'Search the ديزاينيشن AI (Designition AI) catalog of 125+ Arabic & English fonts by keyword, category, style, or Arabic support.',
  {
    query: z.string().optional().describe('Search keyword in Arabic or English (e.g. "kufi", "infographic", "شعر", "cairo")'),
    category: z
      .enum(['all', 'arabic', 'english', 'poetry', 'infographic', 'posters'])
      .optional()
      .describe('Filter by category'),
    style: z
      .enum(['all', 'sans', 'serif', 'naskh', 'kufi', 'ruqaa', 'display', 'mono', 'handwriting'])
      .optional()
      .describe('Filter by typographic style'),
    arabicOnly: z.boolean().optional().describe('Set true to return only Arabic-supporting fonts'),
    limit: z.number().min(1).max(50).optional().describe('Max results to return (default 15)'),
  },
  async (args) => {
    const results = searchFonts(args);
    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify(
            {
              count: results.length,
              fonts: results.map((f) => ({
                id: f.id,
                nameAr: f.nameAr,
                nameEn: f.nameEn,
                family: f.family,
                weights: f.weights,
                isArabic: f.isArabic,
                style: f.style,
                aiUseCases: f.aiUseCases,
                pairingWith: f.pairingWith,
                cssImport: f.cssImport,
                cssRule: f.cssRule,
              })),
            },
            null,
            2
          ),
        },
      ],
    };
  }
);

server.tool(
  'recommend_fonts',
  'Recommend the best Arabic or English fonts for a specific project type, mood, or use case (e.g. "SaaS dashboard", "Arabic poetry", "YouTube thumbnail").',
  {
    useCase: z.string().describe('Project description, mood, or use case'),
    arabic: z.boolean().optional().describe('True for Arabic fonts, false for English fonts, omit for both'),
    limit: z.number().min(1).max(15).optional().describe('Number of recommendations (default 5)'),
  },
  async (args) => {
    const recommendations = recommendFonts(args);
    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify({ useCase: args.useCase, recommendations }, null, 2),
        },
      ],
    };
  }
);

server.tool(
  'get_font_css',
  'Get ready-to-paste HTML <link>, CSS @import, Tailwind v4 @theme, and font-family rule for a font.',
  {
    fontIdOrName: z.string().describe('Font ID or name (e.g. "alexandria", "IBM Plex Sans Arabic", "القاهرة")'),
  },
  async ({ fontIdOrName }) => {
    const font = getFontByIdOrName(fontIdOrName);
    if (!font) {
      return {
        content: [{ type: 'text', text: `Font "${fontIdOrName}" not found in Designition AI catalog.` }],
        isError: true,
      };
    }

    const fallback =
      font.style === 'serif' || font.style === 'naskh'
        ? 'serif'
        : font.style === 'mono'
        ? 'monospace'
        : 'sans-serif';

    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify(
            {
              id: font.id,
              family: font.family,
              weights: font.weights,
              htmlLink: font.htmlLink,
              cssImport: font.cssImport,
              cssRule: font.cssRule,
              tailwindV4Theme: `@import url('${font.cssUrl}');\n@theme {\n  --font-display: '${font.family}', ${fallback};\n}`,
              specimenUrl: font.specimenUrl,
            },
            null,
            2
          ),
        },
      ],
    };
  }
);

server.tool(
  'get_font_pairing',
  'Get curated bilingual (Arabic + English) or complementary font pairings for a given font.',
  {
    fontIdOrName: z.string().describe('Base font ID or family name'),
  },
  async ({ fontIdOrName }) => {
    const font = getFontByIdOrName(fontIdOrName);
    if (!font) {
      return {
        content: [{ type: 'text', text: `Font "${fontIdOrName}" not found.` }],
        isError: true,
      };
    }

    const pairedDetails = font.pairingWith
      .map((name) => getFontByIdOrName(name))
      .filter((x): x is NonNullable<typeof x> => Boolean(x));

    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify(
            {
              baseFont: { id: font.id, nameAr: font.nameAr, nameEn: font.nameEn, cssImport: font.cssImport },
              recommendedPairings: pairedDetails.map((p) => ({
                id: p.id,
                nameAr: p.nameAr,
                nameEn: p.nameEn,
                isArabic: p.isArabic,
                cssImport: p.cssImport,
                cssRule: p.cssRule,
              })),
            },
            null,
            2
          ),
        },
      ],
    };
  }
);

server.tool(
  'list_categories',
  'List all available font categories and total counts in Designition AI.',
  {},
  async () => {
    const all = getAllFonts();
    const categories = ['arabic', 'english', 'poetry', 'infographic', 'posters'].map((cat) => ({
      category: cat,
      count: all.filter((f) => f.categories.includes(cat)).length,
    }));

    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify({ totalFonts: all.length, categories }, null, 2),
        },
      ],
    };
  }
);

server.tool(
  'list_motion_effects',
  'List all 110+ Writing Motion & Match Cut video effects in Designition AI (filter by category or keyword).',
  {
    category: z.enum(['all', 'match-cut', 'writing-stroke', 'kinetic-arabic', 'elastic-3d', 'glitch-fx']).optional(),
    query: z.string().optional(),
  },
  async ({ category = 'all', query = '' }) => {
    const q = query.trim().toLowerCase();
    const effects = getEffectsData().filter((e) => {
      if (category !== 'all' && e.category !== category) return false;
      if (!q) return true;
      return e.id.includes(q) || e.nameAr.includes(q) || e.nameEn.toLowerCase().includes(q);
    });
    return {
      content: [{ type: 'text', text: JSON.stringify({ count: effects.length, effects }, null, 2) }],
    };
  }
);

server.tool(
  'generate_motion_config',
  'Generate a ready-to-export 5-second Writing Motion or Match Cut video configuration & direct auto-export URL for Arabic or English text.',
  {
    word: z.string().describe('Target Arabic or English word/phrase'),
    effectId: z.string().optional().describe('Effect ID (default match-cut-classic)'),
    fontId: z.string().optional().describe('Font ID (default rakkas)'),
    duration: z.number().optional().describe('Duration in seconds (default 5)'),
    autoExport: z.boolean().optional().describe('Set true to trigger automatic download when opened'),
  },
  async ({ word, effectId = 'match-cut-classic', fontId = 'rakkas', duration = 5, autoExport = true }) => {
    const studioUrl = `https://masarvx123-design.github.io/designition-ai/?studio=1&word=${encodeURIComponent(word)}&effect=${encodeURIComponent(effectId)}&font=${encodeURIComponent(fontId)}&duration=${duration}&autoExport=${autoExport ? '1' : '0'}`;
    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify({ word, effectId, fontId, duration, studioUrl }, null, 2),
        },
      ],
    };
  }
);

server.tool(
  'generate_poster_config',
  'Generate a ready-to-export HD Thumbnail or Social Poster URL (16:9, 1:1, 9:16) with Designition AI Poster Studio.',
  {
    title: z.string().describe('Main headline text (Arabic or English)'),
    subtitle: z.string().optional().describe('Secondary subtitle line'),
    badge: z.string().optional().describe('Top pill badge text'),
    fontId: z.string().optional().describe('Font ID (default cairo)'),
    ratio: z.enum(['16:9', '1:1', '9:16']).optional().describe('Aspect ratio'),
    theme: z.enum(['white-orange', 'dark-orange', 'dot-grid', 'gradient-fire', 'editorial']).optional().describe('Poster theme'),
    autoExport: z.boolean().optional().describe('Set true to trigger automatic PNG download when opened'),
  },
  async ({
    title,
    subtitle = '',
    badge = 'DESIGNITION AI',
    fontId = 'cairo',
    ratio = '16:9',
    theme = 'white-orange',
    autoExport = true,
  }) => {
    const params = new URLSearchParams({
      poster: '1',
      title,
      subtitle,
      badge,
      font: fontId,
      ratio,
      theme,
      autoExport: autoExport ? '1' : '0',
    });
    const posterUrl = `https://masarvx123-design.github.io/designition-ai/?${params.toString()}`;
    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify({ title, subtitle, badge, fontId, ratio, theme, posterUrl }, null, 2),
        },
      ],
    };
  }
);

server.tool(
  'search_stickers',
  'Search the 150 unique open-source SVG vector stickers & editing accessories (arrows, doodles, badges, frames, charts, tech icons).',
  {
    query: z.string().optional().describe('Search keyword in Arabic or English'),
    category: z.enum(['all', 'arrows', 'doodles', 'badges', 'frames', 'charts', 'tech']).optional().describe('Sticker category'),
    limit: z.number().optional().describe('Max results to return (default 10)'),
  },
  async ({ query = '', category = 'all', limit = 10 }) => {
    const q = query.trim().toLowerCase();
    const matches = getStickersData()
      .filter((s) => {
        if (category !== 'all' && s.category !== category) return false;
        if (!q) return true;
        return (
          s.nameAr.includes(q) ||
          s.nameEn.toLowerCase().includes(q) ||
          s.id.toLowerCase().includes(q) ||
          s.tags.some((t) => t.toLowerCase().includes(q))
        );
      })
      .slice(0, limit);
    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify({ count: matches.length, stickers: matches }, null, 2),
        },
      ],
    };
  }
);

const transport = new StdioServerTransport();
await server.connect(transport);
