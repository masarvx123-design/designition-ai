import { ArrowUpDown, LayoutGrid, List } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { FONTS_CATALOG, FontEntry, FontStyle } from '../data/fonts';
import { AiIntegrationModal } from './components/AiIntegrationModal';
import { CategoryNav, NavTab } from './components/BottomNav';
import { CompareDrawer } from './components/CompareDrawer';
import { FontCard } from './components/FontCard';
import { FontDetailModal } from './components/FontDetailModal';
import { Blender3DConverter } from './components/Blender3DConverter';
import { Header } from './components/Header';
import { MotionVideoStudio } from './components/MotionVideoStudio';
import { PreviewControls } from './components/PreviewControls';
import { SearchFilterBar } from './components/SearchFilterBar';
import { SfxLibraryPanel } from './components/SfxLibraryPanel';
import { UiArsenalPanel } from './components/UiArsenalPanel';
import { WritingMotionHero } from './components/WritingMotionHero';
import { ThumbnailPosterStudio, PosterRatio, PosterTheme } from './components/ThumbnailPosterStudio';
import { VectorStickersPanel } from './components/VectorStickersPanel';
import { toArabicDigits } from './utils/fontLoader';

type SortOption = 'default' | 'weights' | 'alpha';

const TAB_TITLES: Record<NavTab, string> = {
  arabic: 'الخطوط العربية',
  english: 'الخطوط الإنجليزية',
  poetry: 'خطوط الشعر والأدب',
  infographic: 'خطوط الإنفوجرافيك والواجهات',
  posters: 'خطوط البوسترات والعناوين',
  all: 'جميع الخطوط',
  favorites: 'الخطوط المفضلة',
};

