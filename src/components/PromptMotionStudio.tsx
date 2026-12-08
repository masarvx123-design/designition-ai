import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Copy,
  Check,
  Download,
  Play,
  Square,
  Sparkles,
  Volume2,
  VolumeX,
  Code2,
  Zap,
} from 'lucide-react';

type PromptMotionPresetId =
  | 'continuous-morph'
  | 'bpm-showreel'
  | 'bento-card-wall'
  | 'editorial-reveal'
  | 'orbit-pulse';

interface PromptMotionPreset {
  id: PromptMotionPresetId;
  nameAr: string;
  nameEn: string;
  bpm: number;
  duration: number;
  defaultHeadline: string;
  defaultSubline: string;
}

const PRESETS: PromptMotionPreset[] = [
  {
    id: 'continuous-morph',
    nameAr: 'تحول مستمر (بدون قطع)',
    nameEn: 'Continuous Shape Morph',
    bpm: 120,
    duration: 6,
    defaultHeadline: 'ديزاينيشن AI',
    defaultSubline: 'تحول هندسي متصل 60 FPS',
  },
  {
    id: 'bpm-showreel',
    nameAr: 'شو ريل إيقاعي 120 BPM',
    nameEn: '120 BPM Kinetic Showreel',
    bpm: 120,
    duration: 8,
    defaultHeadline: 'سرعة • دقة • إبداع',
    defaultSubline: 'موشن برمجي متزامن مع النبضة',
  },
  {
    id: 'bento-card-wall',
    nameAr: 'جدار بطاقات Bento ثلاثي',
    nameEn: '3D Bento Card Wall',
    bpm: 120,
    duration: 6,
    defaultHeadline: 'تصميم بلا حدود',
    defaultSubline: 'بطاقات زجاجية وحركة كاميرا',
  },
  {
    id: 'editorial-reveal',
    nameAr: 'كشف استوديو أبيض وبرتقالي',
    nameEn: 'Studio Editorial Reveal',
    bpm: 120,
    duration: 5,
    defaultHeadline: 'الفكرة تتحول لحركة',
    defaultSubline: 'PROMPT MOTION ENGINE',
  },
  {
    id: 'orbit-pulse',
    nameAr: 'مدار نيون أبيض وبرتقالي',
    nameEn: 'Harmonic Orbit Pulse',
    bpm: 120,
    duration: 6,
    defaultHeadline: 'إيقاع بصري متكامل',
    defaultSubline: 'DETERMINISTIC SEEK(T)',
  },
];

function clamp01(v: number) {
  return Math.max(0, Math.min(1, v));
}

function easeOutExpo(x: number): number {
  const t = clamp01(x);
  return t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
}

/**
 * Deterministic Prompt Motion renderer: style = f(t)
 */
