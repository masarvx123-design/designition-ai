import { Box, Image as ImageIcon, LayoutGrid, Shapes, Sparkles, Video, Volume2 } from 'lucide-react';
import { useEffect, useState } from 'react';

interface WritingMotionHeroProps {
  onOpenStudio: (presetWord?: string, presetEffect?: string) => void;
  onOpenBlender: () => void;
  onOpenUiArsenal: () => void;
  onOpenSfx: () => void;
  onOpenPoster: () => void;
  onOpenStickers: () => void;
  studioOpen: boolean;
  blenderOpen: boolean;
}

const DEMO_WORDS = ['ديزاينيشن AI', 'Match Cut', 'مسار', 'Designition', 'إبداع'];

export function WritingMotionHero({
  onOpenStudio,
  onOpenBlender,
  onOpenUiArsenal,
  onOpenSfx,
  onOpenPoster,
  onOpenStickers,
  studioOpen,
  blenderOpen,
}: WritingMotionHeroProps) {
  const [wordIdx, setWordIdx] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setWordIdx((i) => (i + 1) % DEMO_WORDS.length);
    }, 2100);
    return () => clearInterval(timer);
  }, []);

  if (studioOpen || blenderOpen) return null;

  return (
    <section
      className="relative overflow-hidden rounded-[2rem] border border-slate-200 bg-white p-4 shadow-sm sm:p-6 dark:border-slate-800 dark:bg-[#131622]"
      style={{
        backgroundImage: 'radial-gradient(#e2e8f0 1px, transparent 1px)',
        backgroundSize: '20px 20px',
      }}
    >
      {/* 180° Redesigned Bento Grid Workspace */}
      <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-12">
        {/* Main Hero Bento Tile (7 cols) */}
        <div className="relative flex flex-col justify-between overflow-hidden rounded-3xl border border-slate-200/90 bg-white/95 p-5 shadow-xs backdrop-blur-xs sm:p-7 lg:col-span-7 dark:border-slate-800 dark:bg-[#0B0D14]/90">
          <div className="space-y-3">
            <div className="inline-flex items-center gap-2 rounded-full border border-orange-200 bg-orange-50 px-3 py-1 text-[11px] font-extrabold text-[#FF5500] dark:border-orange-900/50 dark:bg-orange-950/40">
              <Sparkles className="h-3.5 w-3.5" />
              <span>DESIGNITION AI • استوديو التصميم المتكامل</span>
            </div>

            <h1 className="text-2xl font-black leading-snug text-slate-900 sm:text-3xl dark:text-white">
              منصة واحدة للخطوط،{' '}
              <span className="rounded-xl bg-[#FF5500] px-2.5 py-0.5 text-white">الموشن جرافيك</span>، الـ{' '}
              <span className="underline decoration-[#FF5500] decoration-4 underline-offset-4">3D</span> ومكوّنات الويب
            </h1>

            <p className="max-w-xl text-xs leading-relaxed text-slate-600 sm:text-sm dark:text-slate-400">
              190+ خطاً عربياً وعالمياً، 52 حركة كتابة وماتش كت أصلية، 150 زر ومكوّن ويب بدون تكرار، محوّل مجسمات Blender 3D بدون AI، و50 مؤثراً صوتياً جاهزاً للمونتاج.
            </p>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onOpenStudio('مسار', 'match-cut-classic')}
              className="inline-flex items-center gap-2 rounded-2xl bg-[#FF5500] px-4 py-2.5 text-xs font-extrabold text-white shadow-[0_4px_0_#9A3412] transition hover:bg-[#E04B00] active:translate-y-0.5 active:shadow-none"
            >
              <Video className="h-4 w-4" />
              <span>استوديو الفيديو (5 ثوانٍ)</span>
            </button>

            <button
              type="button"
              onClick={onOpenPoster}
              className="inline-flex items-center gap-1.5 rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-800 transition hover:border-[#FF5500] hover:text-[#FF5500] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            >
              <ImageIcon className="h-4 w-4 text-[#FF5500]" />
              <span>استوديو البوسترات</span>
            </button>

            <button
              type="button"
              onClick={onOpenStickers}
              className="inline-flex items-center gap-1.5 rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-800 transition hover:border-[#FF5500] hover:text-[#FF5500] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            >
              <Shapes className="h-4 w-4 text-[#FF5500]" />
              <span>150 ملحق فيكتور</span>
            </button>

            <button
              type="button"
              onClick={onOpenUiArsenal}
              className="inline-flex items-center gap-1.5 rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-800 transition hover:border-[#FF5500] hover:text-[#FF5500] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            >
              <LayoutGrid className="h-4 w-4 text-[#FF5500]" />
              <span>150 زر ومكوّن ويب</span>
            </button>

            <button
              type="button"
              onClick={onOpenBlender}
              className="inline-flex items-center gap-1.5 rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-800 transition hover:border-[#FF5500] hover:text-[#FF5500] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            >
              <Box className="h-4 w-4 text-[#FF5500]" />
              <span>مجسمات Blender 3D</span>
            </button>
          </div>
        </div>

        {/* Right Bento Tiles Stack (5 cols) */}
        <div className="grid grid-cols-2 gap-3 lg:col-span-5">
          {/* Live Kinetic Word Tile */}
          <button
            type="button"
            onClick={() => onOpenStudio(DEMO_WORDS[wordIdx], 'typed-bar-dark-clean')}
            className="col-span-2 flex flex-col items-center justify-center rounded-3xl border border-slate-200 bg-slate-950 p-5 text-white transition hover:border-[#FF5500] hover:shadow-lg"
          >
            <div className="flex w-full items-center justify-between text-[10px] font-bold text-slate-400">
              <span>LIVE MOTION PREVIEW</span>
              <span className="flex items-center gap-1 text-[#FF5500]">
                <span className="h-2 w-2 animate-ping rounded-full bg-[#FF5500]" />
                60 FPS
              </span>
            </div>
            <div className="my-3 flex items-center gap-1.5 text-2xl font-black">
              <span>{DEMO_WORDS[wordIdx]}</span>
              <span className="inline-block h-7 w-1 animate-pulse rounded bg-[#FF5500]" />
            </div>
            <span className="text-[11px] text-slate-400">اضغط لفتح الاستوديو وتصدير فيديو 5 ثوانٍ</span>
          </button>

          {/* 150 UI Components Tile */}
          <button
            type="button"
            onClick={onOpenUiArsenal}
            className="flex flex-col items-start justify-between rounded-3xl border border-orange-200 bg-orange-50/80 p-4 text-right transition hover:border-[#FF5500] hover:bg-orange-50 dark:border-orange-900/50 dark:bg-orange-950/30"
          >
            <span className="rounded-xl bg-[#FF5500] p-2 text-white">
              <LayoutGrid className="h-4 w-4" />
            </span>
            <div className="mt-3">
              <div className="text-lg font-black text-slate-900 dark:text-white">150+</div>
              <div className="text-[11px] font-bold text-[#FF5500]">أزرار ومكوّنات ويب</div>
            </div>
          </button>

          {/* 50 SFX Audio Tile */}
          <button
            type="button"
            onClick={onOpenSfx}
            className="flex flex-col items-start justify-between rounded-3xl border border-slate-200 bg-white/95 p-4 text-right transition hover:border-[#FF5500] dark:border-slate-800 dark:bg-[#0B0D14]"
          >
            <span className="rounded-xl bg-slate-900 p-2 text-white dark:bg-white dark:text-slate-900">
              <Volume2 className="h-4 w-4" />
            </span>
            <div className="mt-3">
              <div className="text-lg font-black text-slate-900 dark:text-white">50 صوت</div>
              <div className="text-[11px] font-bold text-slate-500">مؤثرات Z7 للمونتاج</div>
            </div>
          </button>
        </div>
      </div>
    </section>
  );
}