export function App() {
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return localStorage.getItem('khatt-theme') === 'dark';
  });

  const urlParams = useMemo(() => {
    if (typeof window === 'undefined') return new URLSearchParams();
    return new URLSearchParams(window.location.search);
  }, []);

  const [studioOpen, setStudioOpen] = useState<boolean>(
    () => Boolean(urlParams.get('studio') || urlParams.get('effect') || urlParams.get('autoExport'))
  );
  const [blenderOpen, setBlenderOpen] = useState<boolean>(() => urlParams.get('3d') === '1');
  const [sfxOpen, setSfxOpen] = useState<boolean>(() => urlParams.get('sfx') === '1');
  const [uiOpen, setUiOpen] = useState<boolean>(() => urlParams.get('ui') === '1');
  const [posterOpen, setPosterOpen] = useState<boolean>(() => urlParams.get('poster') === '1');
  const [stickersOpen, setStickersOpen] = useState<boolean>(() => urlParams.get('stickers') === '1');
  const posterTitle = urlParams.get('title') || undefined;
  const posterSubtitle = urlParams.get('subtitle') || undefined;
  const posterBadge = urlParams.get('badge') || undefined;
  const posterFontId = urlParams.get('font') || undefined;
  const posterRatio = (urlParams.get('ratio') as PosterRatio) || undefined;
  const posterTheme = (urlParams.get('theme') as PosterTheme) || undefined;
  const posterAutoExport = urlParams.get('poster') === '1' && urlParams.get('autoExport') === '1';
  const [studioWord, setStudioWord] = useState<string>(() => urlParams.get('word') || 'مسار');
  const [studioEffect, setStudioEffect] = useState<string>(
    () => urlParams.get('effect') || 'match-cut-classic'
  );
  const [studioFontId, setStudioFontId] = useState<string>(() => urlParams.get('font') || 'rakkas');
  const autoExportOnMount = urlParams.get('autoExport') === '1';

  const [blenderText, setBlenderText] = useState<string>(() => urlParams.get('word') || 'ديزاينيشن');
  const [blenderFontId, setBlenderFontId] = useState<string>(() => urlParams.get('font') || 'rakkas');
  const [mobileView, setMobileView] = useState<boolean>(false);

  const [activeTab, setActiveTab] = useState<NavTab>('arabic');
  const [searchQuery, setSearchQuery] = useState('');
  const [previewText, setPreviewText] = useState('');
  const [fontSize, setFontSize] = useState(26);
  const [showFilters, setShowFilters] = useState(false);
  const [selectedStyle, setSelectedStyle] = useState<FontStyle | 'all'>('all');
  const [onlyMultiWeight, setOnlyMultiWeight] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [sortBy, setSortBy] = useState<SortOption>('default');

  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('khatt-favorites');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [selectedFont, setSelectedFont] = useState<FontEntry | null>(null);
  const [aiModalOpen, setAiModalOpen] = useState(false);
  const [compareOpen, setCompareOpen] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
      localStorage.setItem('khatt-theme', 'dark');
    } else {
      root.classList.remove('dark');
      localStorage.setItem('khatt-theme', 'light');
    }
  }, [darkMode]);

  useEffect(() => {
    localStorage.setItem('khatt-favorites', JSON.stringify(favorites));
  }, [favorites]);

  const toggleFavorite = (id: string) => {
    setFavorites((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const toggleCompare = (id: string) => {
    setCompareIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const filteredFonts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    let list = FONTS_CATALOG.filter((font) => {
      if (activeTab === 'favorites') {
        if (!favorites.includes(font.id)) return false;
      } else if (activeTab !== 'all') {
        if (!font.categories.includes(activeTab)) return false;
      }

      if (selectedStyle !== 'all' && font.style !== selectedStyle) return false;
      if (onlyMultiWeight && font.weights.length < 3) return false;

      if (q) {
        const haystack = [
          font.nameAr,
          font.nameEn,
          font.family,
          font.designer,
          ...font.vibe,
          ...font.aiUseCases,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      return true;
    });

    if (sortBy === 'weights') {
      list = [...list].sort((a, b) => b.weights.length - a.weights.length);
    } else if (sortBy === 'alpha') {
      list = [...list].sort((a, b) => a.nameEn.localeCompare(b.nameEn));
    }

    return list;
  }, [activeTab, searchQuery, selectedStyle, onlyMultiWeight, sortBy, favorites]);

  const comparedFonts = useMemo(
    () => FONTS_CATALOG.filter((f) => compareIds.includes(f.id)),
    [compareIds]
  );

  const cycleSort = () => {
    setSortBy((prev) => (prev === 'default' ? 'weights' : prev === 'weights' ? 'alpha' : 'default'));
  };

  const sortLabel =
    sortBy === 'default' ? 'ترتيب' : sortBy === 'weights' ? 'الأكثر أوزاناً' : 'أبجدياً';

  const handleOpenStudioWithPreset = (presetWord?: string, presetEffect?: string, presetFontId?: string) => {
    if (presetWord) setStudioWord(presetWord);
    if (presetEffect) setStudioEffect(presetEffect);
    if (presetFontId) setStudioFontId(presetFontId);
    setBlenderOpen(false);
    setStudioOpen(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div
      className={`min-h-screen bg-white pb-24 text-slate-900 md:pb-12 dark:bg-[#0B0D14] dark:text-slate-100 ${
        mobileView ? 'mx-auto my-2 max-w-[430px] rounded-[2.2rem] border-4 border-slate-900 shadow-2xl overflow-x-hidden' : ''
      }`}
    >
      <Header
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode((d) => !d)}
        onOpenAiModal={() => setAiModalOpen(true)}
        compareCount={compareIds.length}
        onOpenCompare={() => setCompareOpen(true)}
        totalFonts={FONTS_CATALOG.length}
        studioOpen={studioOpen}
        onToggleStudio={() => {
          setBlenderOpen(false);
          setSfxOpen(false);
          setUiOpen(false);
          setPosterOpen(false);
          setStickersOpen(false);
          setStudioOpen((s) => !s);
        }}
        blenderOpen={blenderOpen}
        onToggleBlender={() => {
          setStudioOpen(false);
          setSfxOpen(false);
          setUiOpen(false);
          setPosterOpen(false);
          setStickersOpen(false);
          setBlenderOpen((b) => !b);
        }}
        sfxOpen={sfxOpen}
        onToggleSfx={() => {
          setStudioOpen(false);
          setBlenderOpen(false);
          setUiOpen(false);
          setPosterOpen(false);
          setStickersOpen(false);
          setSfxOpen((x) => !x);
        }}
        uiOpen={uiOpen}
        onToggleUi={() => {
          setStudioOpen(false);
          setBlenderOpen(false);
          setSfxOpen(false);
          setPosterOpen(false);
          setStickersOpen(false);
          setUiOpen((u) => !u);
        }}
        posterOpen={posterOpen}
        onTogglePoster={() => {
          setStudioOpen(false);
          setBlenderOpen(false);
          setSfxOpen(false);
          setUiOpen(false);
          setStickersOpen(false);
          setPosterOpen((p) => !p);
        }}
        stickersOpen={stickersOpen}
        onToggleStickers={() => {
          setStudioOpen(false);
          setBlenderOpen(false);
          setSfxOpen(false);
          setUiOpen(false);
          setPosterOpen(false);
          setStickersOpen((st) => !st);
        }}
        mobileView={mobileView}
        onToggleMobileView={() => setMobileView((m) => !m)}
      />

      <main className="mx-auto max-w-6xl space-y-4 px-3 pt-4 sm:px-6">
        <WritingMotionHero
          onOpenStudio={handleOpenStudioWithPreset}
          onOpenBlender={() => {
            setStudioOpen(false);
            setSfxOpen(false);
            setUiOpen(false);
            setPosterOpen(false);
            setStickersOpen(false);
            setBlenderOpen(true);
          }}
          onOpenUiArsenal={() => {
            setStudioOpen(false);
            setBlenderOpen(false);
            setSfxOpen(false);
            setPosterOpen(false);
            setStickersOpen(false);
            setUiOpen(true);
          }}
          onOpenSfx={() => {
            setStudioOpen(false);
            setBlenderOpen(false);
            setUiOpen(false);
            setPosterOpen(false);
            setStickersOpen(false);
            setSfxOpen(true);
          }}
          onOpenPoster={() => {
            setStudioOpen(false);
            setBlenderOpen(false);
            setSfxOpen(false);
            setUiOpen(false);
            setStickersOpen(false);
            setPosterOpen(true);
          }}
          onOpenStickers={() => {
            setStudioOpen(false);
            setBlenderOpen(false);
            setSfxOpen(false);
            setUiOpen(false);
            setPosterOpen(false);
            setStickersOpen(true);
          }}
          studioOpen={studioOpen}
          blenderOpen={blenderOpen || sfxOpen || uiOpen || posterOpen || stickersOpen}
        />

        {studioOpen && (
          <MotionVideoStudio
            initialWord={studioWord}
            initialEffect={studioEffect}
            initialFontId={studioFontId}
            autoExportOnMount={autoExportOnMount}
          />
        )}

        {blenderOpen && (
          <Blender3DConverter initialText={blenderText} initialFontId={blenderFontId} />
        )}

        {sfxOpen && <SfxLibraryPanel />}

        {uiOpen && <UiArsenalPanel />}

        {posterOpen && (
          <ThumbnailPosterStudio
            initialTitle={posterTitle}
            initialSubtitle={posterSubtitle}
            initialBadge={posterBadge}
            initialFontId={posterFontId}
            initialRatio={posterRatio}
            initialTheme={posterTheme}
            autoExportOnMount={posterAutoExport}
          />
        )}

        {stickersOpen && <VectorStickersPanel />}

        <SearchFilterBar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          showFilters={showFilters}
          onToggleFilters={() => setShowFilters((s) => !s)}
          selectedStyle={selectedStyle}
          onStyleChange={setSelectedStyle}
          onlyMultiWeight={onlyMultiWeight}
          onToggleMultiWeight={() => setOnlyMultiWeight((v) => !v)}
        />

        <PreviewControls
          previewText={previewText}
          onPreviewTextChange={setPreviewText}
          fontSize={fontSize}
          onFontSizeChange={setFontSize}
        />

        <CategoryNav
          activeTab={activeTab}
          onTabChange={setActiveTab}
          favoritesCount={favorites.length}
        />

        {/* Section Header: Title + Count Pill (Right) & View/Sort (Left) */}
        <div className="flex items-center justify-between pt-1">
          <div className="flex items-center gap-2">
            <h1 className="text-lg font-extrabold text-slate-900 sm:text-xl dark:text-white">
              {TAB_TITLES[activeTab]}
            </h1>
            <span className="inline-flex h-6 min-w-7 items-center justify-center rounded-full bg-orange-100 px-2 text-xs font-bold text-[#FF5500] dark:bg-orange-950/70 dark:text-orange-300">
              {toArabicDigits(filteredFonts.length)}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setViewMode((v) => (v === 'grid' ? 'list' : 'grid'))}
              className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50 dark:border-slate-800 dark:bg-[#131622] dark:text-slate-300"
              title={viewMode === 'grid' ? 'عرض قائمة' : 'عرض شبكة'}
              aria-label="تغيير طريقة العرض"
            >
              {viewMode === 'grid' ? (
                <LayoutGrid className="h-4 w-4" />
              ) : (
                <List className="h-4 w-4" />
              )}
            </button>

            <button
              type="button"
              onClick={cycleSort}
              className="inline-flex h-8 items-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-800 dark:bg-[#131622] dark:text-slate-200"
            >
              <ArrowUpDown className="h-3.5 w-3.5 text-slate-400" />
              <span>{sortLabel}</span>
            </button>
          </div>
        </div>

        {/* Font Cards Grid (2-col on mobile like screenshot, 3-4 col on desktop) */}
        {filteredFonts.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-10 text-center dark:border-slate-800 dark:bg-[#131622]">
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
              لا توجد خطوط مطابقة لبحثك حالياً
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedStyle('all');
                setOnlyMultiWeight(false);
                setActiveTab('all');
              }}
              className="mt-3 rounded-xl bg-[#FF5500] px-4 py-2 text-xs font-semibold text-white hover:bg-[#E04B00]"
            >
              عرض جميع الخطوط ({FONTS_CATALOG.length})
            </button>
          </div>
        ) : (
          <div
            className={
              viewMode === 'grid'
                ? 'grid grid-cols-2 gap-2.5 sm:gap-3.5 md:grid-cols-3 lg:grid-cols-4'
                : 'grid grid-cols-1 gap-3'
            }
          >
            {filteredFonts.map((font) => (
              <FontCard
                key={font.id}
                font={font}
                previewText={previewText}
                fontSize={fontSize}
                isFavorite={favorites.includes(font.id)}
                onToggleFavorite={toggleFavorite}
                isCompared={compareIds.includes(font.id)}
                onToggleCompare={toggleCompare}
                onSelect={setSelectedFont}
                viewMode={viewMode}
              />
            ))}
          </div>
        )}
      </main>

      <FontDetailModal
        font={selectedFont}
        previewText={previewText}
        onClose={() => setSelectedFont(null)}
        onConvertToMotion={(txt, fId) => {
          setSelectedFont(null);
          handleOpenStudioWithPreset(txt, undefined, fId);
        }}
        onConvertTo3D={(txt, fId) => {
          setSelectedFont(null);
          setStudioOpen(false);
          setBlenderText(txt);
          setBlenderFontId(fId);
          setBlenderOpen(true);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />

      <AiIntegrationModal
        open={aiModalOpen}
        onClose={() => setAiModalOpen(false)}
        totalFonts={FONTS_CATALOG.length}
      />

      <CompareDrawer
        open={compareOpen}
        onClose={() => setCompareOpen(false)}
        fonts={comparedFonts}
        previewText={previewText}
        onRemove={toggleCompare}
        onClear={() => setCompareIds([])}
      />
    </div>
  );
}

export default App;
