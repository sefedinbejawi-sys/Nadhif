import { WasteReport, Campaign } from '../types';
import { 
  CheckCircle2, 
  Clock, 
  Users, 
  MapPin, 
  Trash2, 
  ArrowUpRight, 
  PlusCircle,
  Sparkles,
  Award
} from 'lucide-react';
import { NEIGHBORHOODS, elOuedHero, WASTE_TYPES_CONFIG } from '../data/mockData';
import { PWAInstallButton } from './PWAInstallButton';

interface StatsOverviewProps {
  reports: WasteReport[];
  campaigns: Campaign[];
  onOpenReportModal: () => void;
  onNavigateToTab: (tab: 'map' | 'associations' | 'tracking') => void;
}

export function StatsOverview({
  reports,
  campaigns,
  onOpenReportModal,
  onNavigateToTab,
}: StatsOverviewProps) {
  const totalReports = reports.length;
  const cleanedReports = reports.filter(r => r.status === 'cleaned').length;
  const inProgressReports = reports.filter(r => r.status === 'in_progress' || r.status === 'assigned').length;
  const newReports = reports.filter(r => r.status === 'new').length;
  const successRate = totalReports > 0 ? Math.round((cleanedReports / totalReports) * 100) : 0;

  const totalVolunteers = campaigns.reduce((acc, c) => acc + c.volunteersRegistered, 0);

  // Group by neighborhood
  const neighborhoodData = NEIGHBORHOODS.map(hood => {
    const hoodReports = reports.filter(r => r.neighborhood === hood);
    const cleaned = hoodReports.filter(r => r.status === 'cleaned').length;
    return {
      name: hood,
      total: hoodReports.length,
      cleaned,
      rate: hoodReports.length > 0 ? Math.round((cleaned / hoodReports.length) * 100) : 100,
    };
  }).filter(h => h.total > 0).sort((a, b) => b.total - a.total);

  return (
    <div className="space-y-6 sm:space-y-8 animate-in fade-in duration-200">
      
      {/* Hero Showcase Section with Responsive Typography & Paddings */}
      <section aria-label="الواجهة التعريفية" className="relative rounded-3xl overflow-hidden bg-slate-900 text-white border border-slate-800 shadow-xl">
        <div className="absolute inset-0">
          <img 
            src={elOuedHero} 
            alt="مدينة الوادي - مدينة الألف قبة" 
            className="w-full h-full object-cover opacity-35"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/60 to-transparent" />
        </div>

        <div className="relative p-5 sm:p-8 lg:p-12 max-w-4xl space-y-3 sm:space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-[11px] sm:text-xs font-bold">
            <Sparkles className="w-3.5 h-3.5 shrink-0" />
            <span>معاً من أجل وادٍ سوف بلا نقاط سوداء</span>
          </div>

          <h1 className="text-xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight leading-snug sm:leading-tight text-white text-balance">
            منظومة تشاركية ذكية لرصد ومكافحة النفايات في مدينة الوادي
          </h1>

          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-2xl">
            منصة رقمية موحدة تجمع المواطن، مصلحة النظافة والتطهير لبلدية الوادي، والجمعيات البيئية النشطة لتحويل كل نقطة سوداء إلى مساحة نظيفة وخضراء تليق بمدينة الألف قبة وقبة.
          </p>

          <div className="pt-2 sm:pt-4 flex flex-wrap items-center gap-2.5 sm:gap-3">
            <button
              onClick={onOpenReportModal}
              className="min-h-[44px] px-4 sm:px-5 py-2.5 sm:py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs sm:text-sm shadow-lg shadow-emerald-700/30 active:scale-95 transition-all flex items-center gap-2"
            >
              <PlusCircle className="w-4 h-4 shrink-0" />
              <span>إبلاغ فوري بصورة وموقع</span>
            </button>

            <button
              onClick={() => onNavigateToTab('map')}
              className="min-h-[44px] px-4 sm:px-5 py-2.5 sm:py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs sm:text-sm backdrop-blur-md border border-white/20 transition-all flex items-center gap-2"
            >
              <MapPin className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>استكشاف الخريطة الحية</span>
            </button>

            <PWAInstallButton variant="hero" showFallback />
          </div>
        </div>
      </section>

      {/* KPI Stat Cards Grid (Mobile 2 cols, Desktop 4 cols) */}
      <section aria-label="الإحصائيات الرئيسية" className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4 lg:gap-5">
        
        {/* Total Points */}
        <div className="p-3.5 sm:p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-1.5 sm:space-y-2 min-w-0">
          <div className="flex items-center justify-between">
            <span className="text-[11px] sm:text-xs font-bold text-slate-500 dark:text-slate-400">النقاط المرصودة</span>
            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 flex items-center justify-center shrink-0">
              <Trash2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-1.5 sm:gap-2">
            <span className="text-xl sm:text-3xl font-extrabold font-mono text-slate-900 dark:text-white tabular-nums">
              {totalReports}
            </span>
            <span className="text-[10px] sm:text-xs text-slate-500 dark:text-slate-400">نقطة</span>
          </div>
          <p className="text-[10px] sm:text-[11px] text-slate-400 dark:text-slate-500 truncate">رصدها المواطنون</p>
        </div>

        {/* Cleaned Points */}
        <div className="p-3.5 sm:p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-1.5 sm:space-y-2 min-w-0">
          <div className="flex items-center justify-between">
            <span className="text-[11px] sm:text-xs font-bold text-slate-500 dark:text-slate-400">تم استئصالها</span>
            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-emerald-100 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-400 flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-1.5 sm:gap-2">
            <span className="text-xl sm:text-3xl font-extrabold font-mono text-emerald-700 dark:text-emerald-400 tabular-nums">
              {cleanedReports}
            </span>
            <span className="text-[10px] sm:text-xs font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/70 px-1.5 py-0.2 rounded">
              {successRate}% إنجاز
            </span>
          </div>
          <p className="text-[10px] sm:text-[11px] text-slate-400 dark:text-slate-500 truncate">مواقع مطهرة بالكامل</p>
        </div>

        {/* In Progress */}
        <div className="p-3.5 sm:p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-1.5 sm:space-y-2 min-w-0">
          <div className="flex items-center justify-between">
            <span className="text-[11px] sm:text-xs font-bold text-slate-500 dark:text-slate-400">تدخلات جارية</span>
            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-amber-100 dark:bg-amber-950/70 text-amber-700 dark:text-amber-400 flex items-center justify-center shrink-0">
              <Clock className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-1.5 sm:gap-2">
            <span className="text-xl sm:text-3xl font-extrabold font-mono text-amber-600 dark:text-amber-400 tabular-nums">
              {inProgressReports}
            </span>
            <span className="text-[10px] sm:text-xs text-slate-500 dark:text-slate-400">فرق ميدانية</span>
          </div>
          <p className="text-[10px] sm:text-[11px] text-slate-400 dark:text-slate-500 truncate">شاحنات وجرافات بالميدان</p>
        </div>

        {/* Volunteers */}
        <div className="p-3.5 sm:p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-1.5 sm:space-y-2 min-w-0">
          <div className="flex items-center justify-between">
            <span className="text-[11px] sm:text-xs font-bold text-slate-500 dark:text-slate-400">المتطوعون</span>
            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-teal-100 dark:bg-teal-950/70 text-teal-700 dark:text-teal-400 flex items-center justify-center shrink-0">
              <Users className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-1.5 sm:gap-2">
            <span className="text-xl sm:text-3xl font-extrabold font-mono text-teal-700 dark:text-teal-400 tabular-nums">
              {totalVolunteers}
            </span>
            <span className="text-[10px] sm:text-xs text-slate-500 dark:text-slate-400">متطوع</span>
          </div>
          <p className="text-[10px] sm:text-[11px] text-slate-400 dark:text-slate-500 truncate">في {campaigns.length} مبادرات جمعوية</p>
        </div>

      </section>

      {/* Two Column Section: Neighborhood breakdown & Recent Activity */}
      <section aria-label="تفاصيل الأحياء ونوعية النفايات" className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
        
        {/* Neighborhood Cleanliness Index (2 Cols on lg:) */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 p-4 sm:p-6 shadow-xs space-y-4 min-w-0">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
            <div>
              <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <MapPin className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span>مؤشر النظافة حسب أحياء مدينة الوادي</span>
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                متابعة البلاغات المعالجة والمتبقية في كل قطاع حضري
              </p>
            </div>
            <button
              onClick={() => onNavigateToTab('map')}
              className="text-xs font-bold text-emerald-700 dark:text-emerald-400 hover:text-emerald-800 dark:hover:text-emerald-300 flex items-center gap-1 self-start sm:self-auto"
            >
              <span>عرض الخريطة</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-3 pt-2">
            {neighborhoodData.map(item => (
              <div key={item.name} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-800 dark:text-slate-200">{item.name}</span>
                  <div className="flex items-center gap-1.5 sm:gap-2 text-slate-500 dark:text-slate-400 font-mono text-[11px] tabular-nums">
                    <span className="text-emerald-700 dark:text-emerald-400 font-bold">{item.cleaned} تم تنظيفها</span>
                    <span>/</span>
                    <span>{item.total} إجمالي</span>
                  </div>
                </div>

                <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden flex">
                  <div 
                    className="h-full bg-emerald-500 transition-all duration-500" 
                    style={{ width: `${item.rate}%` }} 
                  />
                  <div 
                    className="h-full bg-amber-400 transition-all duration-500" 
                    style={{ width: `${100 - item.rate}%` }} 
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Waste Composition Card (1 Col on lg:) */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 p-4 sm:p-6 shadow-xs space-y-4 min-w-0">
          <div>
            <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">طبيعة النفايات المرصودة</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">التصنيف حسب نوع المخلفات بمدينة الوادي</p>
          </div>

          <div className="space-y-2 pt-1">
            {Object.entries(WASTE_TYPES_CONFIG).map(([key, config]) => {
              const count = reports.filter(r => r.wasteType === key).length;
              return (
                <div 
                  key={key} 
                  className="p-2 sm:p-2.5 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/60 flex items-center justify-between text-xs"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="text-sm sm:text-base shrink-0">{config.icon}</span>
                    <span className="font-semibold text-slate-700 dark:text-slate-200 text-[11px] sm:text-xs truncate">{config.label}</span>
                  </div>
                  <span className="font-mono tabular-nums font-bold text-slate-900 dark:text-slate-100 bg-white dark:bg-slate-950 px-2 py-0.5 rounded border border-slate-200 dark:border-slate-700 text-[11px] shrink-0">
                    {count}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
            <button
              onClick={() => onNavigateToTab('associations')}
              className="w-full min-h-[42px] py-2 px-3 bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/60 dark:hover:bg-emerald-900/60 text-emerald-800 dark:text-emerald-300 font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 transition-colors"
            >
              <Users className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>مبادرات الجمعيات البيئية للتنظيف</span>
            </button>
          </div>
        </div>

      </section>

    </div>
  );
}
