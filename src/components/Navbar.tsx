import { 
  MapPin, 
  PlusCircle, 
  LayoutDashboard, 
  Users, 
  Search, 
  ShieldCheck, 
  Home,
  PhoneCall
} from 'lucide-react';

export type ActiveTab = 'overview' | 'map' | 'municipality' | 'associations' | 'tracking';

interface NavbarProps {
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  onOpenReportModal: () => void;
  reportsCount: number;
  newReportsCount: number;
}

export function Navbar({ 
  activeTab, 
  onTabChange, 
  onOpenReportModal, 
  newReportsCount 
}: NavbarProps) {
  return (
    <>
      {/* Desktop & Tablet Navigation Bar - Top Bar Contract */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3 sm:gap-6 lg:gap-8">
          
          {/* Zone 1: Brand Wordmark */}
          <div 
            onClick={() => onTabChange('overview')}
            className="flex items-center gap-2 sm:gap-3 cursor-pointer whitespace-nowrap shrink-0 group select-none"
          >
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-emerald-600 flex items-center justify-center text-white shadow-sm group-hover:bg-emerald-700 transition-colors">
              <ShieldCheck className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
            <div className="flex flex-col">
              <span className="text-base sm:text-lg font-extrabold text-slate-900 tracking-tight flex items-center gap-1">
                مدينتي نظيفة
                <span className="text-emerald-600 text-xs sm:text-sm font-bold">· الوادي</span>
              </span>
              <span className="text-[9px] sm:text-[10px] text-slate-400 font-medium">Ma Ville Propre - El Oued</span>
            </div>
          </div>

          {/* Zone 2: Navigation Links (Desktop & Tablet) */}
          <nav className="hidden md:flex items-center gap-1 lg:gap-1.5 text-xs lg:text-sm font-medium text-slate-600">
            <button
              onClick={() => onTabChange('overview')}
              className={`px-2.5 lg:px-3 py-2 rounded-xl transition-all whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
                activeTab === 'overview' 
                  ? 'text-emerald-700 bg-emerald-50 font-bold shadow-xs' 
                  : 'hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <Home className="w-4 h-4" />
              <span>الرئيسية</span>
            </button>

            <button
              onClick={() => onTabChange('map')}
              className={`px-2.5 lg:px-3 py-2 rounded-xl transition-all whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
                activeTab === 'map' 
                  ? 'text-emerald-700 bg-emerald-50 font-bold shadow-xs' 
                  : 'hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <MapPin className="w-4 h-4" />
              <span>الخريطة التفاعلية</span>
            </button>

            <button
              onClick={() => onTabChange('municipality')}
              className={`px-2.5 lg:px-3 py-2 rounded-xl transition-all whitespace-nowrap shrink-0 flex items-center gap-1.5 relative ${
                activeTab === 'municipality' 
                  ? 'text-emerald-700 bg-emerald-50 font-bold shadow-xs' 
                  : 'hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <LayoutDashboard className="w-4 h-4" />
              <span>لوحة البلدية</span>
              {newReportsCount > 0 && (
                <span className="text-[10px] font-bold bg-rose-500 text-white rounded-full px-1.5 py-0.2">
                  {newReportsCount}
                </span>
              )}
            </button>

            <button
              onClick={() => onTabChange('associations')}
              className={`px-2.5 lg:px-3 py-2 rounded-xl transition-all whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
                activeTab === 'associations' 
                  ? 'text-emerald-700 bg-emerald-50 font-bold shadow-xs' 
                  : 'hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <Users className="w-4 h-4" />
              <span>فضاء الجمعيات</span>
            </button>

            <button
              onClick={() => onTabChange('tracking')}
              className={`px-2.5 lg:px-3 py-2 rounded-xl transition-all whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
                activeTab === 'tracking' 
                  ? 'text-emerald-700 bg-emerald-50 font-bold shadow-xs' 
                  : 'hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <Search className="w-4 h-4" />
              <span>متابعة بلاغ</span>
            </button>
          </nav>

          {/* Zone 3: Primary Action & Quick Info */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* Quick emergency hotline info on tablet/desktop */}
            <div className="hidden xl:flex items-center gap-1.5 text-[11px] text-slate-500 bg-slate-100/80 px-2.5 py-1.5 rounded-xl border border-slate-200">
              <PhoneCall className="w-3.5 h-3.5 text-emerald-600" />
              <span>الرقم الأخضر للنظافة: <strong className="text-slate-800 font-mono">1111</strong></span>
            </div>

            <button
              onClick={onOpenReportModal}
              className="flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-bold shadow-sm shadow-emerald-700/20 active:scale-[0.98] transition-all whitespace-nowrap shrink-0"
            >
              <PlusCircle className="w-4 h-4 shrink-0" />
              <span className="hidden sm:inline">إبلاغ عن نقطة سوداء</span>
              <span className="sm:hidden">إبلاغ فوري</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Fixed Bottom Navigation Bar - Mobile Thumb Zone Standard */}
      <nav aria-label="شريط الملاحة السفلي للهواتف" className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 pb-safe shadow-lg shadow-slate-900/10">
        <div className="grid grid-cols-5 items-center h-16 max-w-lg mx-auto px-1">
          
          <button
            onClick={() => onTabChange('overview')}
            className={`min-h-[48px] min-w-[48px] flex flex-col items-center justify-center transition-colors ${
              activeTab === 'overview' ? 'text-emerald-700 font-bold' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <Home className="w-5 h-5" />
            <span className="text-[10px] tracking-tight mt-0.5">الرئيسية</span>
          </button>

          <button
            onClick={() => onTabChange('map')}
            className={`min-h-[48px] min-w-[48px] flex flex-col items-center justify-center transition-colors ${
              activeTab === 'map' ? 'text-emerald-700 font-bold' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <MapPin className="w-5 h-5" />
            <span className="text-[10px] tracking-tight mt-0.5">الخريطة</span>
          </button>

          {/* Floating center report button for thumb ergonomics */}
          <button
            onClick={onOpenReportModal}
            aria-label="إبلاغ سريع عن نقطة سوداء"
            className="min-h-[48px] min-w-[48px] flex flex-col items-center justify-center -translate-y-2.5"
          >
            <div className="w-12 h-12 rounded-full bg-emerald-600 text-white flex items-center justify-center shadow-lg shadow-emerald-600/35 active:scale-95 transition-transform ring-4 ring-white">
              <PlusCircle className="w-6 h-6" />
            </div>
            <span className="text-[10px] font-bold text-emerald-700 mt-0.5">إبلاغ</span>
          </button>

          <button
            onClick={() => onTabChange('associations')}
            className={`min-h-[48px] min-w-[48px] flex flex-col items-center justify-center transition-colors ${
              activeTab === 'associations' ? 'text-emerald-700 font-bold' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <Users className="w-5 h-5" />
            <span className="text-[10px] tracking-tight mt-0.5">الجمعيات</span>
          </button>

          <button
            onClick={() => onTabChange('municipality')}
            className={`min-h-[48px] min-w-[48px] flex flex-col items-center justify-center transition-colors relative ${
              activeTab === 'municipality' ? 'text-emerald-700 font-bold' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <LayoutDashboard className="w-5 h-5" />
            <span className="text-[10px] tracking-tight mt-0.5">البلدية</span>
            {newReportsCount > 0 && (
              <span className="absolute top-1.5 right-2.5 w-2 h-2 rounded-full bg-rose-500" />
            )}
          </button>

        </div>
      </nav>
    </>
  );
}
