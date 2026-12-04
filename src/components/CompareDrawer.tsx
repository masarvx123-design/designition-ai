import { Trash2, X } from 'lucide-react';
import { FontEntry } from '../../data/fonts';

interface CompareDrawerProps {
  open: boolean;
  onClose: () => void;
  fonts: FontEntry[];
  previewText: string;
  onRemove: (id: string) => void;
  onClear: () => void;
}

export function CompareDrawer({
  open,
  onClose,
  fonts,
  previewText,
  onRemove,
  onClear,
}: CompareDrawerProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/60 p-0 backdrop-blur-xs sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="max-h-[85vh] w-full max-w-3xl overflow-y-auto rounded-t-3xl border border-slate-200 bg-white p-5 shadow-2xl sm:rounded-3xl dark:border-slate-800 dark:bg-[#131622]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
          <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
            مقارنة الخطوط ({fonts.length})
          </h2>
          <div className="flex items-center gap-2">
            {fonts.length > 0 && (
              <button
                type="button"
                onClick={onClear}
                className="inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/40"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>مسح الكل</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              aria-label="إغلاق"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {fonts.length === 0 ? (
          <div className="py-12 text-center text-sm text-slate-500 dark:text-slate-400">
            اضغط على علامة <strong>+</strong> في أي بطاقة خط لإضافته إلى المقارنة جنباً إلى جنب.
          </div>
        ) : (
          <div className="mt-4 space-y-3">
            {fonts.map((font) => {
              const text =
                previewText.trim() ||
                (font.isArabic ? font.sampleTextAr || 'تجربة مقارنة الخطوط العربية' : font.sampleTextEn || 'Side by side font comparison');
              return (
                <div
                  key={font.id}
                  className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-900/50"
                >
                  <div className="mb-2 flex items-center justify-between">
                    <div>
                      <span className="font-bold text-slate-900 dark:text-white">{font.nameAr}</span>
                      <span dir="ltr" className="mr-2 text-xs text-slate-400">
                        ({font.nameEn})
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onRemove(font.id)}
                      className="rounded-lg p-1 text-slate-400 hover:bg-slate-200 hover:text-rose-600 dark:hover:bg-slate-800"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                  <p
                    dir={font.isArabic || /[\u0600-\u06FF]/.test(text) ? 'rtl' : 'ltr'}
                    className="text-2xl leading-relaxed text-slate-900 dark:text-slate-100 sm:text-3xl"
                    style={{ fontFamily: `'${font.family}', sans-serif` }}
                  >
                    {text}
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
