import { Check, Copy, Download, Image as ImageIcon, Sparkles } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { FONTS_CATALOG, FontEntry } from '../../data/fonts';
import { copyToClipboard, loadGoogleFont } from '../utils/fontLoader';

export type PosterRatio = '16:9' | '1:1' | '9:16';
export type PosterTheme = 'white-orange' | 'dark-orange' | 'dot-grid' | 'gradient-fire' | 'editorial';
export type PosterAccentShape = 'none' | 'arrow' | 'circle' | 'underline' | 'sparkle';

interface ThumbnailPosterStudioProps {
  initialTitle?: string;
  initialSubtitle?: string;
  initialBadge?: string;
  initialFontId?: string;
  initialRatio?: PosterRatio;
  initialTheme?: PosterTheme;
  autoExportOnMount?: boolean;
}

function getPosterDims(ratio: PosterRatio): { w: number; h: number } {
  if (ratio === '16:9') return { w: 1920, h: 1080 };
  if (ratio === '9:16') return { w: 1080, h: 1920 };
  return { w: 1080, h: 1080 };
}

export function ThumbnailPosterStudio({
  initialTitle = 'أسرار التصميم السريع',
  initialSubtitle = 'كيف تصنع هوية احترافية في دقائق',
  initialBadge = 'جديد 2026',
  initialFontId = 'rakkas',
  initialRatio = '16:9',
  initialTheme = 'white-orange',
  autoExportOnMount = false,
}: ThumbnailPosterStudioProps) {
  const [title, setTitle] = useState(initialTitle);
  const [subtitle, setSubtitle] = useState(initialSubtitle);
  const [badge, setBadge] = useState(initialBadge);
  const [fontId, setFontId] = useState(initialFontId);
  const [ratio, setRatio] = useState<PosterRatio>(initialRatio);
  const [theme, setTheme] = useState<PosterTheme>(initialTheme);
  const [accentShape, setAccentShape] = useState<PosterAccentShape>('arrow');
  const [accentColor, setAccentColor] = useState('#FF5500');
  const [copiedAiUrl, setCopiedAiUrl] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement>(null);

  const selectedFont: FontEntry = useMemo(
    () => FONTS_CATALOG.find((f) => f.id === fontId) || FONTS_CATALOG[0],
    [fontId]
  );

  useEffect(() => {
    loadGoogleFont(selectedFont);
  }, [selectedFont]);

  const drawPoster = (canvas: HTMLCanvasElement, w: number, h: number) => {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    canvas.width = w;
    canvas.height = h;

    const isAr = /[\u0600-\u06FF]/.test(title + subtitle);
    const base = Math.min(w, h);

    // 1. Background
    if (theme === 'dark-orange') {
      ctx.fillStyle = '#0B0D14';
      ctx.fillRect(0, 0, w, h);
      const glow = ctx.createRadialGradient(w * 0.5, h * 0.5, 10, w * 0.5, h * 0.5, base * 0.7);
      glow.addColorStop(0, 'rgba(255, 85, 0, 0.25)');
      glow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);
    } else if (theme === 'gradient-fire') {
      const g = ctx.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, '#FF5500');
      g.addColorStop(1, '#F59E0B');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    } else if (theme === 'editorial') {
      ctx.fillStyle = '#EFECE6';
      ctx.fillRect(0, 0, w, h);
    } else {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, w, h);
    }

    // Subtle dot grid for white/dot-grid/dark
    if (theme === 'dot-grid' || theme === 'white-orange' || theme === 'dark-orange') {
      ctx.fillStyle = theme === 'dark-orange' ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.08)';
      const step = Math.round(base * 0.04);
      for (let x = step; x < w; x += step) {
        for (let y = step; y < h; y += step) {
          ctx.beginPath();
          ctx.arc(x, y, 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    // Outer frame border
    ctx.strokeStyle = theme === 'gradient-fire' ? 'rgba(255,255,255,0.35)' : accentColor;
    ctx.lineWidth = Math.max(6, base * 0.01);
    ctx.strokeRect(base * 0.04, base * 0.04, w - base * 0.08, h - base * 0.08);

    const isDarkText = theme === 'white-orange' || theme === 'dot-grid' || theme === 'editorial';
    const titleColor = isDarkText ? '#0F172A' : '#FFFFFF';
    const subColor = isDarkText ? '#475569' : 'rgba(255,255,255,0.85)';

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.direction = isAr ? 'rtl' : 'ltr';

    // 2. Top Badge Pill
    if (badge.trim()) {
      const bSize = Math.round(base * 0.036);
      ctx.font = `800 ${bSize}px "IBM Plex Sans Arabic", "Inter", sans-serif`;
      const bw = ctx.measureText(badge).width + bSize * 1.8;
      const bh = bSize * 1.9;
      ctx.fillStyle = theme === 'gradient-fire' ? '#0F172A' : accentColor;
      ctx.beginPath();
      ctx.roundRect(w / 2 - bw / 2, h * 0.24 - bh / 2, bw, bh, 999);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText(badge, w / 2, h * 0.24);
    }

    // 3. Main Headline
    const weight = selectedFont.weights.includes(700) ? 700 : selectedFont.weights[0] || 400;
    let hSize = Math.round(base * 0.125);
    ctx.font = `${weight} ${hSize}px "${selectedFont.family}", "IBM Plex Sans Arabic", sans-serif`;
    const mw = ctx.measureText(title).width;
    if (mw > w * 0.82) {
      hSize = Math.max(32, Math.floor(hSize * ((w * 0.82) / mw)));
      ctx.font = `${weight} ${hSize}px "${selectedFont.family}", "IBM Plex Sans Arabic", sans-serif`;
    }
    ctx.fillStyle = titleColor;
    ctx.fillText(title, w / 2, h * 0.48, w * 0.84);

    // 4. Accent Shape (Arrow / Circle / Underline / Sparkle)
    const tw = Math.min(w * 0.8, ctx.measureText(title).width);
    ctx.strokeStyle = theme === 'gradient-fire' ? '#FFFFFF' : accentColor;
    ctx.fillStyle = theme === 'gradient-fire' ? '#FFFFFF' : accentColor;
    ctx.lineWidth = Math.max(6, base * 0.01);
    ctx.lineCap = 'round';
    if (accentShape === 'underline') {
      ctx.beginPath();
      ctx.moveTo(w / 2 - tw * 0.48, h * 0.58);
      ctx.lineTo(w / 2 + tw * 0.48, h * 0.58);
      ctx.stroke();
    } else if (accentShape === 'circle') {
      ctx.beginPath();
      ctx.ellipse(w / 2, h * 0.48, tw * 0.58, hSize * 0.78, -0.04, 0, Math.PI * 2);
      ctx.stroke();
    } else if (accentShape === 'arrow') {
      const ax = w / 2 - tw * 0.52;
      const ay = h * 0.34;
      ctx.beginPath();
      ctx.moveTo(ax - base * 0.09, ay - base * 0.06);
      ctx.quadraticCurveTo(ax - base * 0.02, ay - base * 0.05, ax, ay + base * 0.03);
      ctx.lineTo(ax - base * 0.03, ay);
      ctx.moveTo(ax, ay + base * 0.03);
      ctx.lineTo(ax + base * 0.02, ay - base * 0.01);
      ctx.stroke();
    } else if (accentShape === 'sparkle') {
      ctx.font = `${Math.round(base * 0.08)}px sans-serif`;
      ctx.fillText('✦', w / 2 + tw * 0.55, h * 0.38);
      ctx.fillText('✦', w / 2 - tw * 0.55, h * 0.56);
    }

    // 5. Subtitle
    if (subtitle.trim()) {
      const sSize = Math.round(base * 0.046);
      ctx.font = `600 ${sSize}px "IBM Plex Sans Arabic", "Inter", sans-serif`;
      ctx.fillStyle = subColor;
      ctx.fillText(subtitle, w / 2, h * 0.7, w * 0.84);
    }

    // 6. Subtle Brand Watermark
    ctx.font = `700 ${Math.round(base * 0.024)}px "Inter", sans-serif`;
    ctx.fillStyle = theme === 'gradient-fire' ? 'rgba(255,255,255,0.7)' : 'rgba(100,116,139,0.6)';
    ctx.fillText('DESIGNITION AI', w / 2, h * 0.91);
  };

  useEffect(() => {
    const c = canvasRef.current;
    if (!c) return;
    const { w, h } = getPosterDims(ratio);
    // Preview at 50% scale for speed, export at full 100% HD/4K!
    drawPoster(c, Math.round(w * 0.5), Math.round(h * 0.5));
  }, [title, subtitle, badge, selectedFont, ratio, theme, accentShape, accentColor]);

  const handleExportPng = async () => {
    try {
      await document.fonts.load(`700 120px "${selectedFont.family}"`);
    } catch {
      // ignore
    }
    const off = document.createElement('canvas');
    const { w, h } = getPosterDims(ratio);
    drawPoster(off, w, h);
    off.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `designition-poster-${ratio.replace(':', 'x')}.png`;
      a.click();
      URL.revokeObjectURL(url);
    }, 'image/png');
  };

  useEffect(() => {
    if (autoExportOnMount) {
      const t = setTimeout(handleExportPng, 900);
      return () => clearTimeout(t);
    }
  }, [autoExportOnMount]);

  const handleCopyAiUrl = async () => {
    const url = `https://masarvx123-design.github.io/designition-ai/?poster=1&title=${encodeURIComponent(
      title
    )}&subtitle=${encodeURIComponent(subtitle)}&badge=${encodeURIComponent(badge)}&font=${encodeURIComponent(
      selectedFont.id
    )}&ratio=${encodeURIComponent(ratio)}&theme=${encodeURIComponent(theme)}&autoExport=1`;
    const ok = await copyToClipboard(url);
    if (ok) {
      setCopiedAiUrl(true);
      setTimeout(() => setCopiedAiUrl(false), 1800);
    }
  };

  return (
    <section className="space-y-4 rounded-3xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6 dark:border-slate-800 dark:bg-[#131622]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FF5500] text-white shadow-sm shadow-orange-500/25">
            <ImageIcon className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
              استوديو البوسترات والصور المصغّرة (Thumbnail & Poster Studio)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              صمّم غلاف يوتيوب (16:9) أو بوست إنستغرام (1:1) بدقة عالية ورابط AI تلقائي
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleCopyAiUrl}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:border-[#FF5500] hover:text-[#FF5500] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            {copiedAiUrl ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
            <span>{copiedAiUrl ? 'تم نسخ رابط AI' : 'نسخ رابط AI التلقائي'}</span>
          </button>

          <button
            type="button"
            onClick={handleExportPng}
            className="inline-flex items-center gap-2 rounded-xl bg-[#FF5500] px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-[#E04B00]"
          >
            <Download className="h-4 w-4" />
            <span>تنزيل PNG عالي الدقة</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="space-y-3 rounded-2xl border border-slate-200 bg-[#FAFAFA] p-4 lg:col-span-5 dark:border-slate-800 dark:bg-[#0B0D14]">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="العنوان الرئيسي..."
            className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm font-bold dark:border-slate-700 dark:bg-[#131622]"
          />
          <input
            type="text"
            value={subtitle}
            onChange={(e) => setSubtitle(e.target.value)}
            placeholder="الوصف الفرعي..."
            className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold dark:border-slate-700 dark:bg-[#131622]"
          />
          <div className="grid grid-cols-2 gap-2">
            <input
              type="text"
              value={badge}
              onChange={(e) => setBadge(e.target.value)}
              placeholder="الشارة العلوية..."
              className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-xs font-bold dark:border-slate-700 dark:bg-[#131622]"
            />
            <select
              value={fontId}
              onChange={(e) => setFontId(e.target.value)}
              className="h-10 rounded-xl border border-slate-200 bg-white px-2.5 text-xs font-semibold dark:border-slate-700 dark:bg-[#131622]"
            >
              {FONTS_CATALOG.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.nameAr} — {f.nameEn}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-3 gap-1.5">
            {(['16:9', '1:1', '9:16'] as PosterRatio[]).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRatio(r)}
                className={`rounded-xl py-2 text-xs font-bold ${
                  ratio === r ? 'bg-[#FF5500] text-white' : 'bg-white text-slate-600 dark:bg-slate-800 dark:text-slate-200'
                }`}
              >
                {r === '16:9' ? 'يوتيوب 16:9' : r === '1:1' ? 'بوست 1:1' : 'ستوري 9:16'}
              </button>
            ))}
          </div>

          <div className="space-y-1.5 pt-1">
            <span className="flex items-center gap-1 text-[11px] font-bold text-slate-500">
              <Sparkles className="h-3.5 w-3.5 text-[#FF5500]" />
              <span>نمط الخلفية والشكل الزخرفي</span>
            </span>
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  ['white-orange', 'أبيض وبرتقالي'],
                  ['dark-orange', 'داكن متوهج'],
                  ['dot-grid', 'شبكة نقطية'],
                  ['gradient-fire', 'تدرج ناري'],
                  ['editorial', 'ورق تحريري'],
                ] as [PosterTheme, string][]
              ).map(([th, lbl]) => (
                <button
                  key={th}
                  type="button"
                  onClick={() => setTheme(th)}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-bold ${
                    theme === th ? 'bg-[#FF5500] text-white' : 'bg-white text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              {(
                [
                  ['arrow', 'سهم توجيه ↗'],
                  ['circle', 'دائرة يدوية ⭕'],
                  ['underline', 'تسطير عريض ━'],
                  ['sparkle', 'نجوم ✦'],
                  ['none', 'بدون'],
                ] as [PosterAccentShape, string][]
              ).map(([sh, lbl]) => (
                <button
                  key={sh}
                  type="button"
                  onClick={() => setAccentShape(sh)}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-bold ${
                    accentShape === sh ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900' : 'bg-white text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  {lbl}
                </button>
              ))}
              <input
                type="color"
                value={accentColor}
                onChange={(e) => setAccentColor(e.target.value)}
                className="h-7 w-9 cursor-pointer rounded border border-slate-200 bg-white p-0.5"
              />
            </div>
          </div>
        </div>

        <div className="flex items-center justify-center rounded-2xl border border-slate-200 bg-slate-100 p-4 lg:col-span-7 dark:border-slate-800 dark:bg-black/40">
          <canvas ref={canvasRef} className="max-h-[420px] w-auto max-w-full rounded-xl shadow-lg" />
        </div>
      </div>
    </section>
  );
}
