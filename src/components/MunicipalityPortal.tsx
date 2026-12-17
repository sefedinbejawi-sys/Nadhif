import { useRef, useState } from 'react';
import { 
  ShieldCheck, 
  Truck, 
  AlertCircle, 
  Filter, 
  Download, 
  Edit3, 
  Eye, 
  Camera, 
  Save, 
  Search, 
  X,
  MapPin,
  Calendar,
  Layers,
  ArrowUpDown
} from 'lucide-react';
import { WasteReport, ReportStatus } from '../types';
import { STATUS_CONFIG, WASTE_TYPES_CONFIG, NEIGHBORHOODS, cleanAfter } from '../data/mockData';

interface MunicipalityPortalProps {
  reports: WasteReport[];
  onUpdateReport: (updatedReport: WasteReport) => void | Promise<void>;
  onViewReportDetails: (report: WasteReport) => void;
}

const MUNICIPAL_TEAMS = [
  'شاحنة الدك رقم 01 (الشاحنة الرئيسية)',
  'شاحنة الدك رقم 02 (الأحياء الشرقية)',
  'جرافة البلدية الكبيرة رقم 03 (للردوم والكتل)',
  'شاحنة البلدية المسطحة رقم 05 (الأثاث والخردة)',
  'فرقة النظافة اليدوية والكنس (حي تكسبت والأصنام)',
  'فرقة التدخل الاستعجالي المشترك (النظافة + الحماية المدنية)',
];

