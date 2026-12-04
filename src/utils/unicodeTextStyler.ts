// Unicode & Rich-Text Styler — lets users copy styled text AS TEXT (not an image!)

export interface StyledTextVariant {
  id: string;
  label: string;
  value: string;
}

const EN_ALPHA = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';

function mapUnicode(text: string, upperStart: number, lowerStart: number, digitStart?: number): string {
  return Array.from(text)
    .map((ch) => {
      const code = ch.charCodeAt(0);
      if (code >= 65 && code <= 90) return String.fromCodePoint(upperStart + (code - 65));
      if (code >= 97 && code <= 122) return String.fromCodePoint(lowerStart + (code - 97));
      if (digitStart && code >= 48 && code <= 57) return String.fromCodePoint(digitStart + (code - 48));
      return ch;
    })
    .join('');
}

// Arabic letters that do NOT connect to the following letter
const AR_NON_CONNECTING = new Set(['ا', 'أ', 'إ', 'آ', 'د', 'ذ', 'ر', 'ز', 'و', 'ؤ', 'ة', 'ى', 'ء']);
const AR_LETTER_RE = /[\u0621-\u064A]/;

function applyArabicKashida(text: string, tatweelCount = 1): string {
  const tatweel = 'ـ'.repeat(tatweelCount);
  const chars = Array.from(text);
  let out = '';
  for (let i = 0; i < chars.length; i++) {
    const cur = chars[i];
    const next = chars[i + 1];
    out += cur;
    if (
      next &&
      AR_LETTER_RE.test(cur) &&
      AR_LETTER_RE.test(next) &&
      !AR_NON_CONNECTING.has(cur)
    ) {
      out += tatweel;
    }
  }
  return out;
}

export function getStyledTextVariants(text: string): StyledTextVariant[] {
  const clean = text.trim() || 'ديزاينيشن AI';
  const hasArabic = /[\u0600-\u06FF]/.test(clean);
  const hasLatin = /[A-Za-z]/.test(clean);

  const variants: StyledTextVariant[] = [];

  if (hasArabic) {
    variants.push(
      { id: 'ar-kashida-1', label: 'كشيدة أنيقة (مدّ)', value: applyArabicKashida(clean, 1) },
      { id: 'ar-kashida-2', label: 'كشيدة فخمة (مدّ مضاعف)', value: applyArabicKashida(clean, 2) },
      { id: 'ar-royal', label: 'إطار ملكي ꧁꧂', value: `꧁ ${clean} ꧂` },
      { id: 'ar-brackets', label: 'أقواس توثيق 『』', value: `『 ${clean} 』` },
      { id: 'ar-guillemets', label: 'تأطير أدبي «»', value: `« ${clean} »` },
      { id: 'ar-sparkle', label: 'تزيين نجوم ✨', value: `✦ ${clean} ✦` },
      { id: 'ar-bold-bar', label: 'خط بارز ━', value: `━ ${applyArabicKashida(clean, 1)} ━` }
    );
  }

  if (hasLatin) {
    variants.push(
      { id: 'en-bold-serif', label: 'Bold Serif (𝐁𝐨𝐥𝐝)', value: mapUnicode(clean, 0x1d400, 0x1d41a, 0x1d7ce) },
      { id: 'en-bold-sans', label: 'Bold Sans (𝗕𝗼𝗹𝗱)', value: mapUnicode(clean, 0x1d5d4, 0x1d5ee, 0x1d7ec) },
      { id: 'en-italic-bold', label: 'Bold Italic (𝑩𝒐𝒍𝒅)', value: mapUnicode(clean, 0x1d468, 0x1d482) },
      { id: 'en-script', label: 'Calligraphy (𝓑𝓸𝓵𝓭)', value: mapUnicode(clean, 0x1d4d0, 0x1d4ea) },
      { id: 'en-fraktur', label: 'Gothic (𝕭𝖔𝖑𝖉)', value: mapUnicode(clean, 0x1d56c, 0x1d586) },
      { id: 'en-double', label: 'Double Struck (𝔹𝕠𝕝𝕕)', value: mapUnicode(clean, 0x1d538, 0x1d552, 0x1d7d8) },
      { id: 'en-mono', label: 'Monospace (𝙼𝚘𝚗𝚘)', value: mapUnicode(clean, 0x1d670, 0x1d68a, 0x1d7f6) },
      { id: 'en-circled', label: 'Circled (Ⓑⓞⓛⓓ)', value: mapUnicode(clean, 0x24b6, 0x24d0) }
    );
  }

  // Ensure EN_ALPHA is referenced cleanly
  if (variants.length === 0 && EN_ALPHA.length > 0) {
    variants.push({ id: 'plain', label: 'عادي', value: clean });
  }

  return variants;
}

/**
 * Copies text as Rich HTML + Plain Text so Word, Google Docs, Notion, and Notes
 * preserve the actual font family and styling when pasted!
 */
export async function copyAsRichStyledText(text: string, fontFamily: string, isArabic: boolean): Promise<boolean> {
  const dir = isArabic ? 'rtl' : 'ltr';
  const html = `<span dir="${dir}" style="font-family:'${fontFamily}','IBM Plex Sans Arabic',sans-serif;font-size:28pt;font-weight:700;color:#111827;">${text}</span>`;

  try {
    if (navigator.clipboard && 'ClipboardItem' in window) {
      const item = new ClipboardItem({
        'text/html': new Blob([html], { type: 'text/html' }),
        'text/plain': new Blob([text], { type: 'text/plain' }),
      });
      await navigator.clipboard.write([item]);
      return true;
    }
  } catch {
    // Fallback to plain text
  }

  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}
