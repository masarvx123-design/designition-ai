import { Moon, Sun, Bot, Layers, Sparkles, Video, Box, Smartphone, Monitor, Volume2, LayoutGrid, Shapes, Zap } from 'lucide-react';

interface HeaderProps {
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onOpenAiModal: () => void;
  compareCount: number;
  onOpenCompare: () => void;
  totalFonts: number;
  studioOpen: boolean;
  onToggleStudio: () => void;
  blenderOpen: boolean;
  onToggleBlender: () => void;
  sfxOpen: boolean;
  onToggleSfx: () => void;
  uiOpen: boolean;
  onToggleUi: () => void;
  stickersOpen: boolean;
  onToggleStickers: () => void;
  promptMotionOpen: boolean;
  onTogglePromptMotion: () => void;
  mobileView: boolean;
  onToggleMobileView: () => void;
}

export function Header({
  darkMode,
  onToggleDarkMode,
  onOpenAiModal,
  compareCount,
  onOpenCompare,
  totalFonts,
  studioOpen,
  onToggleStudio,
  blenderOpen,
  onToggleBlender,
  sfxOpen,
  onToggleSfx,
  uiOpen,
  onToggleUi,
  stickersOpen,
  onToggleStickers,
  promptMotionOpen,
  onTogglePromptMotion,
  mobileView,
  onToggleMobileView,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur-md dark:border-slate-800/80 dark:bg-[#0B0D14]/90">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-3 py-2.5 sm:px-6">
        {/* Brand Logo (Right in RTL) */}
        <div className="flex items-center gap-2.5">
          <div className="relative flex h-10 w-10 items-center justify-center overflow-hidden rounded-xl bg-[#FF5500] text-xl font-extrabold text-white shadow-sm shadow-orange-500/30">
            <span className="relative z-10">د</span>
            <svg
              className="pointer-events-none absolute inset-0 h-full w-full opacity-35"
              viewBox="0 0 40 40"
              fill="none"
            >
              <path
                d="M6 31 C 14 27, 24 27, 34 31"
                stroke="#FFFFFF"
                strokeWidth="2.5"
                strokeLinecap="round"
                className="animate-khatt-stroke"
              />
            </svg>
          </div>
          <div className="flex flex-col">
            <div className="flex items-center gap-1.5">
              <span className="text-xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                ديزاينيشن
              </span>
              <span className="inline-flex items-center gap-0.5 rounded-full bg-[#FF5500] px-2 py-0.5 text-[10px] font-bold text-white">
                <Sparkles className="h-2.5 w-2.5" />
                AI
              </span>
            </div>
            <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
              <span dir="ltr" className="font-semibold tracking-wider text-[#FF5500]">
                DESIGNITION AI
              </span>
              <span>•</span>
              <span>{totalFonts}+ خطاً • 52 حركة • 150 مكوّن ويب</span>
            </div>
          </div>
        </div>

        {/* Action Buttons (Left in RTL) */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={onToggleStudio}
            className={`inline-flex h-9 items-center gap-1.5 rounded-xl px-3 text-xs font-bold shadow-sm transition active:scale-95 focus:outline-none focus:ring-2 focus:ring-[#FF5500] focus:ring-offset-2 dark:focus:ring-offset-[#0B0D14] ${
              studioOpen
                ? 'bg-slate-900 text-white hover:bg-slate-800 dark:bg-white dark:text-slate-900'
                : 'bg-[#FF5500] text-white hover:bg-[#E04B00]'
            }`}
            title="استوديو الكتابة الحركية والفيديو (Match Cut & +115 تأثير)"
          >
            <Video className="h-4 w-4" />
            <span className="hidden sm:inline">{studioOpen ? 'عرض الخطوط' : 'استوديو الفيديو'}</span>
            <span className="sm:hidden">فيديو</span>
          </button>

          <button
            type="button"
            onClick={onToggleBlender}
            className={`inline-flex h-9 items-center gap-1.5 rounded-xl border px-3 text-xs font-bold transition active:scale-95 focus:outline-none focus:ring-2 focus:ring-[#FF5500] ${
              blenderOpen
                ? 'border-slate-900 bg-slate-900 text-white dark:border-white dark:bg-white dark:text-slate-900'
                : 'border-orange-200 bg-orange-50 text-[#FF5500] hover:bg-orange-100 dark:border-orange-900/50 dark:bg-orange-950/40 dark:text-orange-400'
            }`}
            title="محوّل النصوص والشعارات لمجسمات بلندر 3D (بدون AI)"
          >
            <Box className="h-4 w-4" />
            <span className="hidden md:inline">مجسمات 3D</span>
          </button>

          <button
            type="button"
            onClick={onTogglePromptMotion}
            className={`inline-flex h-9 items-center gap-1.5 rounded-xl border px-3 text-xs font-bold transition active:scale-95 focus:outline-none focus:ring-2 focus:ring-[#FF5500] ${
              promptMotionOpen
                ? 'border-slate-900 bg-slate-900 text-white dark:border-white dark:bg-white dark:text-slate-900'
                : 'border-orange-200 bg-orange-50 text-[#FF5500] hover:bg-orange-100 dark:border-orange-900/50 dark:bg-orange-950/40 dark:text-orange-400'
            }`}
            title="استوديو Prompt Motion المدمج (120 BPM)"
          >
            <Zap className="h-4 w-4" />
            <span className="hidden lg:inline">Prompt Motion</span>
          </button>

          <button
            type="button"
            onClick={onToggleStickers}
            className={`inline-flex h-9 items-center gap-1.5 rounded-xl border px-3 text-xs font-bold transition active:scale-95 focus:outline-none focus:ring-2 focus:ring-[#FF5500] ${
              stickersOpen
                ? 'border-slate-900 bg-slate-900 text-white dark:border-white dark:bg-white dark:text-slate-900'
                : 'border-orange-200 bg-orange-50 text-[#FF5500] hover:bg-orange-100 dark:border-orange-900/50 dark:bg-orange-950/40 dark:text-orange-400'
            }`}
            title="200 ملحق فيكتور SVG (عادي + فيديو أنيميشن)"
          >
            <Shapes className="h-4 w-4" />
            <span className="hidden md:inline">200 فيكتور</span>
          </button>

          <button
            type="button"
            onClick={onToggleUi}
            className={`inline-flex h-9 items-center gap-1.5 rounded-xl border px-3 text-xs font-bold transition active:scale-95 focus:outline-none focus:ring-2 focus:ring-[#FF5500] ${
              uiOpen
                ? 'border-slate-900 bg-slate-900 text-white dark:border-white dark:bg-white dark:text-slate-900'
                : 'border-orange-200 bg-orange-50 text-[#FF5500] hover:bg-orange-100 dark:border-orange-900/50 dark:bg-orange-950/40 dark:text-orange-400'
            }`}
            title="مكتبة الـ 150 زر ومكوّن ويب تفاعلي"
          >
            <LayoutGrid className="h-4 w-4" />
            <span className="hidden lg:inline">150 مكوّن ويب</span>
          </button>

          <button
            type="button"
            onClick={onToggleSfx}
            className={`inline-flex h-9 items-center gap-1.5 rounded-xl border px-3 text-xs font-bold transition active:scale-95 focus:outline-none focus:ring-2 focus:ring-[#FF5500] ${
              sfxOpen
                ? 'border-slate-900 bg-slate-900 text-white dark:border-white dark:bg-white dark:text-slate-900'
                : 'border-orange-200 bg-orange-50 text-[#FF5500] hover:bg-orange-100 dark:border-orange-900/50 dark:bg-orange-950/40 dark:text-orange-400'
            }`}
            title="مكتبة المؤثرات الصوتية المجانية (Z7 SFX Pack)"
          >
            <Volume2 className="h-4 w-4" />
            <span className="hidden lg:inline">أصوات SFX</span>
          </button>

          <button
            type="button"
            onClick={onOpenAiModal}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-orange-200 bg-orange-50 px-3 text-xs font-semibold text-[#FF5500] transition hover:bg-orange-100 active:scale-95 focus:outline-none focus:ring-2 focus:ring-[#FF5500] dark:border-orange-900/50 dark:bg-orange-950/40 dark:text-orange-400 dark:hover:bg-orange-950/70"
            title="ربط المكتبة مع الذكاء الاصطناعي و GitHub"
          >
            <Bot className="h-4 w-4" />
            <span className="hidden sm:inline">أدوات AI</span>
            <span className="sm:hidden">AI</span>
          </button>

          <button
            type="button"
            onClick={onOpenCompare}
            className="relative inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-50 active:scale-95 focus:outline-none focus:ring-2 focus:ring-[#FF5500] dark:border-slate-800 dark:bg-[#131622] dark:text-slate-200 dark:hover:bg-slate-800"
            title="مقارنة الخطوط"
            aria-label="مقارنة الخطوط"
          >
            <Layers className="h-4 w-4" />
            {compareCount > 0 && (
              <span className="absolute -left-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#FF5500] px-1 text-[10px] font-bold text-white">
                {compareCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={onToggleMobileView}
            className={`inline-flex h-9 items-center gap-1.5 rounded-xl border px-2.5 text-xs font-bold transition active:scale-95 focus:outline-none focus:ring-2 focus:ring-[#FF5500] ${
              mobileView
                ? 'border-[#FF5500] bg-[#FF5500] text-white'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-[#131622] dark:text-slate-200'
            }`}
            title={mobileView ? 'العودة لوضع الكمبيوتر' : 'تحويل العرض لاستخدام الهاتف'}
            aria-label="وضع الهاتف"
          >
            {mobileView ? <Monitor className="h-4 w-4" /> : <Smartphone className="h-4 w-4" />}
            <span className="hidden lg:inline">{mobileView ? 'كمبيوتر' : 'الهاتف'}</span>
          </button>

          <button
            type="button"
            onClick={onToggleDarkMode}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-50 active:scale-95 focus:outline-none focus:ring-2 focus:ring-[#FF5500] dark:border-slate-800 dark:bg-[#131622] dark:text-slate-200 dark:hover:bg-slate-800"
            title={darkMode ? 'الوضع الفاتح' : 'الوضع الداكن'}
            aria-label={darkMode ? 'الوضع الفاتح' : 'الوضع الداكن'}
          >
            {darkMode ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>
      </div>
    </header>
  );
}
