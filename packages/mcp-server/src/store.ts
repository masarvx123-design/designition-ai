import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export interface EnrichedFont {
  id: string;
  nameAr: string;
  nameEn: string;
  family: string;
  designer: string;
  weights: number[];
  license: string;
  categories: string[];
  style: string;
  isArabic: boolean;
  vibe: string[];
  aiUseCases: string[];
  pairingWith: string[];
  readability: string;
  cssUrl: string;
  specimenUrl: string;
  cssImport: string;
  htmlLink: string;
  cssRule: string;
}

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataPath = path.join(__dirname, 'fonts-data.json');
const FONTS: EnrichedFont[] = JSON.parse(fs.readFileSync(dataPath, 'utf-8'));

export function getAllFonts(): EnrichedFont[] {
  return FONTS;
}

export function searchFonts(params: {
  query?: string;
  category?: string;
  style?: string;
  arabicOnly?: boolean;
  limit?: number;
}): EnrichedFont[] {
  const q = (params.query ?? '').trim().toLowerCase();
  const limit = params.limit ?? 15;

  return FONTS.filter((f) => {
    if (params.arabicOnly && !f.isArabic) return false;
    if (params.category && params.category !== 'all' && !f.categories.includes(params.category)) {
      return false;
    }
    if (params.style && params.style !== 'all' && f.style !== params.style) return false;

    if (q) {
      const hay = [
        f.id,
        f.nameAr,
        f.nameEn,
        f.family,
        f.designer,
        f.style,
        ...f.categories,
        ...f.vibe,
        ...f.aiUseCases,
      ]
        .join(' ')
        .toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  }).slice(0, limit);
}

export function getFontByIdOrName(idOrName: string): EnrichedFont | undefined {
  const key = idOrName.trim().toLowerCase();
  return FONTS.find(
    (f) =>
      f.id.toLowerCase() === key ||
      f.family.toLowerCase() === key ||
      f.nameEn.toLowerCase() === key ||
      f.nameAr === idOrName.trim()
  );
}

export function recommendFonts(params: {
  useCase: string;
  arabic?: boolean;
  limit?: number;
}): EnrichedFont[] {
  const terms = params.useCase
    .toLowerCase()
    .split(/[\s,،]+/)
    .filter(Boolean);

  const scored = FONTS.filter((f) => (params.arabic === undefined ? true : f.isArabic === params.arabic)).map(
    (font) => {
      const hay = [...font.vibe, ...font.aiUseCases, ...font.categories, font.style, font.readability]
        .join(' ')
        .toLowerCase();
      let score = 0;
      for (const term of terms) {
        if (hay.includes(term)) score += 3;
      }
      if (font.weights.length >= 4) score += 1;
      if (font.readability === 'high') score += 1;
      return { font, score };
    }
  );

  return scored
    .sort((a, b) => b.score - a.score)
    .slice(0, params.limit ?? 5)
    .map((s) => s.font);
}
