import { Check, Copy, Download, Image as ImageIcon, Sparkles, Video, Box, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { FontEntry, getGoogleFontsCssUrl, getGoogleFontsSpecimenUrl } from '../../data/fonts';
import { copyToClipboard, loadGoogleFont } from '../utils/fontLoader';
import { copyAsRichStyledText, getStyledTextVariants } from '../utils/unicodeTextStyler';

interface FontDetailModalProps {
  font: FontEntry | null;
  previewText: string;
  onClose: () => void;
  onConvertToMotion?: (text: string, fontId: string) => void;
  onConvertTo3D?: (text: string, fontId: string) => void;
}

type CodeTab = 'css' | 'tailwind' | 'ai-prompt' | 'json';

export function FontDetailModal({ font, previewText, onClose, onConvertToMotion, onConvertTo3D }: FontDetailModalProps) {
  const [activeTab, setActiveTab] = useState<CodeTab>('css');
  const [copied, setCopied] = useState(false);
  const [customModalText, setCustomModalText] = useState(previewText);
  const [copiedSample, setCopiedSample] = useState(false);
  const [copiedPng, setCopiedPng] = useState(false);
  const [copiedVariantId, setCopiedVariantId] = useState<string | null>(null);

  useEffect(() => {
    setCustomModalText(previewText);
  }, [previewText, font]);

  useEffect(() => {
    if (font) loadGoogleFont(font);
  }, [font]);

  if (!font) return null;

  const cssUrl = getGoogleFontsCssUrl(font);
  const specimenUrl = getGoogleFontsSpecimenUrl(font);
  const fallback = font.style === 'serif' || font.style === 'naskh' ? 'serif' : font.style === 'mono' ? 'monospace' : 'sans-serif';

  const snippets: Record<CodeTab, string> = {
    css: `<!-- HTML <head> -->
<link rel="stylesheet" href="${cssUrl}" />

/* CSS */
@import url('${cssUrl}');

.typography {
  font-family: '${font.family}', ${fallback};
}`,
    tailwind: `/* Tailwind CSS v4 (@theme) */
@import url('${cssUrl}');

@theme {
  --font-display: '${font.family}', ${fallback};
}`,
    'ai-prompt': `استخدم خط "${font.nameEn}" (${font.nameAr}) في هذا المشروع:
- رابط الاستيراد: ${cssUrl}
- قاعدة CSS: font-family: '${font.family}', ${fallback};
- الأوزان المتاحة: ${font.weights.join(', ')}
- الاستخدامات المقترحة: ${font.aiUseCases.join('، ')}
- الخطوط المتناسقة معه: ${font.pairingWith.join('، ')}`,
    json: JSON.stringify(
      {
        id: font.id,
        nameAr: font.nameAr,
        nameEn: font.nameEn,
        family: font.family,
        weights: font.weights,
        isArabic: font.isArabic,
        style: font.style,
        vibe: font.vibe,
        aiUseCases: font.aiUseCases,
        pairingWith: font.pairingWith,
        cssUrl,
      },
      null,
      2
    ),
  };

  const handleCopy = async () => {
    const ok = await copyToClipboard(snippets[activeTab]);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  const sample =
    customModalText.trim() ||
    (font.isArabic
      ? font.sampleTextAr || 'ديزاينيشن AI — مكتبة الخطوط العربية والعالمية'
      : font.sampleTextEn || 'Designition AI — Modern Typography System');

  const handleCopySample = async () => {
    const ok = await copyAsRichStyledText(sample, font.family, font.isArabic);
    if (ok) {
      setCopiedSample(true);
      setTimeout(() => setCopiedSample(false), 1800);
    }
  };

  const styledTextVariants = getStyledTextVariants(sample);

  const handleCopyAsTransparentPng = async () => {
    const weight = font.weights.includes(700) ? 700 : font.weights[0] || 400;
    try {
      await document.fonts.load(`${weight} 120px "${font.family}"`);
    } catch {
      // fallback
    }
    const canvas = document.createElement('canvas');
    canvas.width = 1200;
    canvas.height = 420;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#111827';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.direction = font.isArabic ? 'rtl' : 'ltr';
    let sz = 110;
    ctx.font = `${weight} ${sz}px "${font.family}", "IBM Plex Sans Arabic", sans-serif`;
    const mw = ctx.measureText(sample).width;
    if (mw > 1060) {
      sz = Math.max(36, Math.floor(sz * (1060 / mw)));
      ctx.font = `${weight} ${sz}px "${font.family}", "IBM Plex Sans Arabic", sans-serif`;
    }
    ctx.fillText(sample, 600, 210);

    canvas.toBlob(async (blob) => {
      if (!blob) return;
      try {
        if (navigator.clipboard && 'ClipboardItem' in window) {
          await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
          setCopiedPng(true);
          setTimeout(() => setCopiedPng(false), 2000);
          return;
        }
      } catch {
        // Fallback to download
      }
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${font.id}-transparent.png`;
      a.click();
      URL.revokeObjectURL(url);
    }, 'image/png');
  };

  const googleDownloadUrl = `https://fonts.google.com/download?family=${encodeURIComponent(font.family)}`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/60 p-0 backdrop-blur-xs sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-t-3xl border border-slate-200 bg-white p-5 shadow-2xl sm:rounded-3xl dark:border-slate-800 dark:bg-[#131622]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">{font.nameAr}</h2>
              <span className="rounded-full bg-orange-50 px-2.5 py-0.5 text-xs font-semibold text-[#E04B00] dark:bg-orange-950/60 dark:text-orange-300">
                {font.license}
              </span>
            </div>
            <p dir="ltr" className="text-left text-xs text-slate-500 dark:text-slate-400">
              {font.nameEn} • Designed by {font.designer}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
            aria-label="إغلاق"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Interactive Live Typing Box */}
        <div className="my-4 space-y-2 rounded-2xl border border-orange-100 bg-orange-50/40 p-3.5 dark:border-orange-900/40 dark:bg-orange-950/20">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-[#E04B00] dark:text-orange-300">
              ✍️ اكتب وجرّب مباشرة بهذا الخط
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
              {onConvertToMotion && (
                <button
                  type="button"
                  onClick={() => onConvertToMotion(sample, font.id)}
                  className="inline-flex items-center gap-1 rounded-lg bg-[#FF5500] px-2.5 py-1 text-xs font-bold text-white shadow-2xs transition hover:bg-[#E04B00] active:scale-95"
                  title="تحويل هذا النص والخط فوراً إلى فيديو موشن"
                >
                  <Video className="h-3.5 w-3.5" />
                  <span>حوّل لموشن ⚡</span>
                </button>
              )}
              {onConvertTo3D && (
                <button
                  type="button"
                  onClick={() => onConvertTo3D(sample, font.id)}
                  className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-2.5 py-1 text-xs font-bold text-white shadow-2xs transition hover:bg-slate-800 active:scale-95 dark:bg-white dark:text-slate-900"
                  title="تحويل هذا النص والخط إلى مجسم 3D لـ Blender"
                >
                  <Box className="h-3.5 w-3.5" />
                  <span>حوّل لمجسم 3D</span>
                </button>
              )}
              <button
                type="button"
                onClick={handleCopyAsTransparentPng}
                className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 shadow-2xs transition hover:bg-[#FF5500] hover:text-white dark:bg-slate-900 dark:text-slate-200"
                title="نسخ النص بنفس الخط كصورة شفافة للصقه في أي برنامج"
              >
                {copiedPng ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-500" />
                    <span>نُسخت الصورة!</span>
                  </>
                ) : (
                  <>
                    <ImageIcon className="h-3.5 w-3.5" />
                    <span>نسخ كصورة شفافة</span>
                  </>
                )}
              </button>
              <a
                href={googleDownloadUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 shadow-2xs transition hover:bg-[#FF5500] hover:text-white dark:bg-slate-900 dark:text-slate-200"
                title="تنزيل ملف الخط .TTF لتثبيته على الهاتف أو الكمبيوتر"
              >
                <Download className="h-3.5 w-3.5" />
                <span>تنزيل الخط</span>
              </a>
              <button
                type="button"
                onClick={handleCopySample}
                className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 shadow-2xs transition hover:bg-[#FF5500] hover:text-white dark:bg-slate-900 dark:text-slate-200"
              >
              {copiedSample ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-500" />
                  <span>تم النسخ</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>نسخ النص</span>
                </>
                )}
              </button>
            </div>
          </div>
          <textarea
            rows={2}
            value={customModalText}
            onChange={(e) => setCustomModalText(e.target.value)}
            placeholder="اكتب هنا أي نص لتجربته ونسخه..."
            dir={font.isArabic || /[\u0600-\u06FF]/.test(sample) ? 'rtl' : 'ltr'}
            className="w-full resize-none rounded-xl border border-slate-200 bg-white px-3 py-2 text-2xl leading-relaxed text-slate-900 focus:border-orange-500 focus:outline-none dark:border-slate-800 dark:bg-[#0D0F17] dark:text-white"
            style={{ fontFamily: `'${font.family}', ${fallback}` }}
          />
          <div className="flex flex-wrap items-center gap-1.5 pt-1">
            <span className="text-[11px] font-bold text-slate-500">نسخ كنص مزخرف (يلصق كنص في أي تطبيق):</span>
            {styledTextVariants.map((v) => (
              <button
                key={v.id}
                type="button"
                onClick={async () => {
                  const ok = await copyToClipboard(v.value);
                  if (ok) {
                    setCopiedVariantId(v.id);
                    setTimeout(() => setCopiedVariantId(null), 1500);
                  }
                }}
                className="rounded-lg border border-orange-200 bg-white px-2 py-1 text-[11px] font-semibold text-slate-800 transition hover:border-[#FF5500] hover:text-[#FF5500] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                title={v.label}
              >
                {copiedVariantId === v.id ? '✓ نُسخ' : v.value}
              </button>
            ))}
          </div>
        </div>

        {/* All Weights Preview */}
        <div className="my-4 space-y-2.5">
          <h3 className="text-xs font-bold text-slate-500 dark:text-slate-400">
            معاينة الأوزان ({font.weights.length})
          </h3>
          <div className="space-y-2 rounded-2xl border border-slate-100 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-900/50">
            {font.weights.map((w) => (
              <div
                key={w}
                className="flex flex-col gap-1 border-b border-slate-200/60 pb-2 last:border-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800"
              >
                <span dir="ltr" className="text-[11px] font-mono text-slate-400">
                  {w}
                </span>
                <p
                  dir={font.isArabic || /[\u0600-\u06FF]/.test(sample) ? 'rtl' : 'ltr'}
                  className="text-xl leading-snug text-slate-900 dark:text-slate-100 sm:text-2xl"
                  style={{ fontFamily: `'${font.family}', ${fallback}`, fontWeight: w }}
                >
                  {sample}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* AI Metadata & Pairings */}
        <div className="my-4 grid gap-3 sm:grid-cols-2">
          <div className="rounded-2xl border border-orange-100 bg-orange-50/50 p-3 dark:border-orange-900/40 dark:bg-orange-950/20">
            <div className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-[#E04B00] dark:text-orange-300">
              <Sparkles className="h-3.5 w-3.5" />
              <span>استخدامات AI المقترحة</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {font.aiUseCases.map((u) => (
                <span
                  key={u}
                  className="rounded-lg bg-white px-2 py-1 text-[11px] font-medium text-slate-700 shadow-2xs dark:bg-slate-900 dark:text-slate-300"
                >
                  {u}
                </span>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-50/60 p-3 dark:border-slate-800 dark:bg-slate-900/40">
            <div className="mb-1.5 text-xs font-bold text-slate-700 dark:text-slate-300">
              خطوط متناسقة (Font Pairing)
            </div>
            <div className="flex flex-wrap gap-1.5">
              {font.pairingWith.map((p) => (
                <span
                  key={p}
                  dir="ltr"
                  className="rounded-lg bg-white px-2 py-1 text-[11px] font-medium text-slate-700 shadow-2xs dark:bg-slate-900 dark:text-slate-300"
                >
                  {p}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Developer & AI Snippets */}
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
              {(
                [
                  { id: 'css', label: 'CSS / HTML' },
                  { id: 'tailwind', label: 'Tailwind v4' },
                  { id: 'ai-prompt', label: 'AI Prompt' },
                  { id: 'json', label: 'JSON' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                    activeTab === tab.id
                      ? 'bg-white text-[#FF5500] shadow-xs dark:bg-slate-900 dark:text-orange-400'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#FF5500] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#E04B00] active:scale-95"
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copied ? 'تم النسخ!' : 'نسخ الكود'}</span>
            </button>
          </div>

          <pre
            dir="ltr"
            className="overflow-x-auto rounded-2xl bg-slate-950 p-3.5 text-left text-xs leading-relaxed text-slate-100"
          >
            <code>{snippets[activeTab]}</code>
          </pre>
        </div>

        {/* Footer Actions */}
        <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 dark:border-slate-800">
          <span className="text-xs text-slate-500 dark:text-slate-400">
            مرخّص مجاناً للاستخدام الشخصي والتجاري ({font.license})
          </span>
          <a
            href={specimenUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-800 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
          >
            <Download className="h-4 w-4" />
            <span>تحميل الخط</span>
          </a>
        </div>
      </div>
    </div>
  );
}
