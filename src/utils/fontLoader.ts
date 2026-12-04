import { FontEntry, getGoogleFontsCssUrl } from '../../data/fonts';

const loadedFontFamilies = new Set<string>();

export function loadGoogleFont(font: FontEntry): void {
  if (typeof document === 'undefined') return;
  if (loadedFontFamilies.has(font.family)) return;

  loadedFontFamilies.add(font.family);
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = getGoogleFontsCssUrl(font);
  link.dataset.saffFont = font.id;
  document.head.appendChild(link);
}

const ARABIC_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];

export function toArabicDigits(num: number | string): string {
  return String(num).replace(/\d/g, (d) => ARABIC_DIGITS[Number(d)] ?? d);
}

export function formatWeightsLabel(count: number): string {
  if (count === 1) return 'وزن واحد';
  if (count === 2) return 'وزنان';
  if (count >= 3 && count <= 10) return `${toArabicDigits(count)} أوزان`;
  return `${toArabicDigits(count)} وزناً`;
}

export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}
