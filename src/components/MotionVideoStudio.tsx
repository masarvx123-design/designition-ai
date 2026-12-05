import {
  Check,
  Copy,
  Download,
  Film,
  Palette,
  Pause,
  Play,
  RotateCcw,
  Search,
  Smile,
  Sparkles,
  Type,
} from 'lucide-react';
import { memo, useEffect, useMemo, useRef, useState } from 'react';
import { EMOJI_MOTIONS, QUICK_EMOJIS } from '../../data/emojiMotions';
import { FONTS_CATALOG, FontEntry } from '../../data/fonts';
import { MOTION_CATEGORIES, MOTION_EFFECTS, MotionCategory } from '../../data/motionEffects';
import { copyToClipboard, loadGoogleFont } from '../utils/fontLoader';
import {
  AspectRatio,
  BgMode,
  ColorMode,
  getCanvasDimensions,
  MotionRenderParams,
  renderMotionFrame,
} from '../utils/motionRenderer';

interface MotionVideoStudioProps {
  initialWord?: string;
  initialEffect?: string;
  initialFontId?: string;
  autoExportOnMount?: boolean;
}

const GRADIENT_PRESETS: { name: string; colors: [string, string, string] }[] = [
  { name: 'برتقالي ديزاينيشن', colors: ['#FF5500', '#FF8800', '#FFB800'] },
  { name: 'حبر ملكي', colors: ['#111827', '#374151', '#FF5500'] },
  { name: 'غروب ناري', colors: ['#DC2626', '#FF5500', '#FACC15'] },
  { name: 'سيان مستقبلي', colors: ['#0284C7', '#06B6D4', '#22D3EE'] },
  { name: 'زمردي حديث', colors: ['#059669', '#10B981', '#84CC16'] },
  { name: 'ذهبي فاخر', colors: ['#B45309', '#F59E0B', '#FDE047'] },
];

interface EffectMiniPreviewProps {
  effectId: string;
  baseParams: MotionRenderParams;
  isActive: boolean;
}

const EffectMiniPreview = memo(function EffectMiniPreview({ effectId, baseParams, isActive }: EffectMiniPreviewProps) {
  const miniRef = useRef<HTMLCanvasElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const el = miniRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        setIsVisible(entries.some((e) => e.isIntersecting));
      },
      { rootMargin: '40px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!isVisible) return;
    const canvas = miniRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = 160;
    canvas.height = 96;

    let rafId = 0;
    let lastDraw = 0;
    const start = performance.now();

    const loop = (now: number) => {
      if (now - lastDraw >= 82) {
        // ~12fps + disableBlur for zero-lag browsing across 115 cards
        lastDraw = now;
        const t = ((now - start) / 1000) % 2.2;
        renderMotionFrame(ctx, 160, 96, t, {
          ...baseParams,
          effectId,
          duration: 2.2,
          disableBlur: true,
        });
      }
      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [isVisible, effectId, baseParams]);

  return (
    <canvas
      ref={miniRef}
      className={`h-20 w-full rounded-lg border object-cover ${
        isActive ? 'border-[#FF5500]/50' : 'border-slate-200/80 dark:border-slate-700/80'
      }`}
    />
  );
});

