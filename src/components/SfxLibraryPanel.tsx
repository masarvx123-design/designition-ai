import { Download, Pause, Play, Search, Volume2 } from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import { SFX_CATALOG, SFX_CATEGORIES, SfxCategory, SfxEntry } from '../../data/sfxCatalog';

export function SfxLibraryPanel() {
  const [category, setCategory] = useState<SfxCategory>('all');
  const [query, setQuery] = useState('');
  const [playingId, setPlayingId] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SFX_CATALOG.filter((item) => {
      if (category !== 'all' && item.category !== category) return false;
      if (!q) return true;
      return item.name.toLowerCase().includes(q) || item.filename.toLowerCase().includes(q);
    });
  }, [category, query]);

  const togglePlay = (item: SfxEntry) => {
    if (playingId === item.id && audioRef.current) {
      audioRef.current.pause();
      setPlayingId(null);
      return;
    }
    if (audioRef.current) {
      audioRef.current.pause();
    }
    const src = `./sfx/${encodeURIComponent(item.filename)}`;
    const audio = new Audio(src);
    audioRef.current = audio;
    setPlayingId(item.id);
    audio.onended = () => setPlayingId(null);
    audio.onerror = () => setPlayingId(null);
    audio.play().catch(() => setPlayingId(null));
  };

  const getDownloadHref = (filename: string) => {
    return `./sfx/${encodeURIComponent(filename)}`;
  };

  return (
    <section className="space-y-4 rounded-3xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6 dark:border-slate-800 dark:bg-[#131622]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FF5500] text-white shadow-sm shadow-orange-500/25">
            <Volume2 className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
              مكتبة المؤثرات الصوتية للمونتاج (Z7 SFX Pack — {SFX_CATALOG.length} صوتاً)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              استمع لأي مؤثر صوتي (Woosh, Hit, Riser, Glitch, Click) وحمّله مجاناً بصيغة MP3/WAV
            </p>
          </div>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute right-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ابحث عن صوت (woosh, hit, click)..."
            className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50 pr-9 pl-3 text-xs focus:border-[#FF5500] focus:outline-none dark:border-slate-700 dark:bg-[#0B0D14]"
          />
        </div>
      </div>

      {/* Category Pills */}
      <div className="flex flex-wrap gap-1.5">
        {SFX_CATEGORIES.map((c) => (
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

      {/* SFX Grid */}
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
        {filtered.map((item) => {
          const isPlaying = playingId === item.id;
          return (
            <div
              key={item.id}
              className={`flex items-center justify-between gap-2 rounded-2xl border p-3 transition ${
                isPlaying
                  ? 'border-[#FF5500] bg-orange-50/70 dark:bg-orange-950/30'
                  : 'border-slate-200 bg-[#FAFAFA] hover:border-orange-300 dark:border-slate-800 dark:bg-[#0B0D14]'
              }`}
            >
              <button
                type="button"
                onClick={() => togglePlay(item)}
                className="flex min-w-0 flex-1 items-center gap-2.5 text-right"
              >
                <span
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition ${
                    isPlaying ? 'bg-[#FF5500] text-white' : 'bg-white text-[#FF5500] shadow-2xs dark:bg-slate-800'
                  }`}
                >
                  {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                </span>
                <div className="min-w-0">
                  <div dir="ltr" className="truncate text-left text-xs font-bold text-slate-900 dark:text-white">
                    {item.name}
                  </div>
                  <div dir="ltr" className="text-left text-[10px] text-slate-400">
                    {item.sizeKb} KB • {item.category}
                  </div>
                </div>
              </button>

              <a
                href={getDownloadHref(item.filename)}
                download={item.filename}
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:border-[#FF5500] hover:text-[#FF5500] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                title={`تحميل ${item.filename}`}
              >
                <Download className="h-3.5 w-3.5" />
              </a>
            </div>
          );
        })}
      </div>
    </section>
  );
}
