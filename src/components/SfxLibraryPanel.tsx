import { Download, ExternalLink, FolderArchive, Pause, Play, Search, Volume2 } from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import {
  ASSET_PACK_CATEGORIES,
  AssetPackCategory,
  DESIGN_ASSET_PACKS,
  GDRIVE_AUDIO_FOLDER_URL,
  MEDIAFIRE_FOLDER_URL,
} from '../../data/designAssetsCatalog';
import { SFX_CATALOG, SFX_CATEGORIES, SfxCategory, SfxEntry } from '../../data/sfxCatalog';

export function SfxLibraryPanel() {
  const [libraryTab, setLibraryTab] = useState<'sfx' | 'assets'>('sfx');
  const [category, setCategory] = useState<SfxCategory>('all');
  const [assetCategory, setAssetCategory] = useState<AssetPackCategory>('all');
  const [query, setQuery] = useState('');
  const [playingId, setPlayingId] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const filteredSfx = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SFX_CATALOG.filter((item) => {
      if (category !== 'all' && item.category !== category) return false;
      if (!q) return true;
      return item.name.toLowerCase().includes(q) || item.filename.toLowerCase().includes(q);
    });
  }, [category, query]);

  const filteredPacks = useMemo(() => {
    const q = query.trim().toLowerCase();
    return DESIGN_ASSET_PACKS.filter((pack) => {
      if (assetCategory !== 'all' && pack.category !== assetCategory) return false;
      if (!q) return true;
      return pack.nameAr.toLowerCase().includes(q) || pack.filename.toLowerCase().includes(q);
    });
  }, [assetCategory, query]);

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

  const getDownloadHref = (filename: string) => `./sfx/${encodeURIComponent(filename)}`;

  return (
    <section className="space-y-4 rounded-3xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6 dark:border-slate-800 dark:bg-[#131622]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FF5500] text-white shadow-sm shadow-orange-500/25">
            {libraryTab === 'sfx' ? <Volume2 className="h-5 w-5" /> : <FolderArchive className="h-5 w-5" />}
          </div>
          <div>
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
              مكتبة ديزاينيشن للملحقات والصوتيات
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              50 مؤثراً صوتياً فورياً (Z7) + 1,000+ ملحق مونتاج مختار + مجلد الصوتيات الشامل
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-xl border border-slate-200 bg-slate-50 p-0.5 dark:border-slate-700 dark:bg-[#0B0D14]">
            <button
              type="button"
              onClick={() => setLibraryTab('sfx')}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                libraryTab === 'sfx' ? 'bg-[#FF5500] text-white' : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              الأصوات المباشرة (50)
            </button>
            <button
              type="button"
              onClick={() => setLibraryTab('assets')}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                libraryTab === 'assets' ? 'bg-[#FF5500] text-white' : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              ملحقات المونتاج (1,000+)
            </button>
          </div>

          <div className="relative w-full sm:w-56">
            <Search className="pointer-events-none absolute right-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="ابحث في المكتبة..."
              className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50 pr-9 pl-3 text-xs focus:border-[#FF5500] focus:outline-none dark:border-slate-700 dark:bg-[#0B0D14]"
            />
          </div>
        </div>
      </div>

      {libraryTab === 'sfx' ? (
        <>
          <div className="flex flex-wrap items-center justify-between gap-2">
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
            <a
              href={GDRIVE_AUDIO_FOLDER_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl border border-orange-200 bg-orange-50 px-3 py-1.5 text-xs font-bold text-[#FF5500] hover:bg-orange-100"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span>مجلد الصوتيات الشامل (Google Drive)</span>
            </a>
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {filteredSfx.map((item) => {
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
        </>
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              {ASSET_PACK_CATEGORIES.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setAssetCategory(c.id)}
                  className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                    assetCategory === c.id
                      ? 'bg-[#FF5500] text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-orange-50 hover:text-[#FF5500] dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  {c.labelAr}
                </button>
              ))}
            </div>
            <a
              href={MEDIAFIRE_FOLDER_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#FF5500] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#E04B00]"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span>فتح مجلد الملحقات الكامل (6,300+)</span>
            </a>
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredPacks.map((pack) => (
              <a
                key={pack.id}
                href={pack.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-[#FAFAFA] p-3.5 transition hover:border-[#FF5500] hover:bg-orange-50/40 dark:border-slate-800 dark:bg-[#0B0D14]"
              >
                <div className="min-w-0">
                  <div className="truncate text-xs font-extrabold text-slate-900 dark:text-white">
                    {pack.nameAr}
                  </div>
                  <div className="mt-0.5 flex items-center gap-2 text-[11px] text-slate-500">
                    <span>~{pack.estimatedItems} عنصر</span>
                    <span>•</span>
                    <span dir="ltr">{pack.sizeLabel}</span>
                  </div>
                </div>
                <span className="inline-flex h-8 shrink-0 items-center gap-1 rounded-xl bg-white px-2.5 text-[11px] font-bold text-[#FF5500] shadow-2xs dark:bg-slate-800">
                  <Download className="h-3.5 w-3.5" />
                  <span>تحميل</span>
                </span>
              </a>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
