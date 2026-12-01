import { useEffect, useState } from 'react';
import type { FormEvent, ReactNode } from 'react';
import { Activity, BarChart3, LogOut, RefreshCw, ShieldCheck, Truck, Users } from 'lucide-react';
import { MunicipalityPortal } from './components/MunicipalityPortal';
import { ReportDetailModal } from './components/ReportDetailModal';
import type { WasteReport } from './types';
import { fetchAdminReports, updateReport } from './lib/dataRepository';
import {
  isSupabaseConfigured,
  MUNICIPALITY_ROLES,
  requireSupabase,
  signInMunicipality,
  type MunicipalityRole,
} from './lib/supabaseClient';

const ROLE_LABELS: Record<MunicipalityRole, string> = {
  reception: 'موظف الاستقبال',
  cleanliness_manager: 'مسؤول مصلحة النظافة',
  field_manager: 'مسؤول الفرق الميدانية',
  municipality_manager: 'مسؤول البلدية',
  system_admin: 'مدير النظام',
};

function LoginScreen({ onLogin }: { onLogin: (email: string, password: string) => Promise<void> }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    setBusy(true);
    try {
      await onLogin(email.trim(), password);
    } catch (loginError) {
      setError(loginError instanceof Error ? loginError.message : 'تعذر تسجيل الدخول.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-950 flex items-center justify-center px-4 py-10" dir="rtl">
      <div className="w-full max-w-md rounded-[2rem] bg-white shadow-2xl overflow-hidden">
        <div className="bg-gradient-to-br from-emerald-700 to-emerald-950 text-white p-8">
          <div className="w-14 h-14 rounded-2xl bg-white/15 flex items-center justify-center mb-5"><ShieldCheck className="w-8 h-8" /></div>
          <p className="text-emerald-200 text-xs font-bold mb-2">APC EL OUED · NADHIF</p>
          <h1 className="text-2xl font-extrabold">بوابة العمليات البلدية</h1>
          <p className="text-sm text-emerald-100/80 mt-2 leading-6">دخول مخصص لموظفي الاستقبال ومسؤولي النظافة والفرق الميدانية.</p>
        </div>
        <form onSubmit={submit} className="p-7 space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">البريد الإلكتروني المهني</label>
            <input required type="email" value={email} onChange={e => setEmail(e.target.value)} className="w-full min-h-12 rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100" placeholder="name@eloued.dz" dir="ltr" />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">كلمة المرور</label>
            <input required type="password" value={password} onChange={e => setPassword(e.target.value)} className="w-full min-h-12 rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100" placeholder="••••••••" dir="ltr" />
          </div>
          {error && <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2.5 text-xs leading-5 text-rose-800">{error}</div>}
          <button disabled={busy || !isSupabaseConfigured} className="w-full min-h-12 rounded-xl bg-emerald-600 text-white font-bold text-sm hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed">
            {busy ? 'جارٍ التحقق...' : 'دخول آمن إلى لوحة الإدارة'}
          </button>
          {!isSupabaseConfigured && <p className="text-xs text-rose-700">إعدادات Supabase غير موجودة في نسخة الإنتاج.</p>}
        </form>
      </div>
    </main>
  );
}

export default function AdminApp() {
  const [role, setRole] = useState<MunicipalityRole | null>(null);
  const [reports, setReports] = useState<WasteReport[]>([]);
  const [selectedReport, setSelectedReport] = useState<WasteReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const loadReports = async () => {
    setRefreshing(true);
    setError(null);
    try {
      setReports(await fetchAdminReports());
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'تعذر تحميل بلاغات الإدارة.');
    } finally {
      setRefreshing(false);
      setLoading(false);
    }
  };

  const loadSession = async () => {
    if (!isSupabaseConfigured) { setLoading(false); return; }
    const client = requireSupabase();
    const { data } = await client.auth.getSession();
    if (!data.session) { setLoading(false); return; }
    const { data: currentRole } = await client.rpc('current_role');
    if (MUNICIPALITY_ROLES.includes(currentRole as MunicipalityRole)) {
      setRole(currentRole as MunicipalityRole);
      await loadReports();
    } else {
      await client.auth.signOut();
      setLoading(false);
      setError('الحساب الحالي لا يملك صلاحية دخول إدارية.');
    }
  };

  useEffect(() => { void loadSession(); }, []);

  const handleLogin = async (email: string, password: string) => {
    const result = await signInMunicipality(email, password);
    setRole(result.role);
    await loadReports();
  };

  const handleLogout = async () => {
    await requireSupabase().auth.signOut();
    setRole(null);
    setReports([]);
  };

  const handleUpdate = async (report: WasteReport) => {
    const saved = await updateReport(report);
    setReports(previous => previous.map(item => item.id === saved.id ? saved : item));
    setSelectedReport(previous => previous?.id === saved.id ? saved : previous);
    setNotice(`تم حفظ تحديث البلاغ ${saved.id} في قاعدة البيانات الرسمية.`);
    window.setTimeout(() => setNotice(null), 4500);
  };

  if (loading) return <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center" dir="rtl">جارٍ التحقق من جلسة الإدارة...</div>;
  if (!role) return <LoginScreen onLogin={handleLogin} />;

  const newCount = reports.filter(report => report.status === 'new').length;
  const activeCount = reports.filter(report => report.status === 'assigned' || report.status === 'in_progress').length;
  const cleanedCount = reports.filter(report => report.status === 'cleaned').length;

  return (
    <div className="min-h-screen bg-slate-100 text-slate-800" dir="rtl">
      <header className="sticky top-0 z-30 bg-slate-950 text-white border-b border-white/10">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-7 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-emerald-600 flex items-center justify-center"><ShieldCheck className="w-5 h-5" /></div><div><p className="font-extrabold text-sm">Nadhif Control Center</p><p className="text-[10px] text-slate-400">غرفة عمليات النظافة · الوادي</p></div></div>
          <div className="flex items-center gap-2"><span className="hidden sm:inline text-xs text-slate-300">{ROLE_LABELS[role]}</span><button onClick={() => void loadReports()} disabled={refreshing} className="p-2 rounded-xl bg-white/10 hover:bg-white/15" title="تحديث البيانات"><RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} /></button><button onClick={() => void handleLogout()} className="p-2 rounded-xl bg-white/10 hover:bg-rose-500/30" title="تسجيل الخروج"><LogOut className="w-4 h-4" /></button></div>
        </div>
      </header>
      <main className="max-w-[1600px] mx-auto px-4 sm:px-7 py-6 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4"><div><p className="text-xs font-bold text-emerald-700 mb-1">لوحة التشغيل اليومية</p><h1 className="text-2xl sm:text-3xl font-extrabold text-slate-950">إدارة البلاغات والتدخلات</h1><p className="text-sm text-slate-500 mt-2">متابعة دورة البلاغ من الاستقبال إلى الإغلاق، مع حفظ كل تحديث في السجل الرسمي.</p></div><div className="text-xs text-slate-500 bg-white border border-slate-200 rounded-xl px-3 py-2">آخر مزامنة: {new Date().toLocaleTimeString('ar-DZ')}</div></div>
        {error && <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">{error}</div>}
        {notice && <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{notice}</div>}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3"><Metric icon={<BarChart3 />} label="إجمالي البلاغات" value={reports.length} tone="slate" /><Metric icon={<Activity />} label="بلاغات جديدة" value={newCount} tone="rose" /><Metric icon={<Truck />} label="تدخلات نشطة" value={activeCount} tone="amber" /><Metric icon={<Users />} label="تمت معالجتها" value={cleanedCount} tone="emerald" /></div>
        <section className="bg-white rounded-[1.75rem] border border-slate-200 shadow-sm p-3 sm:p-5"><MunicipalityPortal reports={reports} onUpdateReport={handleUpdate} onViewReportDetails={setSelectedReport} /></section>
      </main>
      <ReportDetailModal report={selectedReport} onClose={() => setSelectedReport(null)} onConfirmReportRepeat={() => setNotice('تأكيد التكرار متاح من سجل البلاغ بعد اعتماد صلاحية المستخدم.')} />
    </div>
  );
}

function Metric({ icon, label, value, tone }: { icon: ReactNode; label: string; value: number; tone: 'slate' | 'rose' | 'amber' | 'emerald' }) {
  const colors = { slate: 'text-slate-700 bg-slate-100', rose: 'text-rose-700 bg-rose-100', amber: 'text-amber-700 bg-amber-100', emerald: 'text-emerald-700 bg-emerald-100' };
  return <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm"><div className={`w-9 h-9 rounded-xl flex items-center justify-center ${colors[tone]}`}>{icon}</div><p className="text-xs text-slate-500 mt-3">{label}</p><p className="text-2xl font-extrabold text-slate-950 mt-1">{value}</p></div>;
}
