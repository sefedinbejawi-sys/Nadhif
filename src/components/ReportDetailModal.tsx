import { useState } from 'react';
import { 
  X, 
  MapPin, 
  CheckCircle2, 
  AlertTriangle, 
  Clock, 
  Navigation, 
  ThumbsUp, 
  Truck, 
  ShieldCheck, 
  Share2
} from 'lucide-react';
import { WasteReport } from '../types';
import { STATUS_CONFIG, WASTE_TYPES_CONFIG } from '../data/mockData';

interface ReportDetailModalProps {
  report: WasteReport | null;
  onClose: () => void;
  onConfirmReportRepeat?: (reportId: string) => void;
}

export function ReportDetailModal({
  report,
  onClose,
  onConfirmReportRepeat,
}: ReportDetailModalProps) {
  const [hasConfirmed, setHasConfirmed] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  if (!report) return null;

  const handleConfirm = () => {
    if (!hasConfirmed && onConfirmReportRepeat) {
      onConfirmReportRepeat(report.id);
      setHasConfirmed(true);
    }
  };

  const handleShare = () => {
    navigator.clipboard?.writeText(window.location.href);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/60 backdrop-blur-sm overflow-y-auto">
      <div 
        className="relative w-full max-w-xl bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden my-auto max-h-[90dvh] flex flex-col animate-in fade-in zoom-in-95 duration-200"
        dir="rtl"
      >
        {/* Header */}
        <div className="px-5 sm:px-6 py-4 bg-slate-50 border-b border-slate-100 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <span className="font-mono font-bold text-xs bg-slate-200 text-slate-800 px-2 py-0.5 rounded">
              {report.id}
            </span>
            <span className={`text-[10px] sm:text-xs font-bold px-2.5 py-0.5 rounded-full border ${STATUS_CONFIG[report.status]?.badgeColor}`}>
              {STATUS_CONFIG[report.status]?.label}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={handleShare}
              className="min-h-[36px] px-2.5 py-1.5 text-slate-500 hover:text-slate-800 hover:bg-slate-200/50 rounded-xl transition-colors text-xs flex items-center gap-1"
              title="مشاركة رابط البلاغ"
            >
              <Share2 className="w-4 h-4" />
              {copiedLink && <span className="text-[10px] text-emerald-600 font-bold">تم النسخ</span>}
            </button>
            <button 
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-200/50 rounded-xl transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="p-5 sm:p-6 space-y-4 sm:space-y-5 overflow-y-auto flex-1">
          
          {/* Images Section (Before & After if available) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <span className="text-[11px] font-bold text-slate-500 flex items-center gap-1">
                <AlertTriangle className="w-3.5 h-3.5 text-rose-500" />
                حالة الموقع عند الإبلاغ (قبل التدخل)
              </span>
              <div className="rounded-2xl overflow-hidden aspect-video bg-slate-100 border border-slate-200">
                <img 
                  src={report.photoBefore} 
                  alt="قبل التدخل" 
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            {report.photoAfter ? (
              <div className="space-y-1">
                <span className="text-[11px] font-bold text-emerald-600 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  نتيجة التدخل والتنظيف (بعد التطهير)
                </span>
                <div className="rounded-2xl overflow-hidden aspect-video bg-emerald-50 border border-emerald-200">
                  <img 
                    src={report.photoAfter} 
                    alt="بعد التدخل" 
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 p-4 text-center bg-slate-50 aspect-video">
                <Clock className="w-6 h-6 text-slate-400 mb-1" />
                <p className="text-xs font-semibold text-slate-600">بانتظار توثيق صورة التدخل</p>
                <p className="text-[10px] text-slate-400 mt-0.5">ستقوم فرقة النظافة برفع صورة بعد الانتهاء</p>
              </div>
            )}
          </div>

          {/* Title & Neighborhood */}
          <div>
            <h3 className="text-sm sm:text-base font-bold text-slate-900 leading-snug">
              {report.title}
            </h3>
            <p className="text-xs text-slate-600 mt-1 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <span>{report.neighborhood} · {report.address}</span>
            </p>
          </div>

          {/* Metadata Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 p-3 sm:p-3.5 bg-slate-50 rounded-2xl border border-slate-200 text-xs">
            <div>
              <span className="text-slate-400 block text-[10px]">نوع النفايات:</span>
              <span className="font-semibold text-slate-800 flex items-center gap-1 mt-0.5 truncate">
                <span>{WASTE_TYPES_CONFIG[report.wasteType]?.icon}</span>
                <span className="truncate">{WASTE_TYPES_CONFIG[report.wasteType]?.label}</span>
              </span>
            </div>

            <div>
              <span className="text-slate-400 block text-[10px]">مستوى الخطورة:</span>
              <span className="font-semibold text-rose-700 mt-0.5 block">
                {report.severity === 'critical' ? '🔴 حرجة جداً' : report.severity === 'high' ? '🟠 كبيرة' : '🟡 متوسطة'}
              </span>
            </div>

            <div className="col-span-2 sm:col-span-1">
              <span className="text-slate-400 block text-[10px]">تاريخ الإبلاغ:</span>
              <span className="font-semibold text-slate-800 mt-0.5 block font-mono">
                {new Date(report.createdAt).toLocaleDateString('ar-DZ', { day: 'numeric', month: 'short', year: 'numeric' })}
              </span>
            </div>
          </div>

          {/* Description */}
          {report.description && (
            <div className="space-y-1">
              <span className="text-xs font-bold text-slate-700">وصف البلاغ:</span>
              <p className="text-xs text-slate-600 bg-white p-3 rounded-xl border border-slate-200 leading-relaxed">
                {report.description}
              </p>
            </div>
          )}

          {/* Cleaning Notes & Details if Cleaned */}
          {report.cleanNotes && (
            <div className="p-3.5 bg-emerald-50/70 border border-emerald-200 rounded-2xl space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-800">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>محضر التدخل الميداني لبلدية الوادي:</span>
              </div>
              <p className="text-xs text-emerald-950 leading-relaxed">
                {report.cleanNotes}
              </p>
              {report.assignedTeam && (
                <p className="text-[11px] text-emerald-700 font-medium pt-1">
                  الجهة المنفذة: {report.assignedTeam}
                </p>
              )}
            </div>
          )}

          {/* Team Assigned (if in progress) */}
          {report.assignedTeam && !report.cleanNotes && (
            <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl flex items-center gap-2 text-xs text-amber-900">
              <Truck className="w-4 h-4 text-amber-600 shrink-0" />
              <span>فريق النظافة المعين: <strong>{report.assignedTeam}</strong></span>
            </div>
          )}

          {/* Action Row */}
          <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5 border-t border-slate-100">
            {/* Confirmation counter button */}
            <button
              onClick={handleConfirm}
              disabled={hasConfirmed}
              className={`min-h-[42px] flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
                hasConfirmed 
                  ? 'bg-emerald-100 text-emerald-800' 
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
              }`}
            >
              <ThumbsUp className="w-3.5 h-3.5" />
              <span>
                {hasConfirmed ? 'تم تأكيد مساهمتك' : 'أنا أيضاً أؤكد هذه النقطة'} ({report.repeatCount + (hasConfirmed ? 1 : 0)})
              </span>
            </button>

            {/* Google Maps link */}
            <a
              href={`https://www.google.com/maps?q=${report.lat},${report.lng}`}
              target="_blank"
              rel="noreferrer"
              className="min-h-[42px] flex items-center justify-center gap-1.5 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition-colors"
            >
              <Navigation className="w-3.5 h-3.5" />
              <span>التوجيه عبر الخريطة</span>
            </a>
          </div>

        </div>
      </div>
    </div>
  );
}
