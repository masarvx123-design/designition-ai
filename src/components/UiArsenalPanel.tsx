import { Check, Code2, Copy, LayoutGrid, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { UI_CATEGORIES, UI_COMPONENTS_CATALOG, UiCategory } from '../../data/uiComponentsCatalog';
import { copyToClipboard } from '../utils/fontLoader';

export function UiArsenalPanel() {
  const [category, setCategory] = useState<UiCategory | 'all'>('all');
  const [query, setQuery] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return UI_COMPONENTS_CATALOG.filter((item) => {
      if (category !== 'all' && item.category !== category) return false;
      if (!q) return true;
      return (
        item.nameAr.toLowerCase().includes(q) ||
        item.nameEn.toLowerCase().includes(q) ||
        item.descAr.toLowerCase().includes(q)
      );
    });
  }, [category, query]);

  const handleCopy = async (id: string, code: string) => {
    const ok = await copyToClipboard(code);
    if (ok) {
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1600);
    }
  };

  return (
    <section className="space-y-4 rounded-3xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6 dark:border-slate-800 dark:bg-[#131622]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FF5500] text-white shadow-sm shadow-orange-500/25">
            <LayoutGrid className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
              مكتبة الـ 150 زر ومكوّن ويب تفاعلي (بدون أي تكرار)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              150 نمطاً مختلفاً بالكامل من مكتبات الواجهات الحديثة — جرّب كل عنصر حياً وانسخ كوده بضغطة زر
            </p>
          </div>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute right-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ابحث (زر ثلاثي، بطاقة، تحميل...)"
            className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50 pr-9 pl-3 text-xs focus:border-[#FF5500] focus:outline-none dark:border-slate-700 dark:bg-[#0B0D14]"
          />
        </div>
      </div>

      {/* Category Pills */}
      <div className="flex flex-wrap gap-1.5">
        {UI_CATEGORIES.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => setCategory(c.id)}
            className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
              category === c.id
                ? 'bg-[#FF5500] text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-orange-50 hover:text-[#FF5500] dark:bg-slate-800 dark:text-slate-300'
            }`}
          >
            {c.labelAr}
          </button>
        ))}
      </div>

      {/* 150 Live Interactive Components Grid */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((item) => {
          const isCopied = copiedId === item.id;
          return (
            <div
              key={item.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-[#FAFAFA] p-3.5 transition hover:border-orange-300 dark:border-slate-800 dark:bg-[#0B0D14]"
            >
              {/* Live Interactive Preview Stage */}
              <div
                className="flex min-h-[104px] items-center justify-center overflow-hidden rounded-xl border border-slate-200/80 bg-white p-3 dark:border-slate-800 dark:bg-[#131622]"
                style={{
                  backgroundImage: 'radial-gradient(#e2e8f0 1px, transparent 1px)',
                  backgroundSize: '14px 14px',
                }}
              >
                <div
                  className="w-full flex items-center justify-center"
                  dangerouslySetInnerHTML={{ __html: item.code }}
                />
              </div>

              {/* Meta + Copy Code */}
              <div className="mt-3 flex items-end justify-between gap-2">
                <div className="min-w-0">
                  <div className="truncate text-xs font-extrabold text-slate-900 dark:text-white">
                    {item.nameAr}
                  </div>
                  <div dir="ltr" className="truncate text-left text-[10px] font-medium text-slate-400">
                    {item.nameEn}
                  </div>
                  <p className="mt-0.5 line-clamp-1 text-[10px] text-slate-500 dark:text-slate-400">
                    {item.descAr}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => handleCopy(item.id, item.code)}
                  className={`inline-flex h-8 shrink-0 items-center gap-1 rounded-xl px-2.5 text-[11px] font-bold transition ${
                    isCopied
                      ? 'bg-emerald-500 text-white'
                      : 'border border-slate-200 bg-white text-slate-700 hover:border-[#FF5500] hover:text-[#FF5500] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                  }`}
                  title="نسخ كود HTML / Tailwind"
                >
                  {isCopied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  <span>{isCopied ? 'نُسخ' : 'كود'}</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex items-center justify-center gap-1.5 pt-2 text-[11px] text-slate-400">
        <Code2 className="h-3.5 w-3.5 text-[#FF5500]" />
        <span>جميع المكوّنات مبنية بـ Tailwind CSS v4 وجاهزة للنسخ واللصق مباشرة</span>
      </div>
    </section>
  );
}