export function MunicipalityPortal({
  reports,
  onUpdateReport,
  onViewReportDetails,
}: MunicipalityPortalProps) {
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterHood, setFilterHood] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Editing state
  const [editingReport, setEditingReport] = useState<WasteReport | null>(null);
  const [newStatus, setNewStatus] = useState<ReportStatus>('in_progress');
  const [assignedTeam, setAssignedTeam] = useState<string>(MUNICIPAL_TEAMS[0]);
  const [priority, setPriority] = useState<'normal' | 'high' | 'urgent'>('high');
  const [cleanNotes, setCleanNotes] = useState<string>('');
  const [beforeEvidence, setBeforeEvidence] = useState<string>('');
  const [afterEvidence, setAfterEvidence] = useState<string>('');
  const [evidenceError, setEvidenceError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const beforeInputRef = useRef<HTMLInputElement>(null);
  const afterInputRef = useRef<HTMLInputElement>(null);

  // Filtered reports
  const filtered = reports.filter(r => {
    if (filterStatus !== 'all' && r.status !== filterStatus) return false;
    if (filterHood !== 'all' && r.neighborhood !== filterHood) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchId = r.id.toLowerCase().includes(q);
      const matchTitle = r.title.toLowerCase().includes(q);
      const matchDesc = r.description.toLowerCase().includes(q);
      const matchAddr = r.address.toLowerCase().includes(q);
      if (!matchId && !matchTitle && !matchDesc && !matchAddr) return false;
    }
    return true;
  });

  const newCount = reports.filter(r => r.status === 'new').length;
  const inProgressCount = reports.filter(r => r.status === 'in_progress' || r.status === 'assigned').length;
  const cleanedCount = reports.filter(r => r.status === 'cleaned').length;

  const handleStartEdit = (report: WasteReport) => {
    setEditingReport(report);
    setNewStatus(report.status);
    setAssignedTeam(report.assignedTeam || MUNICIPAL_TEAMS[0]);
    setPriority(report.priority || 'normal');
    setCleanNotes(report.cleanNotes || '');
    setBeforeEvidence('');
    setAfterEvidence('');
    setEvidenceError(null);
  };

  const handleEvidenceFile = (event: React.ChangeEvent<HTMLInputElement>, type: 'before' | 'after') => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setEvidenceError('يرجى اختيار صورة JPG أو PNG أو WebP.');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setEvidenceError('حجم الصورة يتجاوز 10 ميغابايت.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        if (type === 'before') setBeforeEvidence(reader.result);
        else {
          setAfterEvidence(reader.result);
        }
        setEvidenceError(null);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingReport) return;

    setEvidenceError(null);
    setIsSaving(true);
    try {
      const updatedBefore = beforeEvidence || editingReport.photoBefore;
      const updatedAfter =
        newStatus === 'cleaned'
          ? afterEvidence || editingReport.photoAfter || cleanAfter
          : afterEvidence || editingReport.photoAfter;

      const updated: WasteReport = {
        ...editingReport,
        status: newStatus,
        assignedTeam,
        priority,
        cleanNotes:
          cleanNotes.trim() ||
          (newStatus === 'cleaned'
            ? 'تم رفع النفايات وتطهير النقطة السوداء بالكامل بواسطة شاحنات البلدية.'
            : editingReport.cleanNotes),
        photoBefore: updatedBefore,
        photoAfter: updatedAfter,
        cleanedDate: newStatus === 'cleaned' ? new Date().toISOString() : editingReport.cleanedDate,
        updatedAt: new Date().toISOString(),
      };

      await onUpdateReport(updated);
      setEditingReport(null);
    } catch (saveError) {
      setEvidenceError(saveError instanceof Error ? saveError.message : 'تعذر حفظ توثيق التدخل.');
    } finally {
      setIsSaving(false);
    }
  };

  // Export CSV
  const handleExportCSV = () => {
    const headers = ['رقم البلاغ', 'العنوان', 'الحي', 'نوع النفايات', 'الحالة', 'الفرقة المعينة', 'تاريخ الإبلاغ'];
    const rows = filtered.map(r => [
      r.id,
      `"${r.title.replace(/"/g, '""')}"`,
      r.neighborhood,
      WASTE_TYPES_CONFIG[r.wasteType]?.label || r.wasteType,
      STATUS_CONFIG[r.status]?.label || r.status,
      r.assignedTeam || 'غير معين',
      r.createdAt,
    ]);

    const csvContent = '\uFEFF' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `تقارير_نظافة_بلدية_الوادي_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      
      {/* Official Municipality Banner with Responsive Layout */}
      <div className="p-5 sm:p-7 bg-slate-900 text-white rounded-3xl border border-slate-800 shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start sm:items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-emerald-600 flex items-center justify-center text-white shadow-md shrink-0">
            <ShieldCheck className="w-6 h-6 sm:w-7 sm:h-7" />
          </div>
          <div className="space-y-0.5">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base sm:text-lg font-bold">مصلحة النظافة والتطهير والمحيط</h2>
              <span className="text-[10px] bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-2 py-0.5 rounded font-mono">
                APC EL OUED
              </span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed max-w-xl">
              إدارة التدخلات الميدانية لبلدية الوادي: تعيين الشاحنات، تحديث مراحل التنظيف، وتوثيق استئصال النقاط السوداء.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-start md:self-auto shrink-0">
          <button
            onClick={handleExportCSV}
            className="min-h-[40px] px-3.5 py-2 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors border border-white/10"
            title="تصدير جدول البلاغات كملف Excel/CSV"
          >
            <Download className="w-4 h-4" />
            <span>تصدير تقرير CSV</span>
          </button>
        </div>
      </div>

      {/* Quick Responsive Status Counters */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 sm:gap-4">
        <div className="p-3.5 sm:p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
          <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400">إجمالي البلاغات</p>
          <p className="text-xl sm:text-2xl font-mono font-extrabold text-slate-900 dark:text-white mt-1">{reports.length}</p>
        </div>

        <div className="p-3.5 sm:p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
          <p className="text-[11px] font-bold text-rose-600 dark:text-rose-400">جديد (قيد التدقيق)</p>
          <p className="text-xl sm:text-2xl font-mono font-extrabold text-rose-600 dark:text-rose-400 mt-1">{newCount}</p>
        </div>

        <div className="p-3.5 sm:p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
          <p className="text-[11px] font-bold text-amber-600 dark:text-amber-400">قيد التدخل الميداني</p>
          <p className="text-xl sm:text-2xl font-mono font-extrabold text-amber-600 dark:text-amber-400 mt-1">{inProgressCount}</p>
        </div>

        <div className="p-3.5 sm:p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
          <p className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400">تم القضاء عليها</p>
          <p className="text-xl sm:text-2xl font-mono font-extrabold text-emerald-600 dark:text-emerald-400 mt-1">{cleanedCount}</p>
        </div>
      </div>

      {/* Filter and Search Bar (Fully Responsive Grid) */}
      <div className="p-3.5 sm:p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 flex-1 max-w-3xl">
          {/* Search Input */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 absolute right-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="بحث بالرقم أو الحي..."
              className="w-full min-h-[40px] pl-3 pr-8 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:bg-white dark:focus:bg-slate-800 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            />
          </div>

          {/* Status Filter */}
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="w-full min-h-[40px] px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-700 dark:text-slate-200 font-medium"
          >
            <option value="all">كل الحالات ({reports.length})</option>
            <option value="new">جديد (قيد التدقيق)</option>
            <option value="assigned">تم التعيين</option>
            <option value="in_progress">قيد التدخل الميداني</option>
            <option value="cleaned">تم التنظيف</option>
          </select>

          {/* Neighborhood Filter */}
          <select
            value={filterHood}
            onChange={(e) => setFilterHood(e.target.value)}
            className="w-full min-h-[40px] px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-700 dark:text-slate-200 font-medium"
          >
            <option value="all">كل أحياء الوادي</option>
            {NEIGHBORHOODS.map(h => (
              <option key={h} value={h}>{h}</option>
            ))}
          </select>
        </div>

        <div className="text-xs text-slate-500 dark:text-slate-400 font-medium text-left md:text-right shrink-0">
          المعروض: <strong className="text-slate-800 dark:text-slate-200">{filtered.length}</strong> من إجمالي <strong className="text-slate-800 dark:text-slate-200">{reports.length}</strong>
        </div>
      </div>

      {/* Adaptive Display: 1-col Mobile & 2-col Tablet Cards (< lg), Full Table for Desktop (>= lg) */}
      
      {/* 1. Mobile & Tablet Cards (< lg) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:hidden gap-3">
        {filtered.map(report => (
          <div 
            key={report.id}
            className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-3"
          >
            <div className="flex items-center justify-between">
              <span className="font-mono font-bold text-xs bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 px-2 py-0.5 rounded">
                {report.id}
              </span>
              <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${STATUS_CONFIG[report.status]?.badgeColor}`}>
                {STATUS_CONFIG[report.status]?.label}
              </span>
            </div>

            <div>
              <h4 className="text-xs font-bold text-slate-900 dark:text-white leading-snug">{report.title}</h4>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 flex items-center gap-1">
                <MapPin className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                <span>{report.neighborhood} · {report.address}</span>
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2 text-[11px] p-2.5 bg-slate-50 dark:bg-slate-800/70 rounded-xl border border-slate-100 dark:border-slate-800">
              <div>
                <span className="text-slate-400 dark:text-slate-500 block text-[10px]">نوع النفايات:</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200 truncate block">
                  {WASTE_TYPES_CONFIG[report.wasteType]?.label}
                </span>
              </div>
              <div>
                <span className="text-slate-400 dark:text-slate-500 block text-[10px]">الفريق المكلف:</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200 truncate block">
                  {report.assignedTeam || 'بانتظار التعيين'}
                </span>
              </div>
            </div>

            {/* Mobile Actions */}
            <div className="flex items-center gap-2 pt-1">
              <button
                onClick={() => onViewReportDetails(report)}
                className="flex-1 min-h-[40px] px-3 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>معاينة</span>
              </button>
              <button
                onClick={() => handleStartEdit(report)}
                className="flex-1 min-h-[40px] px-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 shadow-xs transition-colors"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>تحديث الحالة</span>
              </button>
            </div>
          </div>
        ))}

        {filtered.length === 0 && (
          <div className="md:col-span-2 p-8 text-center bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 text-slate-400 dark:text-slate-500 text-xs">
            لا توجد بلاغات مطابقة لخيارات البحث المحددة.
          </div>
        )}
      </div>

      {/* 2. Desktop Table (>= lg) */}
      <div className="hidden lg:block bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-right text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 font-bold">
              <tr>
                <th className="p-3.5">الرقم</th>
                <th className="p-3.5">الموقع والحي</th>
                <th className="p-3.5">النوع والخطورة</th>
                <th className="p-3.5">الحالة</th>
                <th className="p-3.5">الفريق المعين</th>
                <th className="p-3.5">التاريخ</th>
                <th className="p-3.5 text-center">الإجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filtered.map(report => (
                <tr key={report.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors">
                  <td className="p-3.5 font-mono font-bold text-slate-800 dark:text-slate-200">
                    {report.id}
                  </td>

                  <td className="p-3.5">
                    <p className="font-bold text-slate-900 dark:text-white">{report.neighborhood}</p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate max-w-[200px]">{report.address}</p>
                  </td>

                  <td className="p-3.5">
                    <p className="font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1">
                      <span>{WASTE_TYPES_CONFIG[report.wasteType]?.icon}</span>
                      <span>{WASTE_TYPES_CONFIG[report.wasteType]?.label}</span>
                    </p>
                    <span className="text-[10px] text-rose-600 dark:text-rose-400 font-bold">
                      {report.severity === 'critical' ? 'أولوية قصوى' : report.severity === 'high' ? 'أولوية عاجلة' : 'عادي'}
                    </span>
                  </td>

                  <td className="p-3.5">
                    <span className={`inline-block px-2.5 py-0.5 rounded-full font-bold border text-[11px] ${STATUS_CONFIG[report.status]?.badgeColor}`}>
                      {STATUS_CONFIG[report.status]?.label}
                    </span>
                  </td>

                  <td className="p-3.5">
                    {report.assignedTeam ? (
                      <div className="flex items-center gap-1 text-[11px] font-medium text-slate-700 dark:text-slate-300">
                        <Truck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                        <span className="truncate max-w-[170px]">{report.assignedTeam}</span>
                      </div>
                    ) : (
                      <span className="text-slate-400 dark:text-slate-500 text-[11px]">لم يُعيّن بعد</span>
                    )}
                  </td>

                  <td className="p-3.5 text-slate-500 dark:text-slate-400 text-[11px] font-mono whitespace-nowrap">
                    {new Date(report.createdAt).toLocaleDateString('ar-DZ')}
                  </td>

                  <td className="p-3.5 text-center whitespace-nowrap">
                    <div className="flex items-center justify-center gap-1.5">
                      <button
                        onClick={() => onViewReportDetails(report)}
                        className="p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                        title="معاينة البلاغ والصور"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleStartEdit(report)}
                        className="px-2.5 py-1.5 bg-emerald-50 dark:bg-emerald-950/70 hover:bg-emerald-100 dark:hover:bg-emerald-900 text-emerald-800 dark:text-emerald-300 rounded-xl font-bold text-xs flex items-center gap-1 transition-colors"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>تحديث</span>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-slate-400 dark:text-slate-500">
                    لا توجد بلاغات تطابق معايير التصفية المحددة.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Action / Update Status Modal */}
      {editingReport && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/60 backdrop-blur-sm overflow-y-auto">
          <div 
            className="relative w-full max-w-lg bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-100 dark:border-slate-800 overflow-hidden my-auto max-h-[90dvh] flex flex-col animate-in fade-in zoom-in-95 duration-200"
            dir="rtl"
          >
            <div className="px-5 sm:px-6 py-4 bg-slate-50 dark:bg-slate-800/80 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400 flex items-center justify-center">
                  <Truck className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    تحديث مسار التدخل: {editingReport.id}
                  </h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate max-w-[200px] sm:max-w-xs">{editingReport.neighborhood} · {editingReport.address}</p>
                </div>
              </div>

              <button 
                onClick={() => setEditingReport(null)}
                className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-xl"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="p-5 sm:p-6 space-y-4 overflow-y-auto flex-1">
              
              {/* New Status */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1.5">
                  تعديل حالة التدخل *
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setNewStatus('in_progress')}
                    className={`min-h-[42px] py-2 px-3 text-xs rounded-xl border text-right transition-all flex items-center gap-2 ${
                      newStatus === 'in_progress'
                        ? 'bg-amber-50 dark:bg-amber-950/60 border-amber-500 dark:border-amber-600 text-amber-900 dark:text-amber-300 font-bold'
                        : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-500 shrink-0"></span>
                    <span>التدخل جاري ميدانياً</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setNewStatus('cleaned')}
                    className={`min-h-[42px] py-2 px-3 text-xs rounded-xl border text-right transition-all flex items-center gap-2 ${
                      newStatus === 'cleaned'
                        ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-500 dark:border-emerald-600 text-emerald-900 dark:text-emerald-300 font-bold'
                        : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shrink-0"></span>
                    <span>تم التنظيف واستئصال النقطة</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setNewStatus('assigned')}
                    className={`min-h-[42px] py-2 px-3 text-xs rounded-xl border text-right transition-all flex items-center gap-2 ${
                      newStatus === 'assigned'
                        ? 'bg-sky-50 dark:bg-sky-950/60 border-sky-500 dark:border-sky-600 text-sky-900 dark:text-sky-300 font-bold'
                        : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    <span className="w-2.5 h-2.5 rounded-full bg-sky-500 shrink-0"></span>
                    <span>تم تعيين الفرقة (مجدولة)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setNewStatus('rejected')}
                    className={`min-h-[42px] py-2 px-3 text-xs rounded-xl border text-right transition-all flex items-center gap-2 ${
                      newStatus === 'rejected'
                        ? 'bg-slate-100 dark:bg-slate-800 border-slate-400 dark:border-slate-600 text-slate-800 dark:text-slate-200 font-bold'
                        : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    <span className="w-2.5 h-2.5 rounded-full bg-slate-400 shrink-0"></span>
                    <span>إلغاء / بلاغ مكرر</span>
                  </button>
                </div>
              </div>

              {/* Assign Team / Equipment */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                  تعيين شاحنة أو فرقة التدخل
                </label>
                <select
                  value={assignedTeam}
                  onChange={(e) => setAssignedTeam(e.target.value)}
                  className="w-full min-h-[40px] px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-800 dark:text-slate-100 font-medium"
                >
                  {MUNICIPAL_TEAMS.map(team => (
                    <option key={team} value={team}>{team}</option>
                  ))}
                </select>
              </div>

              {/* Priority */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                  درجة الأولوية البلدية
                </label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setPriority('normal')}
                    className={`min-h-[38px] py-1.5 px-3 text-xs rounded-xl border text-center transition-colors ${
                      priority === 'normal'
                        ? 'bg-slate-800 dark:bg-slate-700 text-white border-slate-800 dark:border-slate-600 font-bold'
                        : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    عادية
                  </button>
                  <button
                    type="button"
                    onClick={() => setPriority('high')}
                    className={`min-h-[38px] py-1.5 px-3 text-xs rounded-xl border text-center transition-colors ${
                      priority === 'high'
                        ? 'bg-amber-600 text-white border-amber-600 font-bold'
                        : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    عاجلة
                  </button>
                  <button
                    type="button"
                    onClick={() => setPriority('urgent')}
                    className={`min-h-[38px] py-1.5 px-3 text-xs rounded-xl border text-center transition-colors ${
                      priority === 'urgent'
                        ? 'bg-rose-600 text-white border-rose-600 font-bold'
                        : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    قصوى
                  </button>
                </div>
              </div>

              {/* Field evidence: before and after intervention photos */}
              {(newStatus === 'in_progress' || newStatus === 'cleaned') && (
                <div className="p-3.5 bg-emerald-50 dark:bg-emerald-950/40 rounded-2xl border border-emerald-200 dark:border-emerald-800 space-y-3">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-900 dark:text-emerald-300">
                    <Camera className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    <span>توثيق التدخل من طرف رئيس الفرقة:</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <EvidencePicker
                      label="صورة قبل التدخل"
                      value={beforeEvidence || editingReport.photoBefore}
                      onClick={() => beforeInputRef.current?.click()}
                    />
                    <EvidencePicker
                      label="صورة بعد التدخل"
                      value={afterEvidence || editingReport.photoAfter}
                      onClick={() => afterInputRef.current?.click()}
                      required={newStatus === 'cleaned'}
                    />
                  </div>

                  <input ref={beforeInputRef} type="file" accept="image/jpeg,image/png,image/webp" capture="environment" className="hidden" onChange={event => handleEvidenceFile(event, 'before')} />
                  <input ref={afterInputRef} type="file" accept="image/jpeg,image/png,image/webp" capture="environment" className="hidden" onChange={event => handleEvidenceFile(event, 'after')} />

                  <div>
                    <label className="block text-[11px] font-bold text-emerald-800 dark:text-emerald-300 mb-1">
                      محضر التدخل الميداني
                    </label>
                    <textarea
                      value={cleanNotes}
                      onChange={(e) => setCleanNotes(e.target.value)}
                      placeholder="مثال: تم إرسال شاحنة الدك وجرافة البلدية، ورفع 3 أطنان من الردم والقمامة وكنس المكان بالكامل."
                      rows={2}
                      className="w-full px-3 py-2 text-xs bg-white dark:bg-slate-800 border border-emerald-300 dark:border-emerald-800 rounded-xl resize-none text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>

                  {evidenceError && <div className="rounded-xl border border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/60 px-3 py-2 text-[11px] text-rose-800 dark:text-rose-300" role="alert">{evidenceError}</div>}
                </div>
              )}

              {/* Save CTA */}
              <div className="pt-2 flex items-center justify-end gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setEditingReport(null)}
                  className="min-h-[40px] px-4 py-2 text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="min-h-[40px] px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-md flex items-center gap-1.5"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{isSaving ? 'جارٍ رفع الصور وحفظ التحديث...' : 'حفظ التحديث'}</span>
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}

function EvidencePicker({
  label,
  value,
  onClick,
  required = false,
}: {
  label: string;
  value?: string;
  onClick: () => void;
  required?: boolean;
}) {
  return (
    <button type="button" onClick={onClick} className="relative overflow-hidden min-h-[116px] rounded-xl border border-emerald-200 dark:border-emerald-800 bg-white dark:bg-slate-800 text-right hover:border-emerald-500 transition-colors">
      {value ? <img src={value} alt={label} className="absolute inset-0 w-full h-full object-cover" /> : <div className="absolute inset-0 flex flex-col items-center justify-center gap-1 text-emerald-700 dark:text-emerald-400"><Camera className="w-6 h-6" /><span className="text-[11px] font-bold">التقاط أو اختيار صورة</span></div>}
      <span className="absolute bottom-0 inset-x-0 bg-slate-950/75 px-2 py-1.5 text-[10px] font-bold text-white">{label}{required ? ' *' : ''}</span>
    </button>
  );
}
