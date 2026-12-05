import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Copy,
  Check,
  Download,
  Search,
  Shapes,
  Sparkles,
  Image as ImageIcon,
  Video,
  Play,
  Square,
  Palette,
  Film,
} from 'lucide-react';
import {
  VECTOR_STICKERS_CATALOG,
  STICKER_CATEGORIES,
  StickerCategory,
  VectorSticker,
} from '../../data/vectorStickersCatalog';

type StickerMode = 'static' | 'video';

export type VectorAnimId =
  | 'draw-on'
  | 'spring-pop'
  | 'slide-up'
  | 'spin-scale'
  | 'bounce-drop'
  | 'elastic-rubber'
  | 'wipe-ltr'
  | 'pulse-beat'
  | 'glitch-flicker'
  | 'swing-pendulum'
  | 'zoom-punch'
  | 'float-orbit';

interface VectorAnimationDef {
  id: VectorAnimId;
  nameAr: string;
  nameEn: string;
}

const VECTOR_ANIMATIONS: VectorAnimationDef[] = [
  { id: 'draw-on', nameAr: 'رسم تدريجي للخطوط', nameEn: 'Stroke Draw-On' },
  { id: 'spring-pop', nameAr: 'ظهور ارتدادي بالزنبرك', nameEn: 'Spring Pop' },
  { id: 'slide-up', nameAr: 'انزلاق صاعد ناعم', nameEn: 'Slide Up Reveal' },
  { id: 'spin-scale', nameAr: 'دوران وتكبير سينمائي', nameEn: 'Spin & Scale In' },
  { id: 'bounce-drop', nameAr: 'سقوط وارتداد فيزيائي', nameEn: 'Bounce Drop' },
  { id: 'elastic-rubber', nameAr: 'شد مطاطي مرن', nameEn: 'Elastic Rubber' },
  { id: 'wipe-ltr', nameAr: 'مسح وكشف أفقي', nameEn: 'Horizontal Wipe' },
  { id: 'pulse-beat', nameAr: 'نبض إيقاعي متكرر', nameEn: 'Heartbeat Pulse' },
  { id: 'glitch-flicker', nameAr: 'وميض رقمي سريع', nameEn: 'Glitch Flicker' },
  { id: 'swing-pendulum', nameAr: 'تأرجح بندولي', nameEn: 'Pendulum Swing' },
  { id: 'zoom-punch', nameAr: 'زووم صاعق سريع', nameEn: 'Punch Zoom' },
  { id: 'float-orbit', nameAr: 'طفو وحركة مدارية', nameEn: 'Floating Orbit' },
];

const PRESET_VECTOR_COLORS = [
  { label: 'برتقالي ديزاينيشن', hex: '#FF5500' },
  { label: 'أسود داكن', hex: '#111827' },
  { label: 'أبيض نقي', hex: '#FFFFFF' },
  { label: 'أزرق سماوي', hex: '#0284C7' },
  { label: 'أخضر زمردي', hex: '#059669' },
  { label: 'أحمر قاني', hex: '#DC2626' },
  { label: 'أصفر ذهبي', hex: '#F59E0B' },
];

const PRESET_BG_COLORS = [
  { label: 'أبيض نقي', hex: '#FFFFFF' },
  { label: 'رمادي استوديو', hex: '#F8FAFC' },
  { label: 'أسود سينمائي', hex: '#0F172A' },
  { label: 'برتقالي ناعم', hex: '#FFF7ED' },
  { label: 'أخضر كروما', hex: '#00B140' },
];

function clamp01(v: number) {
  return Math.max(0, Math.min(1, v));
}

function easeOutCubic(t: number) {
  return 1 - Math.pow(1 - clamp01(t), 3);
}

function easeOutBack(t: number) {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  const x = clamp01(t) - 1;
  return 1 + c3 * x * x * x + c1 * x * x;
}

