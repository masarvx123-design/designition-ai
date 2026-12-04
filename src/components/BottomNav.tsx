import { Feather, BarChart3, Frame, LayoutGrid, Heart } from 'lucide-react';
import { FontCategory } from '../../data/fonts';

export type NavTab = FontCategory | 'all' | 'favorites';

interface BottomNavProps {
  activeTab: NavTab;
  onTabChange: (tab: NavTab) => void;
  favoritesCount: number;
}

const NAV_ITEMS: { id: NavTab; label: string; icon: 'ar' | 'en' | 'poetry' | 'info' | 'posters' | 'all' | 'fav' }[] = [
  { id: 'arabic', label: 'العربية', icon: 'ar' },
  { id: 'english', label: 'الإنجليزية', icon: 'en' },
  { id: 'poetry', label: 'الشعر', icon: 'poetry' },
  { id: 'infographic', label: 'الإنفوجرافيك', icon: 'info' },
  { id: 'posters', label: 'البوسترات', icon: 'posters' },
  { id: 'all', label: 'الكل', icon: 'all' },
  { id: 'favorites', label: 'المفضلة', icon: 'fav' },
];

export function CategoryNav({ activeTab, onTabChange, favoritesCount }: BottomNavProps) {
  const renderIcon = (icon: string, active: boolean) => {
    const cls = active ? 'text-[#FF5500] dark:text-orange-400' : 'text-slate-500 dark:text-slate-400';
    switch (icon) {
      case 'ar':
        return <span className={`text-sm font-extrabold leading-none ${cls}`}>ض</span>;
      case 'en':
        return <span className={`text-xs font-bold leading-none ${cls}`} dir="ltr">Aa</span>;
      case 'poetry':
        return <Feather className={`h-4 w-4 ${cls}`} />;
      case 'info':
        return <BarChart3 className={`h-4 w-4 ${cls}`} />;
      case 'posters':
        return <Frame className={`h-4 w-4 ${cls}`} />;
      case 'fav':
        return <Heart className={`h-4 w-4 ${cls}`} />;
      default:
        return <LayoutGrid className={`h-4 w-4 ${cls}`} />;
    }
  };

  return (
    <>
      {/* Desktop Horizontal Category Tabs */}
      <nav
        aria-label="تصنيفات الخطوط"
        className="hidden items-center gap-1.5 overflow-x-auto pb-1 md:flex"
      >
        {NAV_ITEMS.map((item) => {
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onTabChange(item.id)}
              className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition active:scale-95 ${
                active
                  ? 'bg-[#FF5500] text-white shadow-sm shadow-orange-500/25'
                  : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-[#131622] dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
            >
              <span className={active ? '[&>*]:!text-white' : ''}>{renderIcon(item.icon, active)}</span>
              <span>{item.label}</span>
              {item.id === 'favorites' && favoritesCount > 0 && (
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                    active ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  {favoritesCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Mobile Bottom Navigation Bar (matching screenshot) */}
      <nav
        aria-label="التنقل السفلي"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200/90 bg-white/95 backdrop-blur-md md:hidden dark:border-slate-800 dark:bg-[#131622]/95"
      >
        <div className="mx-auto grid max-w-lg grid-cols-7 px-1 py-1.5">
          {NAV_ITEMS.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onTabChange(item.id)}
                className={`relative flex flex-col items-center justify-center gap-1 rounded-xl py-1.5 text-[10px] font-semibold transition ${
                  active
                    ? 'bg-orange-50 text-[#FF5500] dark:bg-orange-950/60 dark:text-orange-400'
                    : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                {renderIcon(item.icon, active)}
                <span className="truncate max-w-full px-0.5">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
