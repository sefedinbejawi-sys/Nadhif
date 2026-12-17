import { useState } from 'react';
import { 
  Search, 
  Clock, 
  CheckCircle2, 
  MapPin, 
  Truck, 
  ShieldCheck, 
  AlertTriangle, 
  FileText, 
  ChevronRight,
  Eye,
  Plus
} from 'lucide-react';
import { WasteReport } from '../types';
import { STATUS_CONFIG, WASTE_TYPES_CONFIG } from '../data/mockData';

interface CitizenTrackerProps {
  reports: WasteReport[];
  myReportedIds: string[];
  onSelectReport: (report: WasteReport) => void;
  onOpenReportModal: () => void;
}

export function CitizenTracker({
  reports,
  myReportedIds,
  onSelectReport,
  onOpenReportModal,
}: CitizenTrackerProps) {
  const [searchInput, setSearchInput] = useState<string>('');
  const [searchedReport, setSearchedReport] = useState<WasteReport | null>(null);
  const [hasSearched, setHasSearched] = useState(false);

  // My saved reports from local storage
  const myReports = reports.filter(r => myReportedIds.includes(r.id));

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchInput.trim()) return;

    const term = searchInput.trim().toUpperCase();
    const found = reports.find(r => r.id.toUpperCase() === term || r.id.toUpperCase().includes(term));
    setSearchedReport(found || null);
    setHasSearched(true);
  };

  const getTimelineSteps = (report: WasteReport) => {
    const isCleaned = report.status === 'cleaned';
    const isInProgress = report.status === 'in_progress' || isCleaned;
    const isAssigned = report.status === 'assigned' || isInProgress || isCleaned;

    return [
      {
        title: 'تسجيل البلاغ بالمنصة',
        desc: `تم توثيق النقطة السوداء بـ ${report.neighborhood}`,
        date: new Date(report.createdAt).toLocaleDateString('ar-DZ'),
        active: true,
        completed: true,
      },
      {
        title: 'معاينة وتدقيق مصلحة النظافة',
        desc: 'تم فحص البلاغ وتحديد نوع الردم والمعدات المطلوبة',
        date: isAssigned ? 'تم التدقيق' : 'قيد المعاينة',
        active: isAssigned,
        completed: isAssigned,
      },
      {
        title: 'تعيين الفرقة وتوجيه الشاحنات',
        desc: report.assignedTeam ? `الفرقة: ${report.assignedTeam}` : 'بانتظار تخصيص شاحنة الدك',
        date: isInProgress ? 'تم التعيين' : 'في الانتظار',
        active: isInProgress,
        completed: isInProgress,
      },
      {
        title: 'تنظيف وتطهير الموقع واستئصال النقطة',
        desc: isCleaned ? (report.cleanNotes || 'تم استئصال النقطة السوداء وتطهير المكان') : 'جاري التدخل الميداني',
        date: isCleaned ? (report.cleanedDate ? new Date(report.cleanedDate).toLocaleDateString('ar-DZ') : 'تم بنجاح') : 'قيد الإنجاز',
        active: isCleaned,
        completed: isCleaned,
      },
    ];
  };

  return (
    <div className="space-y-6 sm:space-y-8 animate-in fade-in duration-200">
      
      {/* Search Header (Responsive Box) */}
      <div className="p-5 sm:p-8 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs text-center max-w-2xl mx-auto space-y-4">
        <div className="w-12 h-12 rounded-2xl bg-emerald-100 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-400 flex items-center justify-center mx-auto">
          <Search className="w-6 h-6" />
        </div>

        <div className="space-y-1">
          <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">متابعة مسار معالجة البلاغ</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed max-w-md mx-auto">
            أدخل رقم تتبع البلاغ (مثل <span className="font-mono font-bold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded">OUE-2026-001</span>) لمشاهدة سجل التدخلات الميدانية لبلدية الوادي.
          </p>
        </div>

        <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-2 max-w-md mx-auto">
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="أدخل رقم البلاغ (مثال: OUE-2026-001)..."
            className="flex-1 min-h-[44px] px-4 py-2.5 text-xs sm:text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-mono focus:bg-white dark:focus:bg-slate-800 focus:ring-2 focus:ring-emerald-500 text-slate-900 dark:text-white placeholder:text-slate-400"
          />
          <button
            type="submit"
            className="min-h-[44px] px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm rounded-xl shadow-xs transition-colors shrink-0"
          >
            بحث ومتابعة
          </button>
        </form>
      </div>

      {/* Searched Report Result */}
      {hasSearched && (
        <div className="max-w-2xl mx-auto">
          {searchedReport ? (
            <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-md p-5 sm:p-6 space-y-4 sm:space-y-5 animate-in fade-in duration-200">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
                <div className="flex items-center gap-2">
                  <span className="font-mono font-bold text-xs sm:text-sm bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 px-2.5 py-1 rounded-lg">
                    {searchedReport.id}
                  </span>
                  <span className={`text-[10px] sm:text-xs font-bold px-2.5 py-0.5 rounded-full border ${STATUS_CONFIG[searchedReport.status]?.badgeColor}`}>
                    {STATUS_CONFIG[searchedReport.status]?.label}
                  </span>
                </div>
                <button
                  onClick={() => onSelectReport(searchedReport)}
                  className="text-xs font-bold text-emerald-700 dark:text-emerald-400 hover:text-emerald-800 dark:hover:text-emerald-300 flex items-center gap-1"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>معاينة التفاصيل والصور</span>
                </button>
              </div>

              <div>
                <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white leading-snug">{searchedReport.title}</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <span>{searchedReport.neighborhood} · {searchedReport.address}</span>
                </p>
              </div>

              {/* Progress Timeline */}
              <div className="space-y-4 pt-2">
                <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300">مراحل التدخل الميداني لبلدية الوادي:</h4>
                <div className="relative border-r-2 border-slate-200 dark:border-slate-700 mr-3 space-y-5 sm:space-y-6">
                  {getTimelineSteps(searchedReport).map((step, idx) => (
                    <div key={idx} className="relative pr-5 sm:pr-6">
                      <div className={`absolute -right-[9px] top-1 w-4 h-4 rounded-full border-2 border-white dark:border-slate-900 flex items-center justify-center ${
                        step.completed ? 'bg-emerald-600 ring-2 ring-emerald-200 dark:ring-emerald-900' : 'bg-slate-300 dark:bg-slate-700'
                      }`}>
                        {step.completed && <CheckCircle2 className="w-2.5 h-2.5 text-white" />}
                      </div>

                      <div className="space-y-0.5">
                        <div className="flex flex-wrap items-center justify-between gap-1 text-xs">
                          <span className={`font-bold ${step.completed ? 'text-slate-900 dark:text-white' : 'text-slate-500 dark:text-slate-400'}`}>
                            {step.title}
                          </span>
                          <span className="text-[10px] text-slate-400 font-mono tabular-nums">{step.date}</span>
                        </div>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                          {step.desc}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          ) : (
            <div className="p-8 text-center bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 space-y-2">
              <AlertTriangle className="w-8 h-8 text-amber-500 mx-auto" />
              <h4 className="text-sm font-bold text-slate-800 dark:text-white">لم يتم العثور على بلاغ بهذا الرقم</h4>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                تأكد من كتابة الرقم بالشكل الصحيح مثل OUE-2026-001 أو راجع قائمة بلاغاتك أدناه.
              </p>
            </div>
          )}
        </div>
      )}

      {/* Citizen's Saved Reports List */}
      <div className="max-w-4xl mx-auto space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <FileText className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>بلاغاتي المسجلة على هذا الجهاز</span>
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              قائمة البلاغات التي قمت بتقديمها لمتابعة تحرك شاحنات البلدية لحظة بلحظة
            </p>
          </div>

          <button
            onClick={onOpenReportModal}
            className="min-h-[40px] px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-xs transition-colors flex items-center gap-1.5 self-start sm:self-auto"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>إبلاغ جديد</span>
          </button>
        </div>

        {myReports.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
            {myReports.map(report => (
              <div 
                key={report.id}
                onClick={() => onSelectReport(report)}
                className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 hover:border-emerald-300 dark:hover:border-emerald-700 hover:shadow-md transition-all cursor-pointer space-y-3 flex flex-col justify-between min-w-0"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-bold text-xs bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 px-2 py-0.5 rounded">
                      {report.id}
                    </span>
                    <span className={`text-[10px] sm:text-[11px] font-bold px-2 py-0.5 rounded-full border ${STATUS_CONFIG[report.status]?.badgeColor}`}>
                      {STATUS_CONFIG[report.status]?.label}
                    </span>
                  </div>

                  <h4 className="text-xs font-bold text-slate-900 dark:text-white mt-2 leading-snug">
                    {report.title}
                  </h4>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    <span>{report.neighborhood}</span>
                  </p>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-400">
                  <span className="font-mono tabular-nums">{new Date(report.createdAt).toLocaleDateString('ar-DZ')}</span>
                  <span className="text-emerald-700 dark:text-emerald-400 font-bold flex items-center gap-0.5">
                    تفاصيل البلاغ
                    <ChevronRight className="w-3 h-3 rtl:rotate-180" />
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-8 text-center bg-white dark:bg-slate-900 rounded-2xl border border-dashed border-slate-200 dark:border-slate-700 space-y-2">
            <p className="text-xs text-slate-500 dark:text-slate-400">لم تقم بإرسال أي بلاغ بعد من هذا المتصفح.</p>
            <button
              onClick={onOpenReportModal}
              className="text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline"
            >
              انقر هنا لتقديم أول بلاغ عن نقطة سوداء
            </button>
          </div>
        )}
      </div>

    </div>
  );
}
