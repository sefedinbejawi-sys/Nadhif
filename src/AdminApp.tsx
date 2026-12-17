import { useEffect, useState } from 'react';
import type { FormEvent, ReactNode } from 'react';
import {
  Activity,
  AlertCircle,
  ArrowRight,
  BarChart3,
  Eye,
  EyeOff,
  Lock,
  LogOut,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  Truck,
  User,
  Users,
} from 'lucide-react';
import { MunicipalityPortal } from './components/MunicipalityPortal';
import { ReportDetailModal } from './components/ReportDetailModal';
import { OfflineIndicator } from './components/OfflineIndicator';
import { ThemeToggleButton } from './components/ThemeToggleButton';
import type { WasteReport } from './types';
import { loadReports, resetMockData, saveReports } from './data/mockData';

const ADMIN_SESSION_KEY = 'ma_ville_propre_admin_auth';

export default function AdminApp() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    try {
      return window.sessionStorage.getItem(ADMIN_SESSION_KEY) === 'authenticated';
    } catch {
      return false;
    }
  });
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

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
    if (isAuthenticated) {
      setReports(loadReports());
    }
  }, [isAuthenticated]);

  const handleLoginSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (username.trim() === 'admin' && password === 'admin') {
      try {
        window.sessionStorage.setItem(ADMIN_SESSION_KEY, 'authenticated');
      } catch {
        // Ignore storage restrictions
      }
      setAuthError(null);
      setPassword('');
      setIsAuthenticated(true);
    } else {
      setAuthError('اسم المستخدم أو كلمة المرور غير صحيحة.');
    }
  };

  const handleLogout = () => {
    try {
      window.sessionStorage.removeItem(ADMIN_SESSION_KEY);
    } catch {
      // Ignore storage restrictions
    }
    setIsAuthenticated(false);
    setUsername('');
    setPassword('');
    setAuthError(null);
  };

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

  if (!isAuthenticated) {
    return (
      <div
        className="min-h-screen bg-slate-100 dark:bg-slate-950 text-slate-800 dark:text-slate-100 flex flex-col justify-center items-center p-4 sm:p-6 overflow-x-hidden transition-colors duration-200"
        dir="rtl"
      >
        <div className="w-full max-w-md flex justify-end mb-3">
          <ThemeToggleButton variant="header" showLabel />
        </div>
        <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-col items-center text-center space-y-3">
            <div className="w-14 h-14 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shadow-md shadow-emerald-600/20">
              <ShieldCheck className="w-7 h-7" />
            </div>
            <div className="space-y-1">
              <h1 className="text-lg sm:text-xl font-extrabold text-slate-950 dark:text-white">
                بوابة إدارة النظافة · الوادي
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                مساحة مخصصة لمصلحة النظافة والتطهير لبلدية الوادي
              </p>
            </div>
          </div>

          <form onSubmit={handleLoginSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="admin-username"
                className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1.5"
              >
                اسم المستخدم
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="admin-username"
                  type="text"
                  autoComplete="username"
                  required
                  value={username}
                  onChange={e => setUsername(e.target.value)}
                  placeholder="أدخل اسم المستخدم"
                  className="w-full min-h-[44px] pr-10 pl-3 py-2.5 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:bg-white dark:focus:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1.5"
              >
                كلمة السر
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="أدخل كلمة السر"
                  className="w-full min-h-[44px] pr-10 pl-11 py-2.5 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:bg-white dark:focus:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(prev => !prev)}
                  className="absolute left-2 top-1/2 -translate-y-1/2 p-2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-lg"
                  aria-label={showPassword ? 'إخفاء كلمة السر' : 'إظهار كلمة السر'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {authError && (
              <div
                role="alert"
                className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs font-medium flex items-center gap-2"
              >
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{authError}</span>
              </div>
            )}

            <button
              type="submit"
              className="w-full min-h-[46px] py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:scale-[0.99] text-white text-sm font-bold shadow-md shadow-emerald-700/20 transition-all"
            >
              تسجيل الدخول إلى لوحة الإدارة
            </button>
          </form>

          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-center">
            <a
              href="/"
              className="min-h-[40px] px-3 py-2 text-xs font-bold text-slate-600 dark:text-slate-300 hover:text-emerald-700 dark:hover:text-emerald-400 flex items-center gap-1.5 transition-colors"
            >
              <ArrowRight className="w-4 h-4" />
              <span>العودة إلى واجهة المواطنين</span>
            </a>
          </div>
        </div>
        <footer className="mt-6 text-center text-[11px] text-slate-500 dark:text-slate-400 space-y-1">
          <p className="font-semibold">
            تطوير و تصميم : <span className="text-emerald-600 dark:text-emerald-400 font-bold" dir="ltr">jimi web</span>
          </p>
          <p>كل الحقوق المحفوظة</p>
        </footer>
        <OfflineIndicator />
      </div>
    );
  }

  const newCount = reports.filter(report => report.status === 'new').length;
  const activeCount = reports.filter(
    report => report.status === 'assigned' || report.status === 'in_progress'
  ).length;
  const cleanedCount = reports.filter(report => report.status === 'cleaned').length;

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-950 text-slate-800 dark:text-slate-100 overflow-x-hidden transition-colors duration-200" dir="rtl">
      <header className="sticky top-0 z-30 bg-slate-950 text-white border-b border-white/10">
        <div className="max-w-[1600px] mx-auto px-3 sm:px-6 lg:px-8 min-h-[64px] py-2 flex flex-wrap items-center justify-between gap-2 sm:gap-4">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-emerald-600 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="font-extrabold text-xs sm:text-sm truncate">لوحة عمليات النظافة · الوادي</p>
              <p className="text-[10px] text-emerald-300 truncate">بيانات افتراضية تجريبية</p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 flex-wrap">
            <ThemeToggleButton variant="darkHeader" />
            <button
              type="button"
              onClick={handleReset}
              className="min-h-[38px] px-2.5 sm:px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 text-[11px] sm:text-xs font-bold flex items-center gap-1.5 whitespace-nowrap"
              title="استعادة البيانات الافتراضية"
            >
              <RotateCcw className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden sm:inline">إعادة ضبط</span>
            </button>
            <button
              type="button"
              onClick={loadLocalReports}
              disabled={refreshing}
              className="min-h-[38px] min-w-[38px] p-2 rounded-xl bg-white/10 hover:bg-white/15 flex items-center justify-center"
              title="تحديث البيانات"
              aria-label="تحديث البيانات"
            >
              <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="min-h-[38px] px-2.5 sm:px-3 py-1.5 rounded-xl bg-rose-600/80 hover:bg-rose-600 text-white text-[11px] sm:text-xs font-bold flex items-center gap-1.5 whitespace-nowrap"
              title="تسجيل الخروج من لوحة الإدارة"
            >
              <LogOut className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden sm:inline">خروج</span>
            </button>
            <a
              href="/"
              className="min-h-[38px] px-2.5 sm:px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-[11px] sm:text-xs font-bold flex items-center gap-1 whitespace-nowrap"
            >
              <ArrowRight className="w-3.5 h-3.5 shrink-0" />
              <span>المنصة الرئيسية</span>
            </a>
          </div>
        </div>
      </header>

      <main className="max-w-[1600px] mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6 space-y-5 sm:space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-3 sm:gap-4">
          <div className="min-w-0">
            <p className="text-xs font-bold text-emerald-700 dark:text-emerald-400 mb-1">لوحة التشغيل اليومية (نسخة عرض)</p>
            <h1 className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-slate-950 dark:text-white text-balance">
              إدارة البلاغات والتدخلات
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1.5 max-w-2xl">
              متابعة دورة البلاغ من الاستقبال إلى الإغلاق باستخدام البيانات الافتراضية المحفوظة محلياً.
            </p>
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-300 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 self-start lg:self-auto font-mono tabular-nums whitespace-nowrap">
            آخر تحديث: {new Date().toLocaleTimeString('ar-DZ')}
          </div>
        </div>

        {notice && (
          <div className="rounded-2xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/60 px-4 py-3 text-xs sm:text-sm text-emerald-800 dark:text-emerald-200">
            {notice}
          </div>
        )}

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
          <Metric icon={<BarChart3 className="w-4 h-4 sm:w-5 sm:h-5" />} label="إجمالي البلاغات" value={reports.length} tone="slate" />
          <Metric icon={<Activity className="w-4 h-4 sm:w-5 sm:h-5" />} label="بلاغات جديدة" value={newCount} tone="rose" />
          <Metric icon={<Truck className="w-4 h-4 sm:w-5 sm:h-5" />} label="تدخلات نشطة" value={activeCount} tone="amber" />
          <Metric icon={<Users className="w-4 h-4 sm:w-5 sm:h-5" />} label="تمت معالجتها" value={cleanedCount} tone="emerald" />
        </div>

        <section className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm p-3 sm:p-5 lg:p-6">
          <MunicipalityPortal
            reports={reports}
            onUpdateReport={handleUpdate}
            onViewReportDetails={setSelectedReport}
          />
        </section>

        <footer className="pt-4 pb-6 border-t border-slate-200 dark:border-slate-800 text-center text-xs text-slate-500 dark:text-slate-400 flex flex-col sm:flex-row items-center justify-center gap-1.5 sm:gap-3">
          <p className="font-semibold">
            تطوير و تصميم : <span className="text-emerald-600 dark:text-emerald-400 font-bold" dir="ltr">jimi web</span>
          </p>
          <span className="hidden sm:inline text-slate-400 dark:text-slate-600">·</span>
          <p>كل الحقوق المحفوظة</p>
        </footer>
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

function Metric({
  icon,
  label,
  value,
  tone,
}: {
  icon: ReactNode;
  label: string;
  value: number;
  tone: 'slate' | 'rose' | 'amber' | 'emerald';
}) {
  const colors = {
    slate: 'text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800',
    rose: 'text-rose-700 dark:text-rose-400 bg-rose-100 dark:bg-rose-950/70',
    amber: 'text-amber-700 dark:text-amber-400 bg-amber-100 dark:bg-amber-950/70',
    emerald: 'text-emerald-700 dark:text-emerald-400 bg-emerald-100 dark:bg-emerald-950/70',
  };
  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-3.5 sm:p-4 shadow-xs min-w-0">
      <div className={`w-8 h-8 sm:w-9 sm:h-9 rounded-xl flex items-center justify-center ${colors[tone]}`}>
        {icon}
      </div>
      <p className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 mt-2.5 truncate">{label}</p>
      <p className="text-xl sm:text-2xl font-extrabold font-mono tabular-nums text-slate-950 dark:text-white mt-0.5">
        {value}
      </p>
    </div>
  );
}
