import { Check, Copy, RotateCcw, Sliders } from 'lucide-react';
import { useState } from 'react';
import { copyToClipboard } from '../utils/fontLoader';

interface PreviewControlsProps {
  previewText: string;
  onPreviewTextChange: (text: string) => void;
  fontSize: number;
  onFontSizeChange: (size: number) => void;
}

export function PreviewControls({
  previewText,
  onPreviewTextChange,
  fontSize,
  onFontSizeChange,
}: PreviewControlsProps) {
  const [showSizeSlider, setShowSizeSlider] = useState(false);
  const [copiedText, setCopiedText] = useState(false);

  const handleCopyPreviewText = async () => {
    const textToCopy = previewText.trim() || 'جمال الحروف العربية';
    const ok = await copyToClipboard(textToCopy);
    if (ok) {
      setCopiedText(true);
      setTimeout(() => setCopiedText(false), 1800);
    }
  };

  const QUICK_SAMPLES = ['مسار', 'ديزاينيشن AI', 'AURA', 'Match Cut', 'جمال الخط العربي'];

  return (
    <div className="space-y-2">
      <div className="flex h-12 items-center gap-2 rounded-2xl border-2 border-orange-200/80 bg-white px-3 shadow-xs focus-within:border-[#FF5500] dark:border-orange-900/60 dark:bg-[#131622] dark:focus-within:border-orange-400">
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-orange-50 text-xs font-bold text-[#FF5500] dark:bg-orange-950/60 dark:text-orange-300">
          خ
        </span>
        <input
          type="text"
          value={previewText}
          onChange={(e) => onPreviewTextChange(e.target.value)}
          placeholder="اكتب هنا أي كلمة أو جملة (مثل: مسار) لتجربتها على جميع الخطوط..."
          className="h-full w-full bg-transparent text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none dark:text-slate-100 dark:placeholder:text-slate-500"
        />
        {previewText && (
          <button
            type="button"
            onClick={() => onPreviewTextChange('')}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800"
            title="إعادة النص الافتراضي"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        )}
        <button
          type="button"
          onClick={handleCopyPreviewText}
          className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-orange-50 hover:text-[#FF5500] dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-orange-950/60 dark:hover:text-orange-400"
          title="نسخ النص المكتوب"
        >
          {copiedText ? (
            <>
              <Check className="h-3.5 w-3.5 text-emerald-500" />
              <span className="text-emerald-600 dark:text-emerald-400">نُسخ</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" />
              <span>نسخ</span>
            </>
          )}
        </button>
        <button
          type="button"
          onClick={() => setShowSizeSlider((v) => !v)}
          className={`rounded-lg p-1.5 transition ${
            showSizeSlider
              ? 'bg-orange-50 text-[#FF5500] dark:bg-orange-950/60 dark:text-orange-400'
              : 'text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800'
          }`}
          title="حجم المعاينة"
          aria-label="تعديل حجم الخط"
        >
          <Sliders className="h-4 w-4" />
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-1.5 text-xs">
        <span className="text-[11px] font-medium text-slate-400">تجربة سريعة:</span>
        {QUICK_SAMPLES.map((sample) => (
          <button
            key={sample}
            type="button"
            onClick={() => onPreviewTextChange(sample)}
            className={`rounded-lg px-2.5 py-1 text-[11px] font-medium transition ${
              previewText === sample
                ? 'bg-[#FF5500] text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-orange-50 hover:text-[#FF5500] dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-orange-950/60 dark:hover:text-orange-300'
            }`}
          >
            {sample}
          </button>
        ))}
      </div>

      {showSizeSlider && (
        <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-xs shadow-xs dark:border-slate-800 dark:bg-[#131622]">
          <span className="shrink-0 font-medium text-slate-600 dark:text-slate-300">
            حجم المعاينة: <strong dir="ltr">{fontSize}px</strong>
          </span>
          <input
            type="range"
            min={18}
            max={52}
            value={fontSize}
            onChange={(e) => onFontSizeChange(Number(e.target.value))}
            className="h-1.5 w-full cursor-pointer accent-[#FF5500]"
          />
          <button
            type="button"
            onClick={() => onFontSizeChange(28)}
            className="shrink-0 text-[#FF5500] hover:underline dark:text-orange-400"
          >
            افتراضي
          </button>
        </div>
      )}
    </div>
  );
}
