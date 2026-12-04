// Gemini AI "Brain" for Blender 3D Converter (4-Key Rotation in localStorage)
// The AI ONLY analyzes the 1-4 images + user prompt and returns exact parameters;
// the deterministic local mesh engine performs the actual cutting & 3D extrusion.

const STORAGE_KEY = 'khatt-gemini-keys';

export interface GeminiBlenderPlan {
  threshold: number;
  invert: boolean;
  depth: number;
  bevel: number;
  preserveColors: boolean;
  sideColor: string;
  notesAr: string;
}

export function loadGeminiKeys(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return ['', '', '', ''];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return [0, 1, 2, 3].map((i) => String(parsed[i] || '').trim());
    }
  } catch {
    // ignore
  }
  return ['', '', '', ''];
}

export function saveGeminiKeys(keys: string[]): void {
  const normalized = [0, 1, 2, 3].map((i) => String(keys[i] || '').trim());
  localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
}

function parseDataUrl(dataUrl: string): { mimeType: string; data: string } | null {
  const m = dataUrl.match(/^data:([^;]+);base64,(.+)$/);
  if (!m) return null;
  return { mimeType: m[1], data: m[2] };
}

export async function analyzeLogoWithGeminiBrain(
  images: { label: string; dataUrl: string }[],
  userPrompt: string,
  keys: string[]
): Promise<{ plan: GeminiBlenderPlan; usedKeyIndex: number }> {
  const validKeys = keys.map((k, idx) => ({ key: k.trim(), idx })).filter((x) => x.key.length > 8);
  if (validKeys.length === 0) {
    throw new Error('أضف مفتاح Gemini API واحد على الأقل في خانة مفاتيح الذكاء الاصطناعي.');
  }

  const parts: Array<{ text?: string; inlineData?: { mimeType: string; data: string } }> = [
    {
      text: `You are the thinking brain for a 3D Blender Logo Cutter.
The user uploaded ${images.length} image view(s) (${images.map((i) => i.label).join(', ')}) and wrote this instruction:
"${userPrompt || 'اجعل المجسم دقيقاً ونظيفاً بنفس الألوان الأصلية'}"

Do NOT generate a mesh yourself. ONLY return valid JSON (no markdown fences) with the exact cutting & extrusion parameters for our local deterministic engine:
{
  "threshold": <integer 40..220 for separating logo from background>,
  "invert": <boolean, true only if background is being selected instead of logo>,
  "depth": <integer 4..35 for 3D extrusion thickness>,
  "bevel": <number 0..5 step 0.5 for edge bevel>,
  "preserveColors": <boolean, true to keep original image colors>,
  "sideColor": "<hex color e.g. #111827 for extruded side walls>",
  "notesAr": "<short 1-sentence Arabic explanation of what you tuned>"
}`,
    },
  ];

  for (const img of images) {
    const parsed = parseDataUrl(img.dataUrl);
    if (parsed) {
      parts.push({ text: `View: ${img.label}` });
      parts.push({ inlineData: parsed });
    }
  }

  let lastErr = 'فشل الاتصال بمفاتيح Gemini';
  for (const { key, idx } of validKeys) {
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(key)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts }],
            generationConfig: {
              temperature: 0.2,
              responseMimeType: 'application/json',
            },
          }),
        }
      );

      if (!res.ok) {
        const errText = await res.text();
        lastErr = `Key #${idx + 1} (${res.status}): ${errText.slice(0, 120)}`;
        continue;
      }

      const json = await res.json();
      const rawText: string = json?.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
      const cleaned = rawText.replace(/```json|```/g, '').trim();
      const parsed = JSON.parse(cleaned);

      return {
        usedKeyIndex: idx,
        plan: {
          threshold: Math.min(220, Math.max(40, Number(parsed.threshold) || 140)),
          invert: Boolean(parsed.invert),
          depth: Math.min(35, Math.max(4, Number(parsed.depth) || 14)),
          bevel: Math.min(5, Math.max(0, Number(parsed.bevel) || 2)),
          preserveColors: parsed.preserveColors !== false,
          sideColor: typeof parsed.sideColor === 'string' && parsed.sideColor.startsWith('#') ? parsed.sideColor : '#111827',
          notesAr: typeof parsed.notesAr === 'string' ? parsed.notesAr : 'تم ضبط الإعدادات تلقائياً حسب وصفك.',
        },
      };
    } catch (e) {
      lastErr = `Key #${idx + 1}: ${e instanceof Error ? e.message : String(e)}`;
    }
  }

  throw new Error(lastErr);
}
