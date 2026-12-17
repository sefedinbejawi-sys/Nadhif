import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { Activity, ArrowRight, BarChart3, RefreshCw, ShieldCheck, Truck, Users } from 'lucide-react';
import { MunicipalityPortal } from './components/MunicipalityPortal';
import { ReportDetailModal } from './components/ReportDetailModal';
import { OfflineIndicator } from './components/OfflineIndicator';
import type { WasteReport } from './types';
import { loadReports, resetMockData, saveReports } from './data/mockData';

export default function AdminApp() {
  const [reports, setReports] = useState<WasteReport[]>([]);
  const [selectedReport, setSelectedReport] = useState<WasteReport | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const loadLocalReports = () => {
    setRefreshing(true);
    setReports(loadReports());
    window.setTimeout(() => setRefreshing(false), 250);
  };

  useEffect(() => {
    setReports(loadReports());
  }, []);

  const handleUpdate = async (updatedReport: WasteReport) => {
    const updated = reports.map(item => (item.id === updatedReport.id ? updatedReport : item));
    setReports(updated);
    saveReports(updated);
    setSelectedReport(previous => (previous?.id === updatedReport.id ? updatedReport : previous));
    setNotice(`تم حفظ تحديث البلاغ ${updatedReport.id} محلياً في الوضع التجريبي.`);
    window.setTimeout(() => setNotice(null), 4000);
  };

  const handleReset = () => {
    resetMockData();
    setReports(loadReports());
    setNotice('تمت استعادة البيانات الافتراضية بنجاح.');
    window.setTimeout(() => setNotice(null), 3500);
  };

  const newCount = reports.filter(report => report.status === 'new').length;
  const activeCount = reports.filter(report => report.status === 'assigned' || report.status === 'in_progress').length;
  const cleanedCount = reports.filter(report => report.status === 'cleaned').length;

  return (
    <div className="min-h-screen bg-slate-100 text-slate-800" dir="rtl">
      <header className="sticky top-0 z-30 bg-slate-950 text-white border-b border-white/10">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-7 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-600 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <p className="font-extrabold text-sm">لوحة عمليات النظافة · الوادي</p>
              <p className="text-[10px] text-emerald-300">بيانات افتراضية تجريبية (بدون قاعدة بيانات)</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleReset}
              className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-bold"
            >
              إعادة ضبط
            </button>
            <button
              onClick={loadLocalReports}
              disabled={refreshing}
              className="p-2 rounded-xl bg-white/10 hover:bg-white/15"
              title="تحديث البيانات"
            >
              <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
            </button>
            <a
              href="/"
              className="px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-xs font-bold flex items-center gap-1"
            >
              <ArrowRight className="w-3.5 h-3.5" />
              <span>المنصة الرئيسية</span>
            </a>
          </div>
        </div>
      </header>
      <main className="max-w-[1600px] mx-auto px-4 sm:px-7 py-6 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold text-emerald-700 mb-1">لوحة التشغيل اليومية (نسخة عرض)</p>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-950">إدارة البلاغات والتدخلات</h1>
            <p className="text-sm text-slate-500 mt-2">
              متابعة دورة البلاغ من الاستقبال إلى الإغلاق باستخدام البيانات الافتراضية المحفوظة محلياً.
            </p>
          </div>
          <div className="text-xs text-slate-500 bg-white border border-slate-200 rounded-xl px-3 py-2">
            آخر تحديث: {new Date().toLocaleTimeString('ar-DZ')}
          </div>
        </div>
        {notice && (
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
            {notice}
          </div>
        )}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <Metric icon={<BarChart3 />} label="إجمالي البلاغات" value={reports.length} tone="slate" />
          <Metric icon={<Activity />} label="بلاغات جديدة" value={newCount} tone="rose" />
          <Metric icon={<Truck />} label="تدخلات نشطة" value={activeCount} tone="amber" />
          <Metric icon={<Users />} label="تمت معالجتها" value={cleanedCount} tone="emerald" />
        </div>
        <section className="bg-white rounded-[1.75rem] border border-slate-200 shadow-sm p-3 sm:p-5">
          <MunicipalityPortal
            reports={reports}
            onUpdateReport={handleUpdate}
            onViewReportDetails={setSelectedReport}
          />
        </section>
      </main>
      <ReportDetailModal
        report={selectedReport}
        onClose={() => setSelectedReport(null)}
        onConfirmReportRepeat={reportId => {
          const updated = reports.map(item =>
            item.id === reportId ? { ...item, repeatCount: item.repeatCount + 1 } : item
          );
          setReports(updated);
          saveReports(updated);
        }}
      />
      <OfflineIndicator />
    </div>
  );
}

function Metric({ icon, label, value, tone }: { icon: ReactNode; label: string; value: number; tone: 'slate' | 'rose' | 'amber' | 'emerald' }) {
  const colors = { slate: 'text-slate-700 bg-slate-100', rose: 'text-rose-700 bg-rose-100', amber: 'text-amber-700 bg-amber-100', emerald: 'text-emerald-700 bg-emerald-100' };
  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
      <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${colors[tone]}`}>{icon}</div>
      <p className="text-xs text-slate-500 mt-3">{label}</p>
      <p className="text-2xl font-extrabold text-slate-950 mt-1">{value}</p>
    </div>
  );
}
