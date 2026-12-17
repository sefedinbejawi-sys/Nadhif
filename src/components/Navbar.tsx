import { 
  MapPin, 
  PlusCircle, 
  Users, 
  Search, 
  ShieldCheck, 
  Home,
  PhoneCall
} from 'lucide-react';
import { ThemeToggleButton } from './ThemeToggleButton';

export type ActiveTab = 'overview' | 'map' | 'associations' | 'tracking';

interface NavbarProps {
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  onOpenReportModal: () => void;
}

export function Navbar({ 
  activeTab, 
  onTabChange, 
  onOpenReportModal, 
}: NavbarProps) {
  return (
    <>
      {/* Desktop & Tablet Navigation Bar - Top Bar Contract */}
      <header className="sticky top-0 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 transition-colors">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-3 sm:gap-6 lg:gap-8">
          
          {/* Zone 1: Brand Wordmark */}
          <button
            type="button"
            onClick={() => onTabChange('overview')}
            className="flex items-center gap-2 sm:gap-3 cursor-pointer whitespace-nowrap shrink-0 group select-none text-right"
          >
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-emerald-600 flex items-center justify-center text-white shadow-sm group-hover:bg-emerald-700 transition-colors shrink-0">
              <ShieldCheck className="w-4 h-4 sm:w-6 sm:h-6" />
            </div>
            <div className="flex flex-col">
              <span className="text-sm sm:text-lg font-extrabold text-slate-900 dark:text-white tracking-tight flex items-center gap-1">
                مدينتي نظيفة
                <span className="text-emerald-600 dark:text-emerald-400 text-xs sm:text-sm font-bold">· الوادي</span>
              </span>
              <span className="hidden sm:block text-[10px] text-slate-400 font-medium">Ma Ville Propre - El Oued</span>
            </div>
          </button>

          {/* Zone 2: Navigation Links (Desktop & Tablet) */}
          <nav aria-label="التنقل الرئيسي" className="hidden md:flex items-center gap-1.5 lg:gap-2 text-xs lg:text-sm font-medium text-slate-600 dark:text-slate-300">
            <button
              type="button"
              onClick={() => onTabChange('overview')}
              className={`px-3 py-2 rounded-xl transition-all whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
                activeTab === 'overview' 
                  ? 'text-emerald-700 bg-emerald-50 dark:text-emerald-300 dark:bg-emerald-950/70 font-bold shadow-xs' 
                  : 'hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              <Home className="w-4 h-4 shrink-0" />
              <span>الرئيسية</span>
            </button>

            <button
              type="button"
              onClick={() => onTabChange('map')}
              className={`px-3 py-2 rounded-xl transition-all whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
                activeTab === 'map' 
                  ? 'text-emerald-700 bg-emerald-50 dark:text-emerald-300 dark:bg-emerald-950/70 font-bold shadow-xs' 
                  : 'hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              <MapPin className="w-4 h-4 shrink-0" />
              <span>الخريطة التفاعلية</span>
            </button>

            <button
              type="button"
              onClick={() => onTabChange('associations')}
              className={`px-3 py-2 rounded-xl transition-all whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
                activeTab === 'associations' 
                  ? 'text-emerald-700 bg-emerald-50 dark:text-emerald-300 dark:bg-emerald-950/70 font-bold shadow-xs' 
                  : 'hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              <Users className="w-4 h-4 shrink-0" />
              <span>فضاء الجمعيات</span>
            </button>

            <button
              type="button"
              onClick={() => onTabChange('tracking')}
              className={`px-3 py-2 rounded-xl transition-all whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
                activeTab === 'tracking' 
                  ? 'text-emerald-700 bg-emerald-50 dark:text-emerald-300 dark:bg-emerald-950/70 font-bold shadow-xs' 
                  : 'hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              <Search className="w-4 h-4 shrink-0" />
              <span>متابعة بلاغ</span>
            </button>
          </nav>

          {/* Zone 3: Primary Action & Theme Toggle */}
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <div className="hidden xl:flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-300 bg-slate-100/80 dark:bg-slate-800/80 px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 whitespace-nowrap">
              <PhoneCall className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span>الرقم الأخضر للنظافة: <strong className="text-slate-800 dark:text-white font-mono tabular-nums">1111</strong></span>
            </div>

            <ThemeToggleButton variant="header" />

            <button
              type="button"
              onClick={onOpenReportModal}
              className="min-h-[40px] flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-bold shadow-sm shadow-emerald-700/20 active:scale-[0.98] transition-all whitespace-nowrap shrink-0"
            >
              <PlusCircle className="w-4 h-4 shrink-0" />
              <span className="hidden sm:inline">إبلاغ عن نقطة سوداء</span>
              <span className="sm:hidden">إبلاغ فوري</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Fixed Bottom Navigation Bar - Mobile Thumb Zone Standard */}
      <nav aria-label="شريط الملاحة السفلي للهواتف" className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 pb-safe shadow-lg shadow-slate-900/10 transition-colors">
        <div className="grid grid-cols-5 items-center h-16 max-w-lg mx-auto px-1">
          
          <button
            type="button"
            onClick={() => onTabChange('overview')}
            className={`min-h-[48px] min-w-[48px] flex flex-col items-center justify-center transition-colors ${
              activeTab === 'overview' ? 'text-emerald-700 dark:text-emerald-400 font-bold' : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <Home className="w-5 h-5" />
            <span className="text-[10px] tracking-tight mt-0.5 whitespace-nowrap">الرئيسية</span>
          </button>

          <button
            type="button"
            onClick={() => onTabChange('map')}
            className={`min-h-[48px] min-w-[48px] flex flex-col items-center justify-center transition-colors ${
              activeTab === 'map' ? 'text-emerald-700 dark:text-emerald-400 font-bold' : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <MapPin className="w-5 h-5" />
            <span className="text-[10px] tracking-tight mt-0.5 whitespace-nowrap">الخريطة</span>
          </button>

          {/* Floating center report button for thumb ergonomics */}
          <button
            type="button"
            onClick={onOpenReportModal}
            aria-label="إبلاغ سريع عن نقطة سوداء"
            className="min-h-[48px] min-w-[48px] flex flex-col items-center justify-center -translate-y-2.5"
          >
            <div className="w-12 h-12 rounded-full bg-emerald-600 text-white flex items-center justify-center shadow-lg shadow-emerald-600/35 active:scale-95 transition-transform ring-4 ring-white dark:ring-slate-900">
              <PlusCircle className="w-6 h-6" />
            </div>
            <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-400 mt-0.5 whitespace-nowrap">إبلاغ</span>
          </button>

          <button
            type="button"
            onClick={() => onTabChange('associations')}
            className={`min-h-[48px] min-w-[48px] flex flex-col items-center justify-center transition-colors ${
              activeTab === 'associations' ? 'text-emerald-700 dark:text-emerald-400 font-bold' : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <Users className="w-5 h-5" />
            <span className="text-[10px] tracking-tight mt-0.5 whitespace-nowrap">الجمعيات</span>
          </button>

          <button
            type="button"
            onClick={() => onTabChange('tracking')}
            className={`min-h-[48px] min-w-[48px] flex flex-col items-center justify-center transition-colors ${
              activeTab === 'tracking' ? 'text-emerald-700 dark:text-emerald-400 font-bold' : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <Search className="w-5 h-5" />
            <span className="text-[10px] tracking-tight mt-0.5 whitespace-nowrap">متابعة</span>
          </button>

        </div>
      </nav>
    </>
  );
}
