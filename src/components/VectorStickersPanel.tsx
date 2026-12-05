import React, { useMemo, useState } from 'react';
import { Copy, Check, Download, Search, Shapes, Sparkles, Image as ImageIcon } from 'lucide-react';
import {
  VECTOR_STICKERS_CATALOG,
  STICKER_CATEGORIES,
  StickerCategory,
  VectorSticker,
} from '../../data/vectorStickersCatalog';

const PRESET_COLORS = [
  { label: 'برتقالي ديزاينيشن', hex: '#FF5500' },
  { label: 'أسود داكن', hex: '#111827' },
  { label: 'أبيض نقي', hex: '#FFFFFF' },
  { label: 'أزرق سماوي', hex: '#0284C7' },
  { label: 'أخضر زمردي', hex: '#059669' },
];

export const VectorStickersPanel: React.FC = () => {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<StickerCategory | 'all'>('all');
  const [activeColor, setActiveColor] = useState('#FF5500');
  const [copiedId, setCopiedId] = useState<string | null>(null);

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

  const handleCopySvg = async (sticker: VectorSticker) => {
    try {
      await navigator.clipboard.writeText(getColoredSvg(sticker));
      setCopiedId(sticker.id);
      setTimeout(() => setCopiedId((prev) => (prev === sticker.id ? null : prev)), 1500);
    } catch {
      // Fallback ignored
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
        ctx.drawImage(img, 0, 0, 512, 512);
        const pngUrl = canvas.toDataURL('image/png');
        const a = document.createElement('a');
        a.href = pngUrl;
        a.download = `${sticker.id}-transparent.png`;
        a.click();
      }
      URL.revokeObjectURL(url);
    };
    img.src = url;
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <div className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-7 shadow-sm">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-slate-100">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-50 border border-orange-200 text-[#FF5500] text-xs font-bold mb-2">
              <Shapes className="w-3.5 h-3.5" />
              <span>150 ملحق فيكتور SVG بدون تكرار • جاهز للمونتاج والـ AI</span>
            </div>
            <h2 className="text-2xl font-black text-slate-900">
              مكتبة ملحقات الفيكتور والاستيكرات (Vector Stickers)
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              150 شكل SVG مختلف كلياً (أسهم، خربشات يدوية، شارات، إطارات، رسوم بيانية، أيقونات تقنية). انسخ الـ SVG أو حمّل PNG شفاف بضغطة واحدة.
            </p>
          </div>

          {/* Color & Search Controls */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5">
              <span className="text-[11px] font-bold text-slate-500 ml-1">اللون:</span>
              {PRESET_COLORS.map((c) => (
                <button
                  key={c.hex}
                  type="button"
                  title={c.label}
                  onClick={() => setActiveColor(c.hex)}
                  className={`w-5 h-5 rounded-full border transition-transform ${
                    activeColor === c.hex ? 'scale-125 ring-2 ring-[#FF5500] ring-offset-1' : 'border-slate-300'
                  }`}
                  style={{ backgroundColor: c.hex }}
                />
              ))}
              <input
                type="color"
                value={activeColor}
                onChange={(e) => setActiveColor(e.target.value)}
                aria-label="لون مخصص"
                className="w-6 h-6 rounded cursor-pointer border-0 bg-transparent p-0"
              />
            </div>

            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="ابحث (سهم، دائرة، تاج، رسم...)"
                className="pr-9 pl-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-[#FF5500] w-60"
              />
            </div>
          </div>
        </div>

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
              متاح تلقائياً لوكلاء الذكاء الاصطناعي عبر{' '}
              <code className="px-1.5 py-0.5 bg-white border border-slate-200 rounded text-[#FF5500] font-mono">
                /api/stickers.json
              </code>{' '}
              وأداة MCP <code className="px-1.5 py-0.5 bg-white border border-slate-200 rounded font-mono">search_stickers</code>.
            </span>
          </div>
          <span className="font-bold text-slate-900">النتائج: {filteredStickers.length} ملحق</span>
        </div>

        {/* Stickers Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3.5">
          {filteredStickers.map((sticker) => {
            const isCopied = copiedId === sticker.id;
            return (
              <div
                key={sticker.id}
                className="group border border-slate-200 rounded-2xl p-3 bg-white hover:border-[#FF5500] hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div
                  className={`h-24 rounded-xl flex items-center justify-center p-3 mb-2.5 border border-slate-100 ${
                    activeColor === '#FFFFFF' ? 'bg-slate-900' : 'bg-slate-50/80'
                  }`}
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
                      title="تنزيل PNG شفاف"
                      className="flex items-center justify-center gap-1 py-1.5 rounded-lg text-[10px] font-bold bg-slate-900 text-white hover:bg-slate-700 transition-colors cursor-pointer"
                    >
                      <ImageIcon className="w-3 h-3" />
                      <span>PNG</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