function easeOutBounce(x: number): number {
  const t = clamp01(x);
  const n1 = 7.5625;
  const d1 = 2.75;
  if (t < 1 / d1) return n1 * t * t;
  if (t < 2 / d1) {
    const u = t - 1.5 / d1;
    return n1 * u * u + 0.75;
  }
  if (t < 2.5 / d1) {
    const u = t - 2.25 / d1;
    return n1 * u * u + 0.9375;
  }
  const u = t - 2.625 / d1;
  return n1 * u * u + 0.984375;
}

function easeOutElastic(x: number): number {
  const t = clamp01(x);
  if (t === 0 || t === 1) return t;
  const c4 = (2 * Math.PI) / 3;
  return Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * c4) + 1;
}

/**
 * Generates an SVG string with stroke-dashoffset draw-on progress (0..1)
 * so every shape in the vector literally draws onto the canvas.
 */
function buildDrawOnSvg(svgStr: string, color: string, progress: number): string {
  const colored = svgStr.replace(/currentColor/g, color);
  if (progress >= 0.99) return colored;
  const p = clamp01(progress);
  const dashTotal = 260;
  const offset = Math.round(dashTotal * (1 - p));
  return colored.replace(
    /<svg([^>]*)>/,
    `<svg$1><style>*{stroke-dasharray:${dashTotal} !important;stroke-dashoffset:${offset} !important;fill-opacity:${Math.max(
      0,
      (p - 0.55) / 0.45
    ).toFixed(2)} !important;}</style>`
  );
}

function renderTransformFrame(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  size: number,
  animId: VectorAnimId,
  tNorm: number,
  transparentBg: boolean,
  bgColor: string
) {
  ctx.clearRect(0, 0, size, size);
  if (!transparentBg) {
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, size, size);
  }

  const baseDrawSize = size * 0.62;
  const cx = size / 2;
  const cy = size / 2;
  const intro = clamp01(tNorm / 0.45);

  ctx.save();
  ctx.translate(cx, cy);

  let scaleX = 1;
  let scaleY = 1;
  let rot = 0;
  let tx = 0;
  let ty = 0;
  let alpha = 1;

  switch (animId) {
    case 'spring-pop': {
      const s = easeOutBack(intro);
      scaleX = s;
      scaleY = s;
      alpha = clamp01(intro * 3);
      break;
    }
    case 'slide-up': {
      const e = easeOutCubic(intro);
      ty = (1 - e) * size * 0.28;
      alpha = e;
      break;
    }
    case 'spin-scale': {
      const e = easeOutCubic(intro);
      const s = 0.2 + 0.8 * e;
      scaleX = s;
      scaleY = s;
      rot = (1 - e) * Math.PI * 2;
      alpha = clamp01(intro * 2);
      break;
    }
    case 'bounce-drop': {
      const b = easeOutBounce(clamp01(tNorm / 0.55));
      ty = -(1 - b) * size * 0.45;
      alpha = clamp01(tNorm * 10);
      break;
    }
    case 'elastic-rubber': {
      const el = easeOutElastic(clamp01(tNorm / 0.65));
      scaleX = 0.5 + 0.5 * el + (1 - el) * 0.35;
      scaleY = 0.5 + 0.5 * el - (1 - el) * 0.25;
      alpha = clamp01(tNorm * 8);
      break;
    }
    case 'wipe-ltr': {
      const e = easeOutCubic(clamp01(tNorm / 0.5));
      ctx.beginPath();
      ctx.rect(-baseDrawSize / 2, -baseDrawSize / 2, baseDrawSize * e, baseDrawSize);
      ctx.clip();
      break;
    }
    case 'pulse-beat': {
      const pulse = 1 + 0.14 * Math.pow(Math.sin(tNorm * Math.PI * 6), 2);
      scaleX = pulse;
      scaleY = pulse;
      break;
    }
    case 'glitch-flicker': {
      const inIntro = tNorm < 0.35;
      if (inIntro) {
        tx = Math.sin(tNorm * 90) * size * 0.03;
        ty = Math.cos(tNorm * 70) * size * 0.015;
        alpha = Math.sin(tNorm * 110) > -0.4 ? 1 : 0.35;
      }
      break;
    }
    case 'swing-pendulum': {
      rot = Math.sin(tNorm * Math.PI * 4) * 0.28 * (1 - tNorm * 0.4);
      break;
    }
    case 'zoom-punch': {
      const e = easeOutCubic(clamp01(tNorm / 0.3));
      const s = 2.4 - 1.4 * e;
      scaleX = s;
      scaleY = s;
      alpha = clamp01(tNorm / 0.18);
      break;
    }
    case 'float-orbit': {
      ty = Math.sin(tNorm * Math.PI * 2) * size * 0.045;
      tx = Math.cos(tNorm * Math.PI * 2) * size * 0.025;
      rot = Math.sin(tNorm * Math.PI * 2) * 0.06;
      break;
    }
    case 'draw-on':
    default:
      break;
  }

  ctx.globalAlpha = clamp01(alpha);
  ctx.rotate(rot);
  ctx.scale(scaleX, scaleY);
  ctx.drawImage(img, tx - baseDrawSize / 2, ty - baseDrawSize / 2, baseDrawSize, baseDrawSize);
  ctx.restore();
}

