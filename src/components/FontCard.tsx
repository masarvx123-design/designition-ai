import { Heart, Download, Check, Copy, Plus, Sparkles, Image as ImageIcon } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { FontEntry, getGoogleFontsCssUrl, getGoogleFontsSpecimenUrl } from '../../data/fonts';
import { copyToClipboard, formatWeightsLabel, loadGoogleFont } from '../utils/fontLoader';

interface FontCardProps {
  font: FontEntry;
  previewText: string;
  fontSize: number;
  isFavorite: boolean;
  onToggleFavorite: (id: string) => void;
  isCompared: boolean;
  onToggleCompare: (id: string) => void;
  onSelect: (font: FontEntry) => void;
  viewMode: 'grid' | 'list';
}

export function FontCard({
  font,
  previewText,
  fontSize,
  isFavorite,
  onToggleFavorite,
  isCompared,
  onToggleCompare,
  onSelect,
  viewMode,
}: FontCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [copiedCss, setCopiedCss] = useState(false);
  const [copiedText, setCopiedText] = useState(false);

  // Lazy-load Google Font stylesheet when card nears viewport
  useEffect(() => {
    const el = cardRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          loadGoogleFont(font);
          observer.disconnect();
        }
      },
      { rootMargin: '250px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [font]);

  const displaySample =
    previewText.trim() ||
    (font.isArabic ? font.sampleTextAr || 'جمال الحروف العربية' : font.sampleTextEn || 'Modern Typography');

  const handleCopyCss = async (e: React.MouseEvent) => {
    e.stopPropagation();
    const css = `@import url('${getGoogleFontsCssUrl(font)}');\nfont-family: '${font.family}', sans-serif;`;
    const ok = await copyToClipboard(css);
    if (ok) {
      setCopiedCss(true);
      setTimeout(() => setCopiedCss(false), 1800);
    }
  };

  const handleCopySampleText = async (e: React.MouseEvent) => {
    e.stopPropagation();
    const ok = await copyToClipboard(displaySample);
    if (ok) {
      setCopiedText(true);
      setTimeout(() => setCopiedText(false), 1800);
    }
  };

  const handleDownloadPng = async (e: React.MouseEvent) => {
    e.stopPropagation();
    const weight = font.weights.includes(700) && font.style === 'display' ? 700 : 400;
    try {
      await document.fonts.load(`${weight} 120px "${font.family}"`);
    } catch {
      // Fallback to already-loaded font face
    }

    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1080;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Dark luxury background
    const bgGrad = ctx.createRadialGradient(540, 520, 40, 540, 540, 620);
    bgGrad.addColorStop(0, '#181C2B');
    bgGrad.addColorStop(1, '#090A0D');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, 1080, 1080);

    // Subtle border
    ctx.strokeStyle = 'rgba(218, 185, 120, 0.25)';
    ctx.lineWidth = 2;
    ctx.strokeRect(48, 48, 984, 984);

    // Gold gradient text
    const textGrad = ctx.createLinearGradient(240, 380, 840, 700);
    textGrad.addColorStop(0, '#FFF5DC');
    textGrad.addColorStop(0.5, '#E7C98B');
    textGrad.addColorStop(1, '#C99C4B');

    const isRtl = font.isArabic || /[\u0600-\u06FF]/.test(displaySample);
    ctx.direction = isRtl ? 'rtl' : 'ltr';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = textGrad;

    // Auto-fit font size
    let size = 190;
    ctx.font = `${weight} ${size}px "${font.family}", sans-serif`;
    while (ctx.measureText(displaySample).width > 900 && size > 48) {
      size -= 8;
      ctx.font = `${weight} ${size}px "${font.family}", sans-serif`;
    }

    ctx.shadowColor = 'rgba(0, 0, 0, 0.7)';
    ctx.shadowBlur = 24;
    ctx.shadowOffsetY = 10;
    ctx.fillText(displaySample, 540, 540);

    const link = document.createElement('a');
    link.download = `khatt-ai-${font.id}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  return (
    <article
      ref={cardRef}
      onClick={() => onSelect(font)}
      className={`group relative flex cursor-pointer flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-3.5 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-orange-300 hover:shadow-md dark:border-slate-800 dark:bg-[#131622] dark:hover:border-orange-500/50 ${
        viewMode === 'list' ? 'sm:p-4' : ''
      }`}
    >
      {/* Top Header: Font Name + Favorite / Compare */}
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <h3 className="truncate text-sm font-bold text-slate-900 dark:text-white">
              {font.nameAr}
            </h3>
            {font.aiUseCases.length > 0 && (
              <span
                className="hidden shrink-0 items-center gap-0.5 rounded-md bg-orange-50 px-1.5 py-0.5 text-[9px] font-semibold text-[#FF5500] sm:inline-flex dark:bg-orange-950/60 dark:text-orange-300"
                title={`AI: ${font.aiUseCases.join('، ')}`}
              >
                <Sparkles className="h-2.5 w-2.5" />
                AI
              </span>
            )}
          </div>
          <p dir="ltr" className="truncate text-left text-[11px] font-medium text-slate-400">
            {font.nameEn}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleCompare(font.id);
            }}
            className={`flex h-7 w-7 items-center justify-center rounded-lg transition active:scale-90 ${
              isCompared
                ? 'bg-[#FF5500] text-white'
                : 'text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-200'
            }`}
            title={isCompared ? 'إزالة من المقارنة' : 'إضافة للمقارنة'}
            aria-label="مقارنة الخط"
          >
            {isCompared ? <Check className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleFavorite(font.id);
            }}
            className={`flex h-7 w-7 items-center justify-center rounded-lg transition active:scale-90 ${
              isFavorite
                ? 'text-rose-500'
                : 'text-slate-400 hover:bg-slate-100 hover:text-rose-500 dark:hover:bg-slate-800'
            }`}
            title={isFavorite ? 'إزالة من المفضلة' : 'إضافة للمفضلة'}
            aria-label="المفضلة"
          >
            <Heart className={`h-4 w-4 ${isFavorite ? 'fill-rose-500' : ''}`} />
          </button>
        </div>
      </div>

      {/* Live Font Specimen Preview */}
      <div
        className="my-3 flex min-h-[60px] items-center overflow-hidden rounded-xl bg-slate-50/70 px-2.5 py-2 dark:bg-slate-900/50"
        dir={font.isArabic || /[\u0600-\u06FF]/.test(displaySample) ? 'rtl' : 'ltr'}
      >
        <p
          className="w-full truncate leading-snug text-slate-900 dark:text-slate-100"
          style={{
            fontFamily: `'${font.family}', sans-serif`,
            fontSize: `${fontSize}px`,
            fontWeight: font.weights.includes(700) && font.style === 'display' ? 700 : 400,
          }}
        >
          {displaySample}
        </p>
      </div>

      {/* Numerals Row (matching screenshot) */}
      <div
        className="mb-2.5 flex items-center justify-between gap-2 border-b border-slate-100 pb-2 text-[11px] text-slate-400 dark:border-slate-800/80"
        style={{ fontFamily: `'${font.family}', sans-serif` }}
      >
        <span className="truncate">{font.isArabic ? '٠١٢٣٤٥٦٧٨٩' : font.designer}</span>
        <span dir="ltr" className="shrink-0 tracking-wide">
          0123456789
        </span>
      </div>

      {/* Footer: Weights + License & Actions */}
      <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
        <span className="truncate font-medium">
          {formatWeightsLabel(font.weights.length)} • {font.license}
        </span>

        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={handleCopySampleText}
            className="inline-flex h-7 items-center gap-1 rounded-lg px-2 text-[11px] font-medium text-slate-600 transition hover:bg-orange-50 hover:text-[#FF5500] dark:text-slate-300 dark:hover:bg-orange-950/60 dark:hover:text-orange-400"
            title="نسخ النص"
          >
            {copiedText ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-500" />
                <span className="text-emerald-600 dark:text-emerald-400">نُسخ</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">نص</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleCopyCss}
            className="inline-flex h-7 items-center gap-1 rounded-lg px-2 text-[11px] font-medium text-slate-600 transition hover:bg-orange-50 hover:text-[#FF5500] dark:text-slate-300 dark:hover:bg-orange-950/60 dark:hover:text-orange-400"
            title="نسخ كود CSS"
          >
            {copiedCss ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-500" />
                <span className="text-emerald-600 dark:text-emerald-400">CSS</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">CSS</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleDownloadPng}
            className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-slate-500 transition hover:bg-orange-50 hover:text-[#FF5500] dark:text-slate-400 dark:hover:bg-orange-950/60 dark:hover:text-orange-400"
            title="حفظ النص كصورة PNG"
            aria-label="حفظ كصورة PNG"
          >
            <ImageIcon className="h-3.5 w-3.5" />
          </button>

          <a
            href={getGoogleFontsSpecimenUrl(font)}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-[#FF5500] dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-orange-400"
            title="تحميل الخط من Google Fonts"
            aria-label="تحميل الخط"
          >
            <Download className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </article>
  );
}
