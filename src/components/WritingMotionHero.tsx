import { Box, Sparkles, Video, Wand2 } from 'lucide-react';
import { useEffect, useState } from 'react';

interface WritingMotionHeroProps {
  onOpenStudio: (presetWord?: string, presetEffect?: string) => void;
  onOpenBlender: () => void;
  studioOpen: boolean;
  blenderOpen: boolean;
}

const DEMO_WORDS = ['ديزاينيشن AI', 'AURA', 'مسار', 'Match Cut', 'إبداع'];

export function WritingMotionHero({ onOpenStudio, onOpenBlender, studioOpen, blenderOpen }: WritingMotionHeroProps) {
  const [wordIdx, setWordIdx] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setWordIdx((i) => (i + 1) % DEMO_WORDS.length);
    }, 2200);
    return () => clearInterval(timer);
  }, []);

  if (studioOpen || blenderOpen) return null;

  return (
    <section className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-5 shadow-xs sm:p-7 dark:border-slate-800 dark:bg-[#131622]">
      {/* Subtle Orange Ambient Glow */}
      <div className="pointer-events-none absolute -left-16 -top-16 h-56 w-56 rounded-full bg-orange-500/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-16 -right-16 h-56 w-56 rounded-full bg-[#FF5500]/10 blur-3xl" />

      <div className="relative flex flex-col items-start justify-between gap-5 md:flex-row md:items-center">
        <div className="space-y-2.5">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-orange-200 bg-orange-50 px-3 py-1 text-[11px] font-bold text-[#FF5500] dark:border-orange-900/50 dark:bg-orange-950/40 dark:text-orange-400">
            <Sparkles className="h-3.5 w-3.5" />
            <span>ديزاينيشن AI — استوديو الكتابة الحركية والماتش كت</span>
          </div>

          <h1 className="text-2xl font-extrabold leading-tight text-slate-900 sm:text-3xl dark:text-white">
            حوّل أي كلمة إلى{' '}
            <span className="relative inline-block px-2 text-slate-900 dark:text-slate-900">
              <span className="animate-khatt-highlight absolute inset-0 rounded-lg bg-[#FF5500]/20 dark:bg-[#FF5500]" />
              <span className="relative z-10 text-[#FF5500] dark:text-white">فيديو ماتش كت وحركة</span>
            </span>{' '}
            في 5 ثوانٍ
          </h1>

          <p className="max-w-xl text-xs leading-relaxed text-slate-600 sm:text-sm dark:text-slate-400">
            أكثر من 125 خطاً عربياً وعالمياً + 110 تأثيرات كتابة حركية و Match Cut (عربي وإنجليزي) مع دمج الألوان وتصدير فيديو فوري وتشغيل تلقائي عبر الذكاء الاصطناعي.
          </p>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => onOpenStudio('مسار', 'match-cut-classic')}
              className="inline-flex items-center gap-2 rounded-xl bg-[#FF5500] px-4 py-2.5 text-xs font-bold text-white shadow-sm shadow-orange-500/25 transition hover:bg-[#E04B00] active:scale-95"
            >
              <Video className="h-4 w-4" />
              <span>ابدأ صناعة فيديو 5 ثوانٍ</span>
            </button>
            <button
              type="button"
              onClick={() => onOpenStudio('AURA', 'match-cut-radial-blur')}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-700 transition hover:border-orange-300 hover:bg-orange-50 hover:text-[#FF5500] dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-200"
            >
              <Wand2 className="h-3.5 w-3.5" />
              <span>جرّب نمط Match Cut</span>
            </button>
            <button
              type="button"
              onClick={onOpenBlender}
              className="inline-flex items-center gap-1.5 rounded-xl border border-orange-200 bg-orange-50 px-3.5 py-2.5 text-xs font-bold text-[#FF5500] transition hover:bg-orange-100 dark:border-orange-900/50 dark:bg-orange-950/40 dark:text-orange-400"
            >
              <Box className="h-3.5 w-3.5" />
              <span>تحويل لمجسم 3D بلندر</span>
            </button>
          </div>
        </div>

        {/* Live Writing Motion Visual Card */}
        <div className="relative flex w-full shrink-0 flex-col items-center justify-center overflow-hidden rounded-2xl border border-orange-100 bg-[#FAFAFA] p-5 md:w-72 dark:border-slate-800 dark:bg-[#0B0D14]">
          <div className="mb-2 flex w-full items-center justify-between text-[10px] font-semibold text-slate-400">
            <span>WRITING MOTION</span>
            <span className="flex items-center gap-1 text-[#FF5500]">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#FF5500]" />
              60 FPS
            </span>
          </div>

          <div className="animate-khatt-float relative my-3 flex h-16 items-center justify-center">
            <span className="rounded-lg bg-[#FACC15] px-4 py-1.5 text-2xl font-black tracking-tight text-slate-900 shadow-sm">
              {DEMO_WORDS[wordIdx]}
            </span>
          </div>

          <svg className="h-6 w-48" viewBox="0 0 200 24" fill="none">
            <path
              d="M10 14 Q 60 2, 100 13 T 190 10"
              stroke="#FF5500"
              strokeWidth="3"
              strokeLinecap="round"
              className="animate-khatt-stroke"
            />
          </svg>
        </div>
      </div>
    </section>
  );
}