export const VectorStickersPanel: React.FC = () => {
  const [mode, setMode] = useState<StickerMode>('static');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<StickerCategory | 'all'>('all');
  const [activeColor, setActiveColor] = useState('#FF5500');
  const [transparentBg, setTransparentBg] = useState(true);
  const [bgColor, setBgColor] = useState('#FFFFFF');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Video Animation Studio state
  const [selectedSticker, setSelectedSticker] = useState<VectorSticker>(VECTOR_STICKERS_CATALOG[0]);
  const [animId, setAnimId] = useState<VectorAnimId>('draw-on');
  const [durationSec, setDurationSec] = useState<number>(3);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isExporting, setIsExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);
  const [previewProgress, setPreviewProgress] = useState(0);

  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const cachedImgRef = useRef<HTMLImageElement | null>(null);

  const filteredStickers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return VECTOR_STICKERS_CATALOG.filter((item) => {
      if (category !== 'all' && item.category !== category) return false;
      if (!q) return true;
      return (
        item.nameAr.includes(q) ||
        item.nameEn.toLowerCase().includes(q) ||
        item.id.toLowerCase().includes(q) ||
        item.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [search, category]);

  const getColoredSvg = (sticker: VectorSticker) => {
    return sticker.svg.replace(/currentColor/g, activeColor);
  };

  // Load current sticker into cached HTMLImageElement for transform animations
  useEffect(() => {
    if (mode !== 'video') return;
    const svgStr = getColoredSvg(selectedSticker);
    const blob = new Blob([svgStr], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      cachedImgRef.current = img;
    };
    img.src = url;
    return () => URL.revokeObjectURL(url);
  }, [selectedSticker, activeColor, mode]);

  // Live animation loop for Video Mode preview
  useEffect(() => {
    if (mode !== 'video' || !isPlaying) return;
    let rafId = 0;
    const start = performance.now();

    const tick = (now: number) => {
      const elapsed = ((now - start) / 1000) % durationSec;
      const tNorm = elapsed / durationSec;
      setPreviewProgress(tNorm);

      const canvas = previewCanvasRef.current;
      if (canvas && animId !== 'draw-on') {
        const ctx = canvas.getContext('2d');
        const img = cachedImgRef.current;
        if (ctx && img) {
          renderTransformFrame(ctx, img, canvas.width, animId, tNorm, transparentBg, bgColor);
        }
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [mode, isPlaying, durationSec, animId, transparentBg, bgColor]);

  const handleCopySvg = async (sticker: VectorSticker) => {
    try {
      await navigator.clipboard.writeText(getColoredSvg(sticker));
      setCopiedId(sticker.id);
      setTimeout(() => setCopiedId((prev) => (prev === sticker.id ? null : prev)), 1500);
    } catch {
      // Ignore clipboard error
    }
  };

  const handleDownloadSvg = (sticker: VectorSticker) => {
    const blob = new Blob([getColoredSvg(sticker)], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${sticker.id}.svg`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadPng = (sticker: VectorSticker) => {
    const svgStr = getColoredSvg(sticker);
    const blob = new Blob([svgStr], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 512;
      canvas.height = 512;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.clearRect(0, 0, 512, 512);
        if (!transparentBg) {
          ctx.fillStyle = bgColor;
          ctx.fillRect(0, 0, 512, 512);
        }
        ctx.drawImage(img, 0, 0, 512, 512);
        const pngUrl = canvas.toDataURL('image/png');
        const a = document.createElement('a');
        a.href = pngUrl;
        a.download = `${sticker.id}${transparentBg ? '-transparent' : ''}.png`;
        a.click();
      }
      URL.revokeObjectURL(url);
    };
    img.src = url;
  };

  const handleExportVideo = async () => {
    if (isExporting) return;
    setIsExporting(true);
    setExportProgress(0);

    try {
      const size = 720;
      const fps = 30;
      const totalFrames = Math.round(durationSec * fps);
      const canvas = document.createElement('canvas');
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas context unavailable');

      const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
        ? 'video/webm;codecs=vp9'
        : MediaRecorder.isTypeSupported('video/webm;codecs=vp8')
        ? 'video/webm;codecs=vp8'
        : 'video/webm';

      const stream = canvas.captureStream(fps);
      const recorder = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 4_000_000 });
      const chunks: BlobPart[] = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };

      const donePromise = new Promise<void>((resolve) => {
        recorder.onstop = () => resolve();
      });

      const loadImg = (svgStr: string) =>
        new Promise<HTMLImageElement>((resolve, reject) => {
          const blob = new Blob([svgStr], { type: 'image/svg+xml;charset=utf-8' });
          const url = URL.createObjectURL(blob);
          const img = new Image();
          img.onload = () => {
            URL.revokeObjectURL(url);
            resolve(img);
          };
          img.onerror = (err) => {
            URL.revokeObjectURL(url);
            reject(err);
          };
          img.src = url;
        });

      const baseImg = await loadImg(getColoredSvg(selectedSticker));
      recorder.start();

      const frameMs = 1000 / fps;
      for (let i = 0; i <= totalFrames; i++) {
        const tNorm = i / totalFrames;
        if (animId === 'draw-on') {
          const drawP = easeOutCubic(clamp01(tNorm / 0.65));
          const frameSvg = buildDrawOnSvg(selectedSticker.svg, activeColor, drawP);
          const frameImg = await loadImg(frameSvg);
          ctx.clearRect(0, 0, size, size);
          if (!transparentBg) {
            ctx.fillStyle = bgColor;
            ctx.fillRect(0, 0, size, size);
          }
          const drawSize = size * 0.62;
          ctx.drawImage(frameImg, (size - drawSize) / 2, (size - drawSize) / 2, drawSize, drawSize);
        } else {
          renderTransformFrame(ctx, baseImg, size, animId, tNorm, transparentBg, bgColor);
        }

        setExportProgress(Math.round((i / totalFrames) * 100));
        await new Promise((r) => setTimeout(r, frameMs));
      }

      recorder.stop();
      await donePromise;

      const blob = new Blob(chunks, { type: mimeType });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${selectedSticker.id}-${animId}${transparentBg ? '-alpha' : ''}.webm`;
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setIsExporting(false);
      setExportProgress(0);
    }
  };

  const liveDrawSvg = useMemo(() => {
    if (mode !== 'video' || animId !== 'draw-on') return '';
    const p = easeOutCubic(clamp01(previewProgress / 0.65));
    return buildDrawOnSvg(selectedSticker.svg, activeColor, p);
  }, [mode, animId, previewProgress, selectedSticker, activeColor]);

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <div className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-7 shadow-sm">
        {/* Top Header + Mode Switcher */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-slate-100">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-50 border border-orange-200 text-[#FF5500] text-xs font-bold mb-2">
              <Shapes className="w-3.5 h-3.5" />
              <span>200 ملحق فيكتور SVG بدون تكرار • وضع عادي + فيديو أنيميشن</span>
            </div>
            <h2 className="text-2xl font-black text-slate-900">
              مكتبة الـ 200 فيكتور والاستيكرات المتحركة
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              اختر لون الفيكتور ولون الخلفية (أو شفاف)، وحمّله كملف عادي أو صدّره كفيديو أنيميشن بـ 12 حركة مختلفة.
            </p>
          </div>

          {/* Static vs Video Animation Mode Switch */}
          <div className="flex items-center gap-1.5 bg-slate-100 p-1.5 rounded-2xl self-start lg:self-auto">
            <button
              type="button"
              onClick={() => setMode('static')}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
                mode === 'static'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Shapes className="w-4 h-4 text-[#FF5500]" />
              <span>وضع عادي (SVG / PNG)</span>
            </button>
            <button
              type="button"
              onClick={() => setMode('video')}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
                mode === 'video'
                  ? 'bg-[#FF5500] text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Video className="w-4 h-4" />
              <span>وضع فيديو أنيميشن (12 حركة)</span>
            </button>
          </div>
        </div>

        {/* Color & Background Controls Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 py-4 border-b border-slate-100">
          <div className="flex flex-wrap items-center gap-3">
            {/* Vector Color Picker */}
            <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5">
              <Palette className="w-3.5 h-3.5 text-[#FF5500]" />
              <span className="text-[11px] font-bold text-slate-600 ml-1">لون الفيكتور:</span>
              {PRESET_VECTOR_COLORS.map((c) => (
                <button
                  key={c.hex}
                  type="button"
                  title={c.label}
                  onClick={() => setActiveColor(c.hex)}
                  className={`w-5 h-5 rounded-full border transition-transform cursor-pointer ${
                    activeColor.toLowerCase() === c.hex.toLowerCase()
                      ? 'scale-125 ring-2 ring-[#FF5500] ring-offset-1'
                      : 'border-slate-300'
                  }`}
                  style={{ backgroundColor: c.hex }}
                />
              ))}
              <input
                type="color"
                value={activeColor}
                onChange={(e) => setActiveColor(e.target.value)}
                aria-label="اختيار لون الفيكتور"
                className="w-6 h-6 rounded cursor-pointer border-0 bg-transparent p-0"
              />
            </div>

            {/* Background Color / Transparent Picker */}
            <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5">
              <span className="text-[11px] font-bold text-slate-600 ml-1">الخلفية:</span>
              <button
                type="button"
                onClick={() => setTransparentBg(true)}
                className={`px-2 py-0.5 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                  transparentBg
                    ? 'bg-[#FF5500] text-white'
                    : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
                }`}
              >
                شفافة (Alpha)
              </button>
              {PRESET_BG_COLORS.map((bg) => (
                <button
                  key={bg.hex}
                  type="button"
                  title={bg.label}
                  onClick={() => {
                    setTransparentBg(false);
                    setBgColor(bg.hex);
                  }}
                  className={`w-5 h-5 rounded-full border transition-transform cursor-pointer ${
                    !transparentBg && bgColor.toLowerCase() === bg.hex.toLowerCase()
                      ? 'scale-125 ring-2 ring-[#FF5500] ring-offset-1'
                      : 'border-slate-300'
                  }`}
                  style={{ backgroundColor: bg.hex }}
                />
              ))}
              <input
                type="color"
                value={bgColor}
                onChange={(e) => {
                  setTransparentBg(false);
                  setBgColor(e.target.value);
                }}
                aria-label="لون الخلفية المخصص"
                className="w-6 h-6 rounded cursor-pointer border-0 bg-transparent p-0"
              />
            </div>
          </div>

          {/* Search Box */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="ابحث في 200 فيكتور..."
              className="pr-9 pl-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-[#FF5500] w-60"
            />
          </div>
        </div>

        {/* Video Animation Studio Bar (shown in Video Mode) */}
        {mode === 'video' && (
          <div className="my-5 rounded-2xl border-2 border-orange-200 bg-orange-50/40 p-4 sm:p-5">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
              {/* Live Animated Preview Box */}
              <div className="lg:col-span-4 flex flex-col items-center">
                <div
                  className="w-56 h-56 rounded-2xl border border-slate-200 shadow-inner flex items-center justify-center overflow-hidden relative"
                  style={
                    transparentBg
                      ? {
                          backgroundImage:
                            'linear-gradient(45deg, #e2e8f0 25%, transparent 25%), linear-gradient(-45deg, #e2e8f0 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #e2e8f0 75%), linear-gradient(-45deg, transparent 75%, #e2e8f0 75%)',
                          backgroundSize: '20px 20px',
                          backgroundPosition: '0 0, 0 10px, 10px -10px, -10px 0px',
                          backgroundColor: '#f8fafc',
                        }
                      : { backgroundColor: bgColor }
                  }
                >
                  {animId === 'draw-on' ? (
                    <div
                      className="w-36 h-36"
                      style={{ color: activeColor }}
                      dangerouslySetInnerHTML={{ __html: liveDrawSvg || getColoredSvg(selectedSticker) }}
                    />
                  ) : (
                    <canvas ref={previewCanvasRef} width={280} height={280} className="w-full h-full" />
                  )}
                  <span className="absolute bottom-2 left-2 px-2 py-0.5 rounded-md bg-slate-900/75 text-white text-[10px] font-bold">
                    {selectedSticker.nameAr}
                  </span>
                </div>
              </div>

              {/* 12 Animations Selector + Export */}
              <div className="lg:col-span-8 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Film className="w-4 h-4 text-[#FF5500]" />
                    <span className="text-sm font-black text-slate-900">
                      اختر حركة الأنيميشن (12 حركة مختلفة):
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    {[2, 3, 5].map((sec) => (
                      <button
                        key={sec}
                        type="button"
                        onClick={() => setDurationSec(sec)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                          durationSec === sec
                            ? 'bg-slate-900 text-white'
                            : 'bg-white border border-slate-200 text-slate-600'
                        }`}
                      >
                        {sec} ثواني
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => setIsPlaying((p) => !p)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-xs font-bold text-slate-700 cursor-pointer"
                    >
                      {isPlaying ? <Square className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                      <span>{isPlaying ? 'إيقاف' : 'تشغيل'}</span>
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
                  {VECTOR_ANIMATIONS.map((anim) => (
                    <button
                      key={anim.id}
                      type="button"
                      onClick={() => setAnimId(anim.id)}
                      className={`px-3 py-2 rounded-xl text-right border transition-all cursor-pointer ${
                        animId === anim.id
                          ? 'bg-[#FF5500] border-[#FF5500] text-white shadow-sm'
                          : 'bg-white border-slate-200 text-slate-700 hover:border-[#FF5500]'
                      }`}
                    >
                      <div className="text-[11px] font-extrabold truncate">{anim.nameAr}</div>
                      <div
                        className={`text-[9px] truncate ${
                          animId === anim.id ? 'text-orange-100' : 'text-slate-400'
                        }`}
                        dir="ltr"
                      >
                        {anim.nameEn}
                      </div>
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <span className="text-xs text-slate-600">
                    اضغط على أي فيكتور بالأسفل لمعاينة حركته فوراً ثم صدّره كفيديو WebM {transparentBg ? '(شفاف Alpha)' : '(بخلفية مخصصة)'}.
                  </span>
                  <button
                    type="button"
                    disabled={isExporting}
                    onClick={handleExportVideo}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#FF5500] hover:bg-[#E04B00] disabled:opacity-60 text-white text-xs font-black shadow-sm transition-all cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                    <span>
                      {isExporting
                        ? `جاري تصدير الفيديو (${exportProgress}%)...`
                        : `تحميل فيديو أنيميشن (${transparentBg ? 'Alpha شفاف' : 'WebM'})`}
                    </span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Category Pills */}
        <div className="flex flex-wrap gap-2 py-4">
          {STICKER_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategory(cat.id)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                category === cat.id
                  ? 'bg-[#FF5500] text-white shadow-sm'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {cat.labelAr}
            </button>
          ))}
        </div>

        {/* AI Endpoint Hint */}
        <div className="mb-4 px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#FF5500]" />
            <span>
              متاح للذكاء الاصطناعي عبر{' '}
              <code className="px-1.5 py-0.5 bg-white border border-slate-200 rounded text-[#FF5500] font-mono">
                /api/stickers.json
              </code>{' '}
              وأداة MCP{' '}
              <code className="px-1.5 py-0.5 bg-white border border-slate-200 rounded font-mono">
                search_stickers
              </code>
              .
            </span>
          </div>
          <span className="font-bold text-slate-900">النتائج: {filteredStickers.length} من 200 فيكتور</span>
        </div>

        {/* Stickers Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3.5">
          {filteredStickers.map((sticker) => {
            const isCopied = copiedId === sticker.id;
            const isSelected = mode === 'video' && selectedSticker.id === sticker.id;
            return (
              <div
                key={sticker.id}
                onClick={() => {
                  if (mode === 'video') setSelectedSticker(sticker);
                }}
                className={`group border rounded-2xl p-3 bg-white transition-all flex flex-col justify-between ${
                  mode === 'video' ? 'cursor-pointer' : ''
                } ${
                  isSelected
                    ? 'border-[#FF5500] ring-2 ring-[#FF5500]/30 shadow-md'
                    : 'border-slate-200 hover:border-[#FF5500] hover:shadow-md'
                }`}
              >
                <div
                  className="h-24 rounded-xl flex items-center justify-center p-3 mb-2.5 border border-slate-100"
                  style={
                    transparentBg
                      ? {
                          backgroundColor: activeColor === '#FFFFFF' ? '#0F172A' : '#F8FAFC',
                        }
                      : { backgroundColor: bgColor }
                  }
                >
                  <div
                    className="w-14 h-14 transition-transform group-hover:scale-110"
                    style={{ color: activeColor }}
                    dangerouslySetInnerHTML={{ __html: sticker.svg }}
                  />
                </div>

                <div>
                  <div className="text-xs font-bold text-slate-900 truncate" title={sticker.nameAr}>
                    {sticker.nameAr}
                  </div>
                  <div className="text-[10px] text-slate-400 truncate mb-2.5" dir="ltr">
                    {sticker.nameEn}
                  </div>

                  {mode === 'static' ? (
                    <div className="grid grid-cols-3 gap-1">
                      <button
                        type="button"
                        onClick={() => handleCopySvg(sticker)}
                        title="نسخ كود SVG"
                        className={`flex items-center justify-center gap-1 py-1.5 rounded-lg text-[10px] font-bold transition-colors cursor-pointer ${
                          isCopied
                            ? 'bg-emerald-500 text-white'
                            : 'bg-orange-50 text-[#FF5500] hover:bg-[#FF5500] hover:text-white'
                        }`}
                      >
                        {isCopied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                        <span>{isCopied ? 'تم' : 'SVG'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDownloadSvg(sticker)}
                        title="تنزيل ملف SVG"
                        className="flex items-center justify-center gap-1 py-1.5 rounded-lg text-[10px] font-bold bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors cursor-pointer"
                      >
                        <Download className="w-3 h-3" />
                        <span>ملف</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDownloadPng(sticker)}
                        title="تنزيل PNG"
                        className="flex items-center justify-center gap-1 py-1.5 rounded-lg text-[10px] font-bold bg-slate-900 text-white hover:bg-slate-700 transition-colors cursor-pointer"
                      >
                        <ImageIcon className="w-3 h-3" />
                        <span>PNG</span>
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedSticker(sticker);
                        setIsPlaying(true);
                      }}
                      className={`w-full flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-[#FF5500] text-white'
                          : 'bg-orange-50 text-[#FF5500] hover:bg-[#FF5500] hover:text-white'
                      }`}
                    >
                      <Play className="w-3 h-3" />
                      <span>{isSelected ? 'قيد المعاينة' : 'معاينة وتحريك'}</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