export function MotionVideoStudio({
  initialWord = 'مسار',
  initialEffect = 'match-cut-classic',
  initialFontId = 'rakkas',
  autoExportOnMount = false,
}: MotionVideoStudioProps) {
  const [word, setWord] = useState(initialWord);
  const [effectId, setEffectId] = useState(initialEffect);
  const [effectCategory, setEffectCategory] = useState<MotionCategory | 'all'>('all');
  const [effectSearch, setEffectSearch] = useState('');

  const [selectedFontId, setSelectedFontId] = useState(initialFontId);
  const [fontWeight, setFontWeight] = useState(700);
  const [fontSizeScale, setFontSizeScale] = useState(1);

  const [aspectRatio, setAspectRatio] = useState<AspectRatio>('9:16');
  const [duration, setDuration] = useState(5); // Default 5 seconds as requested!

  // Color & Gradient blending
  const [colorMode, setColorMode] = useState<ColorMode>('solid');
  const [textColor, setTextColor] = useState('#111827');
  const [gradientColors, setGradientColors] = useState<[string, string, string]>([
    '#FF5500',
    '#FF8800',
    '#FACC15',
  ]);
  const [gradientAngle, setGradientAngle] = useState(45);
  const [highlightColor, setHighlightColor] = useState('#FACC15');
  const [bgMode, setBgMode] = useState<BgMode>('auto');
  const [customBgColor, setCustomBgColor] = useState('#FFFFFF');
  const [transparentBg, setTransparentBg] = useState(false);

  // Multi-Scene Reel Builder (add multiple scenes & export as one continuous video)
  interface StudioScene {
    id: string;
    word: string;
    effectId: string;
    fontId: string;
    duration: number;
    textColor: string;
    highlightColor: string;
  }
  const [scenes, setScenes] = useState<StudioScene[]>([
    {
      id: 'scene-1',
      word: initialWord,
      effectId: initialEffect,
      fontId: initialFontId,
      duration: 5,
      textColor: '#111827',
      highlightColor: '#FACC15',
    },
  ]);
  const [activeSceneIdx, setActiveSceneIdx] = useState(0);

  // Letter-level Emoji Animation (54+ styles)
  const [emojiEnabled, setEmojiEnabled] = useState(false);
  const [emojiCharIdx, setEmojiCharIdx] = useState(0);
  const [selectedEmoji, setSelectedEmoji] = useState('🔥');
  const [emojiMotionId, setEmojiMotionId] = useState(EMOJI_MOTIONS[0].id);

  // Playback & Export state (decoupled from 60fps React re-renders for zero lag!)
  const [isPlaying, setIsPlaying] = useState(true);
  const [isExporting, setIsExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);
  const [copiedAiCmd, setCopiedAiCmd] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const currentTimeRef = useRef<number>(0);
  const sliderRef = useRef<HTMLInputElement>(null);
  const timeLabelRef = useRef<HTMLSpanElement>(null);
  const startTimestampRef = useRef<number>(performance.now());

  const selectedFont: FontEntry = useMemo(
    () => FONTS_CATALOG.find((f) => f.id === selectedFontId) || FONTS_CATALOG[0],
    [selectedFontId]
  );

  // Ensure Google Font is loaded for canvas rendering
  useEffect(() => {
    loadGoogleFont(selectedFont);
    if (!selectedFont.weights.includes(fontWeight)) {
      setFontWeight(selectedFont.weights[selectedFont.weights.length - 1] || 400);
    }
  }, [selectedFont, fontWeight]);

  // Sync incoming props when user clicks quick preset
  useEffect(() => {
    if (initialWord) setWord(initialWord);
  }, [initialWord]);

  useEffect(() => {
    if (initialEffect) setEffectId(initialEffect);
  }, [initialEffect]);

  useEffect(() => {
    if (initialFontId) setSelectedFontId(initialFontId);
  }, [initialFontId]);

  const filteredEffects = useMemo(() => {
    const q = effectSearch.trim().toLowerCase();
    return MOTION_EFFECTS.filter((eff) => {
      if (effectCategory !== 'all' && eff.category !== effectCategory) return false;
      if (!q) return true;
      return (
        eff.nameAr.toLowerCase().includes(q) ||
        eff.nameEn.toLowerCase().includes(q) ||
        eff.descriptionAr.toLowerCase().includes(q) ||
        eff.id.includes(q)
      );
    });
  }, [effectCategory, effectSearch]);

  // Keep active scene synced when editing word/effect/font/duration/colors
  useEffect(() => {
    setScenes((prev) =>
      prev.map((sc, idx) =>
        idx === activeSceneIdx
          ? { ...sc, word, effectId, fontId: selectedFontId, duration, textColor, highlightColor }
          : sc
      )
    );
  }, [word, effectId, selectedFontId, duration, textColor, highlightColor, activeSceneIdx]);

  const totalDuration = useMemo(
    () => (scenes.length > 1 ? scenes.reduce((acc, s) => acc + s.duration, 0) : duration),
    [scenes, duration]
  );

  const selectScene = (idx: number) => {
    const sc = scenes[idx];
    if (!sc) return;
    setActiveSceneIdx(idx);
    setWord(sc.word);
    setEffectId(sc.effectId);
    setSelectedFontId(sc.fontId);
    setDuration(sc.duration);
    setTextColor(sc.textColor);
    setHighlightColor(sc.highlightColor);
  };

  const addScene = () => {
    if (scenes.length >= 6) return;
    const newScene: StudioScene = {
      id: `scene-${Date.now()}`,
      word: scenes.length === 1 ? 'جرّب الآن' : `مشهد ${scenes.length + 1}`,
      effectId: 'typed-bar-dark-clean',
      fontId: selectedFontId,
      duration: 2.5,
      textColor,
      highlightColor,
    };
    const next = [...scenes, newScene];
    setScenes(next);
    setActiveSceneIdx(next.length - 1);
    setWord(newScene.word);
    setEffectId(newScene.effectId);
    setDuration(newScene.duration);
  };

  const removeScene = (idx: number) => {
    if (scenes.length <= 1) return;
    const next = scenes.filter((_, i) => i !== idx);
    const nextIdx = Math.min(activeSceneIdx, next.length - 1);
    setScenes(next);
    setActiveSceneIdx(nextIdx);
    const sc = next[nextIdx];
    setWord(sc.word);
    setEffectId(sc.effectId);
    setSelectedFontId(sc.fontId);
    setDuration(sc.duration);
    setTextColor(sc.textColor);
    setHighlightColor(sc.highlightColor);
  };

  const renderParams: MotionRenderParams = useMemo(
    () => ({
      text: word,
      fontFamily: selectedFont.family,
      fontWeight,
      effectId,
      duration,
      aspectRatio,
      colorMode,
      textColor,
      gradientColors,
      gradientAngle,
      highlightColor,
      bgMode,
      customBgColor,
      fontSizeScale,
      transparentBg,
      emojiAttachment: emojiEnabled
        ? { charIndex: emojiCharIdx, emoji: selectedEmoji, motionId: emojiMotionId }
        : null,
    }),
    [
      word,
      selectedFont.family,
      fontWeight,
      effectId,
      duration,
      aspectRatio,
      colorMode,
      textColor,
      gradientColors,
      gradientAngle,
      highlightColor,
      bgMode,
      customBgColor,
      fontSizeScale,
      transparentBg,
      emojiEnabled,
      emojiCharIdx,
      selectedEmoji,
      emojiMotionId,
    ]
  );

  // Render helper that resolves which scene is active at global time `globalT`
  const renderAtGlobalTime = (ctx: CanvasRenderingContext2D, w: number, h: number, globalT: number) => {
    if (scenes.length <= 1) {
      renderMotionFrame(ctx, w, h, globalT, renderParams);
      return;
    }
    let acc = 0;
    for (let i = 0; i < scenes.length; i++) {
      const sc = scenes[i];
      if (globalT <= acc + sc.duration || i === scenes.length - 1) {
        const localT = Math.max(0, globalT - acc);
        const fontEntry = FONTS_CATALOG.find((f) => f.id === sc.fontId) || selectedFont;
        renderMotionFrame(ctx, w, h, localT, {
          ...renderParams,
          text: sc.word,
          effectId: sc.effectId,
          fontFamily: fontEntry.family,
          duration: sc.duration,
          textColor: sc.textColor,
          highlightColor: sc.highlightColor,
        });
        return;
      }
      acc += sc.duration;
    }
  };

  // Zero-lag 60fps Preview Loop (updates canvas + slider DOM directly without React re-renders)
  useEffect(() => {
    let rafId = 0;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dims = getCanvasDimensions(aspectRatio, true);
    canvas.width = dims.width;
    canvas.height = dims.height;

    const syncTimelineDom = (t: number) => {
      if (sliderRef.current) sliderRef.current.value = String(t);
      if (timeLabelRef.current) timeLabelRef.current.textContent = `${t.toFixed(1)}s/${totalDuration.toFixed(1)}s`;
    };

    const tick = (now: number) => {
      let t = currentTimeRef.current;
      if (isPlaying && !isExporting) {
        const elapsed = Math.max(0, (now - startTimestampRef.current) / 1000);
        t = elapsed % totalDuration;
        currentTimeRef.current = t;
        syncTimelineDom(t);
      }
      renderAtGlobalTime(ctx, dims.width, dims.height, t);
      if (isPlaying && !isExporting) {
        rafId = requestAnimationFrame(tick);
      }
    };

    if (isPlaying && !isExporting) {
      startTimestampRef.current = performance.now() - currentTimeRef.current * 1000;
      rafId = requestAnimationFrame(tick);
    } else {
      syncTimelineDom(currentTimeRef.current);
      renderAtGlobalTime(ctx, dims.width, dims.height, currentTimeRef.current);
    }

    return () => cancelAnimationFrame(rafId);
  }, [isPlaying, isExporting, aspectRatio, totalDuration, renderParams, scenes]);

  const handleReplay = () => {
    currentTimeRef.current = 0;
    startTimestampRef.current = performance.now();
    setIsPlaying(true);
  };

  // Export 5-second (or chosen duration) HD Video via Canvas MediaRecorder
  const handleExportVideo = async () => {
    if (isExporting) return;
    setIsExporting(true);
    setExportProgress(0);

    try {
      await document.fonts.load(`${fontWeight} 120px "${selectedFont.family}"`);
    } catch {
      // ignore font preload error
    }

    const exportCanvas = document.createElement('canvas');
    const dims = getCanvasDimensions(aspectRatio, false);
    exportCanvas.width = dims.width;
    exportCanvas.height = dims.height;
    const ctx = exportCanvas.getContext('2d');
    if (!ctx) {
      setIsExporting(false);
      return;
    }

    const mimeCandidates = transparentBg
      ? ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm']
      : [
          'video/mp4;codecs=avc1.42E01E',
          'video/mp4',
          'video/webm;codecs=vp9',
          'video/webm;codecs=vp8',
          'video/webm',
        ];
    const mimeType = mimeCandidates.find((m) => MediaRecorder.isTypeSupported(m)) || 'video/webm';
    const ext = mimeType.includes('mp4') ? 'mp4' : 'webm';

    const stream = exportCanvas.captureStream(60);
    const recorder = new MediaRecorder(stream, {
      mimeType,
      videoBitsPerSecond: 8_000_000,
    });

    const chunks: BlobPart[] = [];
    recorder.ondataavailable = (e) => {
      if (e.data.size > 0) chunks.push(e.data);
    };

    recorder.onstop = () => {
      const blob = new Blob(chunks, { type: mimeType });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `designition-ai-${transparentBg ? 'alpha-' : ''}${totalDuration}s.${ext}`;
      a.click();
      URL.revokeObjectURL(url);
      setIsExporting(false);
      setExportProgress(100);
    };

    recorder.start(100);
    const totalMs = totalDuration * 1000;
    const start = performance.now();

    const step = (now: number) => {
      const elapsedMs = now - start;
      const t = Math.min(totalDuration, elapsedMs / 1000);
      renderAtGlobalTime(ctx, dims.width, dims.height, t);
      setExportProgress(Math.min(99, Math.round((elapsedMs / totalMs) * 100)));

      if (elapsedMs < totalMs) {
        requestAnimationFrame(step);
      } else {
        setTimeout(() => recorder.stop(), 80);
      }
    };

    requestAnimationFrame(step);
  };

  useEffect(() => {
    if (autoExportOnMount) {
      const t = setTimeout(() => {
        handleExportVideo();
      }, 900);
      return () => clearTimeout(t);
    }
  }, [autoExportOnMount]);

  const activeEffect = MOTION_EFFECTS.find((e) => e.id === effectId) || MOTION_EFFECTS[0];

  const handleCopyAiCommand = async () => {
    const cmd = `node packages/mcp-server/dist/cli.js motion --word "${word}" --effect "${effectId}" --font "${selectedFont.id}" --duration ${duration} --color "${colorMode === 'solid' ? textColor : gradientColors.join(',')}"`;
    const ok = await copyToClipboard(cmd);
    if (ok) {
      setCopiedAiCmd(true);
      setTimeout(() => setCopiedAiCmd(false), 1800);
    }
  };

  return (
    <section className="space-y-4 rounded-3xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6 dark:border-slate-800 dark:bg-[#131622]">
      {/* Studio Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FF5500] text-white shadow-sm shadow-orange-500/25">
            <Film className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
              استوديو ديزاينيشن للحركة والفيديو ({MOTION_EFFECTS.length} تأثير)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              أنشئ فيديو {duration} ثوانٍ جاهز للريلز والشورتس (عربي / إنجليزي) بضغطة زر
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleCopyAiCommand}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-orange-300 hover:text-[#FF5500] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            {copiedAiCmd ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
            <span>{copiedAiCmd ? 'تم نسخ أمر AI' : 'نسخ أمر AI التلقائي'}</span>
          </button>

          <button
            type="button"
            onClick={handleExportVideo}
            disabled={isExporting}
            className="inline-flex items-center gap-2 rounded-xl bg-[#FF5500] px-4 py-2 text-xs font-bold text-white shadow-sm shadow-orange-500/25 transition hover:bg-[#E04B00] active:scale-95 disabled:opacity-60"
          >
            <Download className="h-4 w-4" />
            <span>
              {isExporting ? `جاري التصدير ${exportProgress}%...` : `تصدير فيديو (${duration} ثوانٍ)`}
            </span>
          </button>
        </div>
      </div>

      {/* Main Studio Grid */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left/Right Controls (7 cols) */}
        <div className="space-y-4 lg:col-span-7">
          {/* Multi-Scene Reel Timeline Bar */}
          <div className="space-y-2 rounded-2xl border border-orange-200/80 bg-orange-50/40 p-3 dark:border-orange-900/40 dark:bg-orange-950/20">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-extrabold text-[#FF5500]">
                🎬 المشاهد المتتالية (Multi-Scene Reel • {totalDuration.toFixed(1)}ث)
              </span>
              <button
                type="button"
                onClick={addScene}
                disabled={scenes.length >= 6}
                className="rounded-lg bg-[#FF5500] px-2.5 py-1 text-[11px] font-bold text-white hover:bg-[#E04B00] disabled:opacity-50"
              >
                + إضافة مشهد ({scenes.length}/6)
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {scenes.map((sc, idx) => (
                <div
                  key={sc.id}
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1 text-[11px] font-bold transition ${
                    idx === activeSceneIdx
                      ? 'border-[#FF5500] bg-[#FF5500] text-white shadow-2xs'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-orange-300 dark:border-slate-700 dark:bg-[#131622] dark:text-slate-200'
                  }`}
                >
                  <button type="button" onClick={() => selectScene(idx)}>
                    {idx + 1}. {sc.word.slice(0, 12)} ({sc.duration}ث)
                  </button>
                  {scenes.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeScene(idx)}
                      className="opacity-75 hover:opacity-100"
                      title="حذف المشهد"
                    >
                      ×
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* 1. Text & Font */}
          <div className="space-y-3 rounded-2xl border border-slate-200 bg-[#FAFAFA] p-4 dark:border-slate-800 dark:bg-[#0B0D14]">
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800 dark:text-slate-200">
              <Type className="h-4 w-4 text-[#FF5500]" />
              <span>الكلمة والخط (عربي أو إنجليزي)</span>
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <input
                type="text"
                value={word}
                onChange={(e) => setWord(e.target.value)}
                placeholder="اكتب الكلمة هنا (مثل: مسار أو AURA)"
                className="h-11 rounded-xl border border-slate-200 bg-white px-3 text-sm font-bold text-slate-900 focus:border-[#FF5500] focus:outline-none dark:border-slate-700 dark:bg-[#131622] dark:text-white"
              />

              <select
                value={selectedFontId}
                onChange={(e) => setSelectedFontId(e.target.value)}
                className="h-11 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-800 focus:border-[#FF5500] focus:outline-none dark:border-slate-700 dark:bg-[#131622] dark:text-slate-100"
              >
                {FONTS_CATALOG.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.nameAr} — {f.nameEn} ({f.isArabic ? 'عربي' : 'EN'})
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="text-[11px] text-slate-400">تجربة سريعة:</span>
              {['مسار', 'ديزاينيشن', 'AURA', 'Match Cut', 'إبداع'].map((sample) => (
                <button
                  key={sample}
                  type="button"
                  onClick={() => setWord(sample)}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                    word === sample
                      ? 'bg-[#FF5500] text-white'
                      : 'bg-white text-slate-600 hover:bg-orange-50 hover:text-[#FF5500] dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  {sample}
                </button>
              ))}
            </div>

            {/* Aspect Ratio & Duration & Size */}
            <div className="grid grid-cols-3 gap-2 pt-1">
              <div>
                <label className="mb-1 block text-[11px] font-medium text-slate-500">المقاس</label>
                <div className="flex rounded-xl border border-slate-200 bg-white p-0.5 dark:border-slate-700 dark:bg-[#131622]">
                  {(['9:16', '1:1', '16:9'] as AspectRatio[]).map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setAspectRatio(r)}
                      className={`flex-1 rounded-lg py-1 text-[11px] font-bold transition ${
                        aspectRatio === r ? 'bg-[#FF5500] text-white' : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {r}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-medium text-slate-500">المدة</label>
                <div className="flex rounded-xl border border-slate-200 bg-white p-0.5 dark:border-slate-700 dark:bg-[#131622]">
                  {[3, 5, 8, 10].map((sec) => (
                    <button
                      key={sec}
                      type="button"
                      onClick={() => setDuration(sec)}
                      className={`flex-1 rounded-lg py-1 text-[11px] font-bold transition ${
                        duration === sec ? 'bg-[#FF5500] text-white' : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {sec}ث
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-medium text-slate-500">
                  حجم الخط ({Math.round(fontSizeScale * 100)}%)
                </label>
                <input
                  type="range"
                  min={0.6}
                  max={1.5}
                  step={0.05}
                  value={fontSizeScale}
                  onChange={(e) => setFontSizeScale(Number(e.target.value))}
                  className="mt-2 h-1.5 w-full cursor-pointer accent-[#FF5500]"
                />
              </div>
            </div>

            {/* Letter-Level Emoji Animation (+54 ways) */}
            <div className="border-t border-slate-200/70 pt-2.5 dark:border-slate-800">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setEmojiEnabled((v) => !v)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                    emojiEnabled
                      ? 'bg-[#FF5500] text-white shadow-xs'
                      : 'border border-slate-200 bg-white text-slate-700 hover:border-orange-300 hover:text-[#FF5500] dark:border-slate-700 dark:bg-[#131622] dark:text-slate-200'
                  }`}
                >
                  <Smile className="h-3.5 w-3.5" />
                  <span>{emojiEnabled ? 'إلغاء إيموجي الحرف' : '✨ إضافة إيموجي على أي حرف (+50 حركة)'}</span>
                </button>
                {emojiEnabled && (
                  <span className="text-[11px] font-medium text-[#FF5500]">
                    اضغط على الحرف الذي تريد تزيينه أو استبداله
                  </span>
                )}
              </div>

              {emojiEnabled && (
                <div className="mt-2.5 space-y-2.5 rounded-xl border border-orange-200/80 bg-white p-3 dark:border-orange-900/40 dark:bg-[#131622]">
                  {/* Clickable Characters of the Word */}
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[11px] font-bold text-slate-500">اختر الحرف:</span>
                    {Array.from(word.trim() || 'مسار').map((ch, idx) => (
                      <button
                        key={`${ch}-${idx}`}
                        type="button"
                        onClick={() => setEmojiCharIdx(idx)}
                        className={`flex h-8 min-w-8 items-center justify-center rounded-lg border px-2 text-sm font-extrabold transition ${
                          emojiCharIdx === idx
                            ? 'border-[#FF5500] bg-[#FF5500] text-white shadow-xs'
                            : 'border-slate-200 bg-slate-50 text-slate-800 hover:border-orange-300 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                        }`}
                      >
                        {ch === ' ' ? '␣' : ch}
                      </button>
                    ))}
                  </div>

                  {/* Emoji Picker */}
                  <div className="flex flex-wrap items-center gap-1">
                    <input
                      type="text"
                      value={selectedEmoji}
                      onChange={(e) => setSelectedEmoji(e.target.value)}
                      className="h-7 w-10 rounded-lg border border-slate-200 bg-slate-50 text-center text-sm dark:border-slate-700 dark:bg-slate-800"
                      title="اكتب أي إيموجي"
                    />
                    {QUICK_EMOJIS.slice(0, 16).map((em) => (
                      <button
                        key={em}
                        type="button"
                        onClick={() => setSelectedEmoji(em)}
                        className={`flex h-7 w-7 items-center justify-center rounded-lg text-sm transition ${
                          selectedEmoji === em
                            ? 'bg-orange-100 ring-2 ring-[#FF5500] dark:bg-orange-950/60'
                            : 'hover:bg-slate-100 dark:hover:bg-slate-800'
                        }`}
                      >
                        {em}
                      </button>
                    ))}
                  </div>

                  {/* 54 Emoji Motion Modes */}
                  <div className="flex items-center gap-2">
                    <span className="shrink-0 text-[11px] font-bold text-slate-500">
                      حركة الإيموجي ({EMOJI_MOTIONS.length}):
                    </span>
                    <select
                      value={emojiMotionId}
                      onChange={(e) => setEmojiMotionId(e.target.value)}
                      className="h-8 flex-1 rounded-lg border border-slate-200 bg-slate-50 px-2 text-xs font-semibold text-slate-800 focus:border-[#FF5500] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                    >
                      {EMOJI_MOTIONS.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.nameAr} — {m.nameEn}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* 2. Color & Gradient Blending */}
          <div className="space-y-3 rounded-2xl border border-slate-200 bg-[#FAFAFA] p-4 dark:border-slate-800 dark:bg-[#0B0D14]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800 dark:text-slate-200">
                <Palette className="h-4 w-4 text-[#FF5500]" />
                <span>لون الخط ودمج الألوان (Gradients)</span>
              </div>
              <div className="flex rounded-xl border border-slate-200 bg-white p-0.5 text-[11px] dark:border-slate-700 dark:bg-[#131622]">
                {(
                  [
                    ['solid', 'لون موحد'],
                    ['gradient', 'دمج متدرج'],
                    ['animated-gradient', 'تدرج متحرك'],
                  ] as [ColorMode, string][]
                ).map(([m, label]) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setColorMode(m)}
                    className={`rounded-lg px-2.5 py-1 font-bold transition ${
                      colorMode === m ? 'bg-[#FF5500] text-white' : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {colorMode === 'solid' ? (
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="color"
                  value={textColor}
                  onChange={(e) => setTextColor(e.target.value)}
                  className="h-8 w-10 cursor-pointer rounded-lg border border-slate-200 bg-white p-0.5"
                />
                {['#111827', '#FFFFFF', '#FF5500', '#FACC15', '#0284C7', '#059669', '#DC2626'].map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setTextColor(c)}
                    className={`h-7 w-7 rounded-full border-2 transition ${
                      textColor === c ? 'scale-110 border-[#FF5500]' : 'border-slate-300'
                    }`}
                    style={{ backgroundColor: c }}
                    title={c}
                  />
                ))}
              </div>
            ) : (
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  {[0, 1, 2].map((idx) => (
                    <label key={idx} className="flex items-center gap-1 text-[11px] text-slate-500">
                      <span>لون {idx + 1}</span>
                      <input
                        type="color"
                        value={gradientColors[idx]}
                        onChange={(e) => {
                          const next = [...gradientColors] as [string, string, string];
                          next[idx] = e.target.value;
                          setGradientColors(next);
                        }}
                        className="h-7 w-9 cursor-pointer rounded border border-slate-200 bg-white p-0.5"
                      />
                    </label>
                  ))}
                  <label className="flex items-center gap-1.5 text-[11px] text-slate-500">
                    <span>الزاوية {gradientAngle}°</span>
                    <input
                      type="range"
                      min={0}
                      max={360}
                      value={gradientAngle}
                      onChange={(e) => setGradientAngle(Number(e.target.value))}
                      className="h-1.5 w-20 accent-[#FF5500]"
                    />
                  </label>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {GRADIENT_PRESETS.map((preset) => (
                    <button
                      key={preset.name}
                      type="button"
                      onClick={() => setGradientColors(preset.colors)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:border-[#FF5500] dark:border-slate-700 dark:bg-[#131622] dark:text-slate-200"
                    >
                      <span
                        className="h-3 w-3 rounded-full"
                        style={{
                          background: `linear-gradient(135deg, ${preset.colors[0]}, ${preset.colors[2]})`,
                        }}
                      />
                      <span>{preset.name}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Highlight & Background */}
            <div className="flex flex-wrap items-center gap-3 border-t border-slate-200/70 pt-2.5 text-[11px] dark:border-slate-800">
              <label className="flex items-center gap-1.5 font-semibold text-slate-600 dark:text-slate-300">
                <span>لون التظليل/الماركر:</span>
                <input
                  type="color"
                  value={highlightColor}
                  onChange={(e) => setHighlightColor(e.target.value)}
                  className="h-6 w-8 cursor-pointer rounded border border-slate-200 bg-white p-0.5"
                />
              </label>

              <label className="flex items-center gap-1.5 font-semibold text-slate-600 dark:text-slate-300">
                <span>الخلفية:</span>
                <select
                  value={bgMode}
                  onChange={(e) => setBgMode(e.target.value as BgMode)}
                  className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] dark:border-slate-700 dark:bg-[#131622]"
                >
                  <option value="auto">تلقائي حسب الحركة</option>
                  <option value="white">أبيض نقي</option>
                  <option value="paper">ورق صحفي (Match Cut)</option>
                  <option value="dark-grid">شبكة داكنة</option>
                  <option value="orange-studio">استوديو برتقالي</option>
                  <option value="custom">لون مخصص</option>
                </select>
              </label>

              {bgMode === 'custom' && (
                <input
                  type="color"
                  value={customBgColor}
                  onChange={(e) => setCustomBgColor(e.target.value)}
                  className="h-6 w-8 cursor-pointer rounded border border-slate-200 bg-white p-0.5"
                />
              )}

              <button
                type="button"
                onClick={() => setTransparentBg((v) => !v)}
                className={`rounded-lg px-2.5 py-1 font-bold transition ${
                  transparentBg
                    ? 'bg-[#FF5500] text-white'
                    : 'border border-slate-200 bg-white text-slate-700 hover:border-[#FF5500] dark:border-slate-700 dark:bg-[#131622] dark:text-slate-200'
                }`}
                title="تصدير فيديو بخلفية شفافة (Alpha WebM) لـ CapCut و Premiere"
              >
                {transparentBg ? '✓ خلفية شفافة (Alpha WebM)' : 'خلفية شفافة (Alpha)'}
              </button>
            </div>
          </div>

          {/* 3. 110+ Effects Selector */}
          <div className="space-y-2.5 rounded-2xl border border-slate-200 bg-[#FAFAFA] p-4 dark:border-slate-800 dark:bg-[#0B0D14]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800 dark:text-slate-200">
                <Sparkles className="h-4 w-4 text-[#FF5500]" />
                <span>اختر نمط الكتابة والحركة ({MOTION_EFFECTS.length} تأثير)</span>
              </div>
              <div className="relative w-full sm:w-52">
                <Search className="pointer-events-none absolute right-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
                <input
                  type="text"
                  value={effectSearch}
                  onChange={(e) => setEffectSearch(e.target.value)}
                  placeholder="ابحث عن حركة..."
                  className="h-8 w-full rounded-lg border border-slate-200 bg-white pr-8 pl-2 text-xs focus:border-[#FF5500] focus:outline-none dark:border-slate-700 dark:bg-[#131622]"
                />
              </div>
            </div>

            {/* Category Pills */}
            <div className="flex flex-wrap gap-1">
              {MOTION_CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setEffectCategory(cat.id)}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                    effectCategory === cat.id
                      ? 'bg-[#FF5500] text-white'
                      : 'bg-white text-slate-600 hover:bg-orange-50 hover:text-[#FF5500] dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  {cat.labelAr}
                </button>
              ))}
            </div>

            {/* Scrollable Visual Effects Gallery with Live Animated Previews */}
            <div className="grid max-h-[420px] grid-cols-2 gap-2 overflow-y-auto pl-1 sm:grid-cols-3">
              {filteredEffects.map((eff) => {
                const active = eff.id === effectId;
                return (
                  <button
                    key={eff.id}
                    type="button"
                    onClick={() => {
                      setEffectId(eff.id);
                      handleReplay();
                    }}
                    className={`group flex flex-col items-start gap-1.5 rounded-xl border p-2 text-right transition ${
                      active
                        ? 'border-[#FF5500] bg-orange-50/90 ring-2 ring-[#FF5500]/20 dark:bg-orange-950/30'
                        : 'border-slate-200 bg-white hover:border-orange-300 dark:border-slate-800 dark:bg-[#131622]'
                    }`}
                  >
                    <EffectMiniPreview effectId={eff.id} baseParams={renderParams} isActive={active} />
                    <div className="flex w-full items-center justify-between gap-1">
                      <span className="truncate text-[11px] font-bold text-slate-900 dark:text-white">
                        {eff.nameAr}
                      </span>
                      {eff.badge && (
                        <span className="shrink-0 rounded bg-[#FF5500] px-1 py-0.5 text-[9px] font-bold text-white">
                          {eff.badge}
                        </span>
                      )}
                    </div>
                    <span dir="ltr" className="w-full truncate text-left text-[10px] text-slate-400">
                      {eff.nameEn}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Sticky Live Preview Player (5 cols) */}
        <div className="flex flex-col items-center justify-between space-y-3 rounded-2xl border border-slate-200 bg-[#FAFAFA] p-4 lg:sticky lg:top-20 lg:col-span-5 lg:self-start dark:border-slate-800 dark:bg-[#0B0D14]">
          <div className="flex w-full items-center justify-between text-xs">
            <span className="font-bold text-slate-700 dark:text-slate-200">
              {activeEffect.nameAr}
            </span>
            <span dir="ltr" className="rounded-md bg-orange-100 px-2 py-0.5 text-[10px] font-bold text-[#FF5500] dark:bg-orange-950/50">
              {aspectRatio} • {totalDuration.toFixed(1)}s • 60 FPS
            </span>
          </div>

          <div
            className="flex w-full flex-1 items-center justify-center overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 p-2 dark:border-slate-800 dark:bg-black/40"
            style={
              transparentBg
                ? {
                    backgroundImage:
                      'linear-gradient(45deg, #cbd5e1 25%, transparent 25%), linear-gradient(-45deg, #cbd5e1 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #cbd5e1 75%), linear-gradient(-45deg, transparent 75%, #cbd5e1 75%)',
                    backgroundSize: '20px 20px',
                    backgroundPosition: '0 0, 0 10px, 10px -10px, -10px 0px',
                  }
                : undefined
            }
          >
            <canvas
              ref={canvasRef}
              className="max-h-[460px] w-auto max-w-full rounded-xl shadow-md"
            />
          </div>

          {/* Transport Controls */}
          <div className="w-full space-y-2">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIsPlaying((p) => !p)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#FF5500] text-white transition hover:bg-[#E04B00]"
                title={isPlaying ? 'إيقاف مؤقت' : 'تشغيل'}
              >
                {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              </button>
              <button
                type="button"
                onClick={handleReplay}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 hover:text-[#FF5500] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                title="إعادة من البداية"
              >
                <RotateCcw className="h-4 w-4" />
              </button>

              <input
                ref={sliderRef}
                type="range"
                min={0}
                max={totalDuration}
                step={0.02}
                defaultValue={0}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  setIsPlaying(false);
                  currentTimeRef.current = val;
                  if (timeLabelRef.current) timeLabelRef.current.textContent = `${val.toFixed(1)}s/${totalDuration.toFixed(1)}s`;
                  const canvas = canvasRef.current;
                  const ctx = canvas?.getContext('2d');
                  if (canvas && ctx) {
                    renderAtGlobalTime(ctx, canvas.width, canvas.height, val);
                  }
                }}
                className="h-1.5 flex-1 cursor-pointer accent-[#FF5500]"
              />
              <span ref={timeLabelRef} dir="ltr" className="w-14 text-left text-[11px] font-mono text-slate-500">
                0.0s/{duration}s
              </span>
            </div>

            <p className="text-center text-[11px] text-slate-500 dark:text-slate-400">
              {activeEffect.descriptionAr}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
