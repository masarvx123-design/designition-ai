#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { getAllFonts, getFontByIdOrName, recommendFonts, searchFonts } from './store.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
function getEffectsData(): Array<{ id: string; nameAr: string; nameEn: string; category: string; descriptionAr: string }> {
  const p = path.join(__dirname, 'effects-data.json');
  return JSON.parse(fs.readFileSync(p, 'utf-8'));
}

const [, , command, ...rest] = process.argv;

function printHelp() {
  console.log(`
ديزاينيشن AI (Designition AI) — Font & Writing Motion CLI (${getAllFonts().length} fonts, ${getEffectsData().length} effects)

Usage:
  designition-ai search <query> [--arabic]
  designition-ai recommend <useCase> [--arabic]
  designition-ai css <fontIdOrName>
  designition-ai effects [queryOrCategory]
  designition-ai motion <word> [--effect match-cut-classic] [--font rakkas] [--duration 5]
  designition-ai poster <title> [--ratio 16:9] [--theme white-orange] [--font cairo]
  designition-ai stats
`);
}

if (!command || command === '--help' || command === '-h') {
  printHelp();
  process.exit(0);
}

const arabicOnly = rest.includes('--arabic');
const queryArgs = rest.filter((a) => a !== '--arabic');

if (command === 'search') {
  const query = queryArgs.join(' ');
  const results = searchFonts({ query, arabicOnly, limit: 15 });
  console.log(JSON.stringify(results.map((f) => ({ id: f.id, nameAr: f.nameAr, nameEn: f.nameEn, weights: f.weights, cssImport: f.cssImport })), null, 2));
} else if (command === 'recommend') {
  const useCase = queryArgs.join(' ') || 'modern ui';
  const results = recommendFonts({ useCase, arabic: arabicOnly ? true : undefined, limit: 5 });
  console.log(JSON.stringify(results.map((f) => ({ id: f.id, nameAr: f.nameAr, nameEn: f.nameEn, aiUseCases: f.aiUseCases, cssImport: f.cssImport })), null, 2));
} else if (command === 'css') {
  const name = queryArgs.join(' ');
  const font = getFontByIdOrName(name);
  if (!font) {
    console.error(`Font "${name}" not found.`);
    process.exit(1);
  }
  console.log(`${font.htmlLink}\n${font.cssImport}\n${font.cssRule}`);
} else if (command === 'effects') {
  const q = queryArgs.join(' ').toLowerCase();
  const list = getEffectsData().filter((e) => !q || e.id.includes(q) || e.category.includes(q) || e.nameAr.includes(q));
  console.log(JSON.stringify({ count: list.length, effects: list }, null, 2));
} else if (command === 'motion') {
  const getFlag = (flag: string, fallback: string) => {
    const idx = rest.indexOf(flag);
    return idx !== -1 && rest[idx + 1] ? rest[idx + 1] : fallback;
  };
  const word = rest.find((a) => !a.startsWith('--')) || 'مسار';
  const effect = getFlag('--effect', 'match-cut-classic');
  const font = getFlag('--font', 'rakkas');
  const duration = getFlag('--duration', '5');
  const studioUrl = `https://masarvx123-design.github.io/designition-ai/?studio=1&word=${encodeURIComponent(word)}&effect=${encodeURIComponent(effect)}&font=${encodeURIComponent(font)}&duration=${duration}&autoExport=1`;
  console.log(JSON.stringify({ word, effect, font, duration: Number(duration), studioUrl }, null, 2));
} else if (command === 'poster') {
  const getFlag = (flag: string, fallback: string) => {
    const idx = rest.indexOf(flag);
    return idx !== -1 && rest[idx + 1] ? rest[idx + 1] : fallback;
  };
  const title = rest.find((a) => !a.startsWith('--')) || 'ديزاينيشن AI';
  const ratio = getFlag('--ratio', '16:9');
  const theme = getFlag('--theme', 'white-orange');
  const font = getFlag('--font', 'cairo');
  const posterUrl = `https://masarvx123-design.github.io/designition-ai/?poster=1&title=${encodeURIComponent(title)}&ratio=${encodeURIComponent(ratio)}&theme=${encodeURIComponent(theme)}&font=${encodeURIComponent(font)}&autoExport=1`;
  console.log(JSON.stringify({ title, ratio, theme, font, posterUrl }, null, 2));
} else if (command === 'stats') {
  const all = getAllFonts();
  console.log(JSON.stringify({ totalFonts: all.length, totalEffects: getEffectsData().length, arabic: all.filter((f) => f.isArabic).length, english: all.filter((f) => !f.isArabic).length }, null, 2));
} else {
  printHelp();
  process.exit(1);
}