function renderPromptMotionFrame(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  duration: number,
  bpm: number,
  preset: PromptMotionPresetId,
  headline: string,
  subline: string,
  transparentBg: boolean
) {
  ctx.clearRect(0, 0, w, h);
  if (!transparentBg) {
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, w, h);

    // Subtle studio dot grid
    ctx.fillStyle = '#E2E8F0';
    const step = 36;
    for (let x = step; x < w; x += step) {
      for (let y = step; y < h; y += step) {
        ctx.fillRect(x, y, 2, 2);
      }
    }
  }

  const beatSec = 60 / bpm;
  const beatPhase = (t % beatSec) / beatSec;
  const beatPulse = Math.pow(1 - beatPhase, 3);
  const progress = clamp01(t / duration);
  const cx = w / 2;
  const cy = h / 2;

  ctx.save();

  if (preset === 'continuous-morph') {
    // Morphing rounded-rect -> circle -> diamond driven by continuous time
    const morph = (Math.sin(t * 1.4) + 1) / 2;
    const radius = 140 + beatPulse * 24;
    const corner = 24 + morph * (radius - 24);
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(t * 0.45);
    ctx.strokeStyle = '#FF5500';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.roundRect(-radius, -radius, radius * 2, radius * 2, corner);
    ctx.stroke();

    ctx.fillStyle = 'rgba(255, 85, 0, 0.08)';
    ctx.fill();
    ctx.restore();
  } else if (preset === 'bpm-showreel') {
    // Expanding rhythmic rings on every beat
    for (let i = 0; i < 3; i++) {
      const p = ((t / beatSec + i * 0.33) % 1);
      const r = 80 + p * 340;
      ctx.strokeStyle = `rgba(255, 85, 0, ${(1 - p) * 0.55})`;
      ctx.lineWidth = 5 * (1 - p) + 1;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
    }
  } else if (preset === 'bento-card-wall') {
    // Floating Bento cards in background
    const cols = 3;
    const rows = 2;
    const cardW = 190;
    const cardH = 110;
    const gap = 24;
    const startX = cx - ((cols * cardW + (cols - 1) * gap) / 2);
    const startY = cy - ((rows * cardH + (rows - 1) * gap) / 2);
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const idx = r * cols + c;
        const offset = Math.sin(t * 2 + idx * 0.8) * 10;
        const x = startX + c * (cardW + gap);
        const y = startY + r * (cardH + gap) + offset;
        ctx.fillStyle = idx % 2 === 0 ? 'rgba(255, 85, 0, 0.08)' : 'rgba(15, 23, 42, 0.04)';
        ctx.strokeStyle = idx % 2 === 0 ? 'rgba(255, 85, 0, 0.35)' : 'rgba(148, 163, 184, 0.35)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(x, y, cardW, cardH, 20);
        ctx.fill();
        ctx.stroke();
      }
    }
  } else if (preset === 'editorial-reveal') {
    // Sweeping orange accent bar
    const barW = easeOutExpo(clamp01(progress * 2.2)) * (w * 0.72);
    ctx.fillStyle = '#FF5500';
    ctx.beginPath();
    ctx.roundRect(cx - barW / 2, cy - 110, barW, 10, 5);
    ctx.fill();
  } else if (preset === 'orbit-pulse') {
    const orbits = 6;
    for (let i = 0; i < orbits; i++) {
      const ang = t * 1.2 + (i * Math.PI * 2) / orbits;
      const ox = cx + Math.cos(ang) * (220 + beatPulse * 18);
      const oy = cy + Math.sin(ang) * (120 + beatPulse * 18);
      ctx.fillStyle = i % 2 === 0 ? '#FF5500' : '#0F172A';
      ctx.beginPath();
      ctx.arc(ox, oy, 10 + beatPulse * 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Main Headline with exponential spring entrance
  const enter = easeOutExpo(clamp01(t / 0.8));
  const scale = 0.86 + 0.14 * enter + beatPulse * 0.025;
  ctx.save();
  ctx.translate(cx, cy - 12);
  ctx.scale(scale, scale);
  ctx.globalAlpha = enter;
  ctx.fillStyle = '#111827';
  ctx.font = '900 72px "Cairo", "Tajawal", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(headline || 'ديزاينيشن AI', 0, 0);
  ctx.restore();

  // Subline pill
  const subEnter = easeOutExpo(clamp01((t - 0.25) / 0.8));
  ctx.save();
  ctx.globalAlpha = subEnter;
  ctx.fillStyle = '#FF5500';
  ctx.font = '700 26px "Cairo", "Inter", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(subline || 'PROMPT MOTION ENGINE', cx, cy + 72);
  ctx.restore();

  ctx.restore();
}

export const PromptMotionStudio: React.FC = () => {
  const [presetId, setPresetId] = useState<PromptMotionPresetId>('continuous-morph');
  const [headline, setHeadline] = useState('ديزاينيشن AI');
  const [subline, setSubline] = useState('تحول هندسي متصل 60 FPS');
  const [bpm] = useState(120);
  const [duration, setDuration] = useState(6);
  const [transparentBg, setTransparentBg] = useState(false);
  const [soundOn, setSoundOn] = useState(false);
  const [isPlaying, setIsPlaying] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);
  const [isExporting, setIsExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);
  const [copiedSpec, setCopiedSpec] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const lastBeatRef = useRef<number>(-1);

  const playBeatClick = () => {
    if (!soundOn) return;
    try {
      if (!audioCtxRef.current) {
        audioCtxRef.current = new AudioContext();
      }
      const ctx = audioCtxRef.current;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(140, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(48, ctx.currentTime + 0.08);
      gain.gain.setValueAtTime(0.18, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.09);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.1);
    } catch {
      // Ignore audio errors
    }
  };

  useEffect(() => {
    if (!isPlaying) return;
    let rafId = 0;
    const start = performance.now() - currentTime * 1000;

    const tick = (now: number) => {
      const t = ((now - start) / 1000) % duration;
      setCurrentTime(t);

      const beatIdx = Math.floor(t / (60 / bpm));
      if (beatIdx !== lastBeatRef.current) {
        lastBeatRef.current = beatIdx;
        playBeatClick();
      }

      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          renderPromptMotionFrame(
            ctx,
            canvas.width,
            canvas.height,
            t,
            duration,
            bpm,
            presetId,
            headline,
            subline,
            transparentBg
          );
        }
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying, duration, bpm, presetId, headline, subline, transparentBg, soundOn]);

  const promptMotionSpec = useMemo(() => {
    const active = PRESETS.find((p) => p.id === presetId) || PRESETS[0];
    return `<direction>
Style: ${active.nameEn} (${active.nameAr})
Palette: Pure White (#FFFFFF) + Dark Slate (#111827) + Electric Orange (#FF5500)
Motion: Continuous transformation, zero hard cuts, exponential spring physics.
</direction>

<structure>
BPM: ${bpm} | Duration: ${duration}s | Seamless Loop
Headline: "${headline}"
Subline: "${subline}"
</structure>

<build>
Deterministic window.seek(t) 60 FPS Canvas renderer with Web Audio beat sync.
</build>

<start>
Execute immediately in Designition AI (?prompt-motion=1).
</start>`;
  }, [presetId, bpm, duration, headline, subline]);

  const handleCopySpec = async () => {
    try {
      await navigator.clipboard.writeText(promptMotionSpec);
      setCopiedSpec(true);
      setTimeout(() => setCopiedSpec(false), 1600);
    } catch {
      // Ignore
    }
  };

  const handleExportVideo = async () => {
    if (isExporting) return;
    setIsExporting(true);
    setExportProgress(0);
    try {
      const w = 1080;
      const h = 1080;
      const fps = 30;
      const totalFrames = Math.round(duration * fps);
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
        ? 'video/webm;codecs=vp9'
        : 'video/webm';
      const stream = canvas.captureStream(fps);
      const recorder = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 5_000_000 });
      const chunks: BlobPart[] = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };
      const done = new Promise<void>((res) => {
        recorder.onstop = () => res();
      });

      recorder.start();
      const frameMs = 1000 / fps;
      for (let i = 0; i <= totalFrames; i++) {
        const t = (i / totalFrames) * duration;
        renderPromptMotionFrame(
          ctx,
          w,
          h,
          t,
          duration,
          bpm,
          presetId,
          headline,
          subline,
          transparentBg
        );
        setExportProgress(Math.round((i / totalFrames) * 100));
        await new Promise((r) => setTimeout(r, frameMs));
      }
      recorder.stop();
      await done;

      const blob = new Blob(chunks, { type: mimeType });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `prompt-motion-${presetId}${transparentBg ? '-alpha' : ''}.webm`;
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setIsExporting(false);
      setExportProgress(0);
    }
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <div className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-7 shadow-sm">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-slate-100">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-50 border border-orange-200 text-[#FF5500] text-xs font-bold mb-2">
              <Zap className="w-3.5 h-3.5" />
              <span>PROMPT MOTION ENGINE • مدمج بالكامل داخل الموقع</span>
            </div>
            <h2 className="text-2xl font-black text-slate-900">
              استوديو Prompt Motion (موشن برمجي متصل 60 FPS)
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              معايير Prompt Motion مدمجة مباشرة هنا بدون مغادرة الموقع: تحول مستمر بدون قطع، إيقاع 120 BPM، وتصدير WebM شفاف أو عادي + مواصفات AI جاهزة.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSoundOn((s) => !s)}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border cursor-pointer ${
                soundOn
                  ? 'bg-[#FF5500] border-[#FF5500] text-white'
                  : 'bg-slate-50 border-slate-200 text-slate-700'
              }`}
            >
              {soundOn ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              <span>{soundOn ? 'نبض الصوت مفعّل' : 'تفعيل نبض الصوت'}</span>
            </button>

            <button
              type="button"
              onClick={handleCopySpec}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-slate-900 text-white hover:bg-slate-800 cursor-pointer"
            >
              {copiedSpec ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
              <span>{copiedSpec ? 'تم نسخ البرومبت!' : 'نسخ Prompt Motion Spec'}</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-6">
          {/* Controls */}
          <div className="lg:col-span-5 space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">العنوان الرئيسي</label>
              <input
                type="text"
                value={headline}
                onChange={(e) => setHeadline(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-bold focus:outline-none focus:border-[#FF5500]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">العنوان الفرعي</label>
              <input
                type="text"
                value={subline}
                onChange={(e) => setSubline(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:border-[#FF5500]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                قالب التحول المستمر (Prompt Motion Presets)
              </label>
              <div className="grid grid-cols-1 gap-2">
                {PRESETS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      setPresetId(p.id);
                      setHeadline(p.defaultHeadline);
                      setSubline(p.defaultSubline);
                      setDuration(p.duration);
                    }}
                    className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl border text-right transition-all cursor-pointer ${
                      presetId === p.id
                        ? 'bg-orange-50 border-[#FF5500] text-slate-900'
                        : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                    }`}
                  >
                    <div>
                      <div className="text-xs font-extrabold">{p.nameAr}</div>
                      <div className="text-[10px] text-slate-400" dir="ltr">
                        {p.nameEn}
                      </div>
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-slate-100 text-slate-600">
                      {p.bpm} BPM
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-bold text-slate-600">المدة:</span>
                {[5, 6, 8].map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setDuration(d)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                      duration === d ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {d}ث
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setTransparentBg((t) => !t)}
                className={`px-3 py-1 rounded-lg text-xs font-bold border cursor-pointer ${
                  transparentBg
                    ? 'bg-[#FF5500] border-[#FF5500] text-white'
                    : 'bg-slate-50 border-slate-200 text-slate-700'
                }`}
              >
                {transparentBg ? 'خلفية شفافة (Alpha)' : 'خلفية بيضاء استوديو'}
              </button>
            </div>
          </div>

          {/* Live Canvas Player */}
          <div className="lg:col-span-7 flex flex-col items-center justify-between bg-slate-50 border border-slate-200 rounded-2xl p-4">
            <div className="w-full flex items-center justify-between mb-3">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-600">
                <Sparkles className="w-4 h-4 text-[#FF5500]" />
                <span>seek({currentTime.toFixed(2)}s) • {bpm} BPM</span>
              </div>
              <button
                type="button"
                onClick={() => setIsPlaying((p) => !p)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-bold text-slate-700 cursor-pointer"
              >
                {isPlaying ? <Square className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{isPlaying ? 'إيقاف' : 'تشغيل'}</span>
              </button>
            </div>

            <div
              className="w-full max-w-[440px] aspect-square rounded-2xl border border-slate-200 overflow-hidden shadow-sm bg-white"
              style={
                transparentBg
                  ? {
                      backgroundImage:
                        'linear-gradient(45deg, #e2e8f0 25%, transparent 25%), linear-gradient(-45deg, #e2e8f0 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #e2e8f0 75%), linear-gradient(-45deg, transparent 75%, #e2e8f0 75%)',
                      backgroundSize: '20px 20px',
                      backgroundPosition: '0 0, 0 10px, 10px -10px, -10px 0px',
                    }
                  : undefined
              }
            >
              <canvas ref={canvasRef} width={720} height={720} className="w-full h-full" />
            </div>

            <div className="w-full flex flex-wrap items-center justify-between gap-3 mt-4 pt-3 border-t border-slate-200">
              <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
                <Code2 className="w-4 h-4 text-[#FF5500]" />
                <span>متاح للـ AI عبر <code className="font-mono text-[#FF5500]">?prompt-motion=1</code></span>
              </div>

              <button
                type="button"
                disabled={isExporting}
                onClick={handleExportVideo}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#FF5500] hover:bg-[#E04B00] disabled:opacity-60 text-white text-xs font-black shadow-sm cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>
                  {isExporting
                    ? `جاري الرندرة (${exportProgress}%)...`
                    : `تصدير فيديو WebM ${transparentBg ? '(Alpha شفاف)' : '(1080×1080)'}`}
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
