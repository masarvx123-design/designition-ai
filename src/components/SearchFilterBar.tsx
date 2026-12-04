import { Search, SlidersHorizontal, X } from 'lucide-react';
import { FontStyle } from '../../data/fonts';

interface SearchFilterBarProps {
  searchQuery: string;
  onSearchChange: (q: string) => void;
  showFilters: boolean;
  onToggleFilters: () => void;
  selectedStyle: FontStyle | 'all';
  onStyleChange: (style: FontStyle | 'all') => void;
  onlyMultiWeight: boolean;
  onToggleMultiWeight: () => void;
}

const STYLE_OPTIONS: { id: FontStyle | 'all'; label: string }[] = [
  { id: 'all', label: 'الكل' },
  { id: 'sans', label: 'سانس (حديث)' },
  { id: 'naskh', label: 'نسخ' },
  { id: 'kufi', label: 'كوفي' },
  { id: 'ruqaa', label: 'رقعة' },
  { id: 'serif', label: 'سيريف (أدبي)' },
  { id: 'display', label: 'عناوين وبوسترات' },
  { id: 'mono', label: 'برمجي (Mono)' },
  { id: 'handwriting', label: 'يدوي' },
];

export function SearchFilterBar({
  searchQuery,
  onSearchChange,
  showFilters,
  onToggleFilters,
  selectedStyle,
  onStyleChange,
  onlyMultiWeight,
  onToggleMultiWeight,
}: SearchFilterBarProps) {
  const activeFilterCount = (selectedStyle !== 'all' ? 1 : 0) + (onlyMultiWeight ? 1 : 0);

  return (
    <div className="space-y-2.5">
      <div className="flex items-center gap-2">
        {/* Search Input */}
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="ابحث عن خط، مصمّم، أو استخدام للذكاء الاصطناعي..."
            className="h-11 w-full rounded-2xl border border-slate-200 bg-white pr-10 pl-9 text-sm text-slate-900 placeholder:text-slate-400 shadow-xs transition focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/20 dark:border-slate-800 dark:bg-[#131622] dark:text-slate-100 dark:placeholder:text-slate-500"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800"
              aria-label="مسح البحث"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {/* Filter Toggle Button */}
        <button
          type="button"
          onClick={onToggleFilters}
          className={`inline-flex h-11 shrink-0 items-center gap-1.5 rounded-2xl border px-3.5 text-sm font-medium transition active:scale-95 focus:outline-none focus:ring-2 focus:ring-orange-500 ${
            showFilters || activeFilterCount > 0
              ? 'border-orange-500 bg-orange-50 text-[#E04B00] dark:border-orange-500/70 dark:bg-orange-950/50 dark:text-orange-300'
              : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-[#131622] dark:text-slate-200 dark:hover:bg-slate-800'
          }`}
        >
          <SlidersHorizontal className="h-4 w-4" />
          <span>تصفية</span>
          {activeFilterCount > 0 && (
            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#FF5500] px-1 text-[11px] font-bold text-white">
              {activeFilterCount}
            </span>
          )}
        </button>
      </div>

      {/* Expandable Filter Chips */}
      {showFilters && (
        <div className="rounded-2xl border border-slate-200 bg-white p-3 shadow-xs dark:border-slate-800 dark:bg-[#131622]">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              نمط الخط:
            </span>
            <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-slate-700 dark:text-slate-300">
              <input
                type="checkbox"
                checked={onlyMultiWeight}
                onChange={onToggleMultiWeight}
                className="h-3.5 w-3.5 rounded border-slate-300 text-[#FF5500] focus:ring-orange-500"
              />
              <span>متعدد الأوزان فقط (+3 أوزان)</span>
            </label>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {STYLE_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => onStyleChange(opt.id)}
                className={`rounded-xl px-3 py-1.5 text-xs font-medium transition ${
                  selectedStyle === opt.id
                    ? 'bg-[#FF5500] text-white shadow-xs'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
