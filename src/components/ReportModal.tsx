import React, { useEffect, useState, useRef } from 'react';
import { 
  X, 
  Camera, 
  MapPin, 
  Upload, 
  AlertCircle, 
  Loader2, 
  FileCheck2, 
  ChevronLeft,
  Navigation
} from 'lucide-react';
import { WasteReport, WasteType, ReportSeverity } from '../types';
import { 
  NEIGHBORHOODS, 
  WASTE_TYPES_CONFIG, 
  EL_OUED_COORDINATES, 
  wasteDebris 
} from '../data/mockData';

interface ReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmitReport: (newReport: WasteReport) => Promise<void>;
  initialCoords?: { lat: number; lng: number } | null;
}

export function ReportModal({
  isOpen,
  onClose,
  onSubmitReport,
  initialCoords,
}: ReportModalProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraVideoRef = useRef<HTMLVideoElement>(null);
  const cameraStreamRef = useRef<MediaStream | null>(null);
  // Form states
  const [photoPreview, setPhotoPreview] = useState<string>(wasteDebris);
  const [neighborhood, setNeighborhood] = useState<string>(NEIGHBORHOODS[0]);
  const [address, setAddress] = useState<string>('');
  const [wasteType, setWasteType] = useState<WasteType>('household');
  const [severity, setSeverity] = useState<ReportSeverity>('medium');
  const [description, setDescription] = useState<string>('');
  const [reporterName, setReporterName] = useState<string>('');
  const [reporterPhone, setReporterPhone] = useState<string>('');
  const [lat, setLat] = useState<number>(initialCoords?.lat || EL_OUED_COORDINATES.lat);
  const [lng, setLng] = useState<number>(initialCoords?.lng || EL_OUED_COORDINATES.lng);

  // Submission states
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedReport, setSubmittedReport] = useState<WasteReport | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);

  const stopCamera = () => {
    cameraStreamRef.current?.getTracks().forEach(track => track.stop());
    cameraStreamRef.current = null;
    setIsCameraOpen(false);
  };

  useEffect(() => () => {
    cameraStreamRef.current?.getTracks().forEach(track => track.stop());
  }, []);

  useEffect(() => {
    if (isCameraOpen && cameraVideoRef.current && cameraStreamRef.current) {
      cameraVideoRef.current.srcObject = cameraStreamRef.current;
      void cameraVideoRef.current.play();
    }
  }, [isCameraOpen]);

  useEffect(() => {
    if (isOpen) {
      setLat(initialCoords?.lat ?? EL_OUED_COORDINATES.lat);
      setLng(initialCoords?.lng ?? EL_OUED_COORDINATES.lng);
    }
  }, [isOpen, initialCoords]);

  if (!isOpen) return null;

  // Handle Photo File selection
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          setPhotoPreview(reader.result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleOpenCamera = async () => {
    setCameraError(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError('الكاميرا المباشرة غير مدعومة. استخدم اختيار صورة من الجهاز.');
      return;
    }

    try {
      stopCamera();
      cameraStreamRef.current = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      });
      setIsCameraOpen(true);
    } catch {
      setCameraError('تعذر فتح الكاميرا. اسمح بالوصول إليها من إعدادات المتصفح أو استخدم رفع صورة.');
    }
  };

  const handleCaptureCamera = () => {
    const video = cameraVideoRef.current;
    if (!video || video.videoWidth === 0 || video.videoHeight === 0) {
      setCameraError('انتظر لحظة حتى تظهر معاينة الكاميرا ثم حاول الالتقاط مجدداً.');
      return;
    }

    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext('2d')?.drawImage(video, 0, 0, canvas.width, canvas.height);
    setPhotoPreview(canvas.toDataURL('image/jpeg', 0.86));
    setCameraError(null);
    stopCamera();
  };

  // Quick GPS Grab
  const handleGetLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setLat(pos.coords.latitude);
          setLng(pos.coords.longitude);
        },
        () => {
          // Keep default if permission denied
        }
      );
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim() && !address.trim()) {
      setErrorMsg('يرجى كتابة عنوان أو وصف مختصر لمكان النقطة السوداء');
      return;
    }
    if (!photoPreview) {
      setErrorMsg('يرجى إرفاق صورة حقيقية للنقطة السوداء قبل الإرسال');
      return;
    }

    setErrorMsg(null);
    setIsSubmitting(true);

    // Generate unique Algerian report ID
    const reportId = `OUE-${new Date().getFullYear()}-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;

    try {
      const newReport: WasteReport = {
        id: reportId,
        title: `${WASTE_TYPES_CONFIG[wasteType]?.label || 'نقطة سوداء'} بـ ${neighborhood}`,
        description: description.trim() || 'تراكم عشوائي للقمامة يتطلب تدخل مصلحة النظافة للبلدية.',
        neighborhood,
        address: address.trim() || `بالقرب من المعلم الرئيسي في ${neighborhood}`,
        lat: Number(lat.toFixed(5)),
        lng: Number(lng.toFixed(5)),
        wasteType,
        severity,
        status: 'new',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        photoBefore: photoPreview,
        reporterName: reporterName.trim() || undefined,
        reporterPhone: reporterPhone.trim() || undefined,
        repeatCount: 1,
      };

      await onSubmitReport(newReport);
      setIsSubmitting(false);
      setSubmittedReport(newReport);
    } catch (error) {
      setIsSubmitting(false);
      setErrorMsg(error instanceof Error ? error.message : 'تعذر حفظ البلاغ. لم يتم تأكيد العملية.');
    }
  };

  const handleResetAndClose = () => {
    stopCamera();
    setSubmittedReport(null);
    setDescription('');
    setAddress('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/60 backdrop-blur-sm overflow-y-auto">
      <div 
        className="relative w-full max-w-lg bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-100 dark:border-slate-800 overflow-hidden my-auto max-h-[90dvh] flex flex-col animate-in fade-in zoom-in-95 duration-200"
        dir="rtl"
      >
        {/* Modal Header */}
        <div className="px-5 sm:px-6 py-4 bg-slate-50 dark:bg-slate-800/80 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300 flex items-center justify-center font-bold">
              📸
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                {submittedReport ? 'تم تسجيل البلاغ بنجاح' : 'إبلاغ عن نقطة سوداء جديدة'}
              </h2>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">مدينة الوادي · مصلحة التطهير والمحيط</p>
            </div>
          </div>
          <button 
            onClick={handleResetAndClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200/50 dark:hover:bg-slate-700/50 rounded-xl transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body: Either Success Screen or Scrollable Form */}
        {submittedReport ? (
          <div className="p-5 sm:p-6 text-center space-y-4 overflow-y-auto flex-1">
            <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-emerald-100 dark:bg-emerald-950/70 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto">
              <FileCheck2 className="w-7 h-7 sm:w-8 sm:h-8" />
            </div>

            <div>
              <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">شكراً لمساهمتك في نظافة وادي سوف!</h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 max-w-sm mx-auto">
                تم إرسال بلاغك مباشرة إلى لوحة متابعة التدخلات لبلدية الوادي والجمعيات البيئية المجاورة.
              </p>
            </div>

            <div className="p-4 bg-slate-50 dark:bg-slate-800/70 rounded-2xl border border-slate-200 dark:border-slate-700 text-right space-y-2">
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-500 dark:text-slate-400">رقم تتبع البلاغ:</span>
                <span className="font-mono font-bold text-emerald-700 dark:text-emerald-300 text-sm bg-white dark:bg-slate-900 px-2 py-0.5 rounded border border-emerald-200 dark:border-emerald-800">
                  {submittedReport.id}
                </span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-500 dark:text-slate-400">الحي المعني:</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200">{submittedReport.neighborhood}</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-500 dark:text-slate-400">نوع النفايات:</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200">
                  {WASTE_TYPES_CONFIG[submittedReport.wasteType]?.label}
                </span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-500 dark:text-slate-400">الحالة الأولية:</span>
                <span className="text-rose-600 dark:text-rose-400 font-bold">جديد (قيد جدولة المعاينة)</span>
              </div>
            </div>

            <div className="pt-2 flex flex-col gap-2 shrink-0">
              <button
                onClick={handleResetAndClose}
                className="w-full min-h-[44px] py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs sm:text-sm transition-colors shadow-xs"
              >
                العودة للخريطة ورؤية البلاغ
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-4 overflow-y-auto flex-1">
            
            {/* 1. Photo Picker Section */}
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                صورة النقطة السوداء (توثيق الحالة) *
              </label>
              
              {isCameraOpen ? (
                <div className="space-y-2">
                  <div className="relative rounded-2xl overflow-hidden border-2 border-emerald-400 bg-slate-950 aspect-video">
                    <video
                      ref={cameraVideoRef}
                      autoPlay
                      playsInline
                      muted
                      className="w-full h-full object-cover"
                      aria-label="معاينة الكاميرا"
                    />
                    <span className="absolute top-2 right-2 rounded-full bg-rose-600 px-2 py-1 text-[10px] font-bold text-white">كاميرا مباشرة</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <button type="button" onClick={handleCaptureCamera} className="min-h-[42px] rounded-xl bg-emerald-600 text-xs font-bold text-white hover:bg-emerald-700 flex items-center justify-center gap-1.5">
                      <Camera className="w-4 h-4" /> التقاط الصورة
                    </button>
                    <button type="button" onClick={stopCamera} className="min-h-[42px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700">
                      إلغاء
                    </button>
                  </div>
                </div>
              ) : <div className="relative rounded-2xl overflow-hidden border-2 border-dashed border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 aspect-video flex flex-col items-center justify-center group hover:border-emerald-400 transition-colors">
                {photoPreview ? (
                  <img src={photoPreview} alt="معاينة النفايات" className="w-full h-full object-cover" />
                ) : (
                  <div className="p-5 text-center text-xs text-slate-500 dark:text-slate-400">لم تُرفق صورة بعد. افتح الكاميرا أو اختر صورة من الجهاز لتوثيق البلاغ.</div>
                )}
                
                <div className="absolute inset-0 bg-slate-900/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={handleOpenCamera}
                    className="min-h-[38px] px-3.5 py-1.5 bg-white text-slate-900 text-xs font-bold rounded-xl shadow flex items-center gap-1.5 hover:bg-slate-100"
                  >
                    <Camera className="w-3.5 h-3.5" />
                    <span>فتح الكاميرا</span>
                  </button>
                  <button type="button" onClick={() => fileInputRef.current?.click()} className="min-h-[38px] px-3.5 py-1.5 bg-white text-slate-900 text-xs font-bold rounded-xl shadow flex items-center gap-1.5 hover:bg-slate-100">
                    <Upload className="w-3.5 h-3.5" /> رفع من الجهاز
                  </button>
                </div>

                <div className="absolute bottom-2 left-2 right-2 flex justify-between items-center bg-slate-900/75 backdrop-blur-sm text-white px-3 py-1.5 rounded-xl text-[11px]">
                  <span>صورة مرفقة للتحقق</span>
                  <button
                    type="button"
                    onClick={handleOpenCamera}
                    className="text-emerald-300 font-bold hover:underline flex items-center gap-1"
                  >
                    <Camera className="w-3.5 h-3.5" />
                    {photoPreview ? 'تغيير الصورة' : 'فتح الكاميرا'}
                  </button>
                </div>
              </div>}

              {!isCameraOpen && cameraError && (
                <p className="mt-2 text-[11px] text-rose-600 dark:text-rose-400" role="alert">{cameraError}</p>
              )}

              {!isCameraOpen && (
                <div className="grid grid-cols-2 gap-2 mt-2">
                  <button type="button" onClick={handleOpenCamera} className="min-h-[40px] rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 text-xs font-bold flex items-center justify-center gap-1.5 hover:bg-emerald-100 dark:hover:bg-emerald-900/60">
                    <Camera className="w-4 h-4" /> تصوير مباشر
                  </button>
                  <button type="button" onClick={() => fileInputRef.current?.click()} className="min-h-[40px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-bold flex items-center justify-center gap-1.5 hover:bg-slate-50 dark:hover:bg-slate-700">
                    <Upload className="w-4 h-4" /> اختيار من الجهاز
                  </button>
                </div>
              )}

              <input 
                ref={fileInputRef}
                type="file" 
                accept="image/*" 
                capture="environment"
                className="hidden" 
                onChange={handleFileChange} 
              />
            </div>

            {/* 2. Neighborhood & Location */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  الحي في مدينة الوادي *
                </label>
                <select
                  value={neighborhood}
                  onChange={(e) => setNeighborhood(e.target.value)}
                  className="w-full min-h-[42px] px-3 py-2 text-xs sm:text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-800 dark:text-white font-medium focus:ring-2 focus:ring-emerald-500 focus:bg-white dark:focus:bg-slate-800"
                >
                  {NEIGHBORHOODS.map(hood => (
                    <option key={hood} value={hood}>{hood}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1 flex items-center justify-between">
                  <span>الموقع الجغرافي</span>
                  <button
                    type="button"
                    onClick={handleGetLocation}
                    className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold flex items-center gap-0.5 hover:underline"
                  >
                    <Navigation className="w-2.5 h-2.5" />
                    تحديث بـ GPS
                  </button>
                </label>
                <div className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-300 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2.5 flex items-center justify-between min-h-[42px]">
                  <span>{lat.toFixed(4)}° N, {lng.toFixed(4)}° E</span>
                  <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-sans font-semibold">محدد</span>
                </div>
              </div>
            </div>

            {/* Address / Landmark */}
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                العنوان الدقيق أو المعلم القريب *
              </label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="مثال: بالقرب من مسجد النور، مقابل محطة النقل، نهج 19 مارس..."
                className="w-full min-h-[42px] px-3 py-2 text-xs sm:text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-800 dark:text-white focus:ring-2 focus:ring-emerald-500 focus:bg-white dark:focus:bg-slate-800"
                required
              />
            </div>

            {/* 3. Waste Type Selection */}
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                نوع النفايات المتراكمة *
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {Object.entries(WASTE_TYPES_CONFIG).map(([key, config]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setWasteType(key as WasteType)}
                    className={`min-h-[44px] p-2 rounded-xl text-right border transition-all flex items-center gap-1.5 ${
                      wasteType === key
                        ? 'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/70 text-emerald-900 dark:text-emerald-200 font-bold ring-1 ring-emerald-600'
                        : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800'
                    }`}
                  >
                    <span className="text-sm shrink-0">{config.icon}</span>
                    <span className="text-[11px] leading-tight truncate">{config.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Severity / Size Level */}
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                حجم وتأثير النقطة السوداء
              </label>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setSeverity('medium')}
                  className={`min-h-[40px] py-2 px-2.5 text-xs rounded-xl border text-center transition-all ${
                    severity === 'medium'
                      ? 'border-amber-500 bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 font-bold'
                      : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  متوسطة
                </button>
                <button
                  type="button"
                  onClick={() => setSeverity('high')}
                  className={`min-h-[40px] py-2 px-2.5 text-xs rounded-xl border text-center transition-all ${
                    severity === 'high'
                      ? 'border-orange-500 bg-orange-50 dark:bg-orange-950/60 text-orange-800 dark:text-orange-300 font-bold'
                      : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  كبيرة
                </button>
                <button
                  type="button"
                  onClick={() => setSeverity('critical')}
                  className={`min-h-[40px] py-2 px-2.5 text-xs rounded-xl border text-center transition-all ${
                    severity === 'critical'
                      ? 'border-rose-600 bg-rose-50 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300 font-bold'
                      : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  حرجة / خطر
                </button>
              </div>
            </div>

            {/* Description */}
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                تفاصيل إضافية عن البلاغ
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={2}
                placeholder="اكتب ملاحظات توضيحية تساعد فريق النظافة على تحديد نوع المعدات المطلوبة..."
                className="w-full px-3 py-2 text-xs sm:text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-800 dark:text-white focus:ring-2 focus:ring-emerald-500 focus:bg-white dark:focus:bg-slate-800 resize-none"
              />
            </div>

            {/* Optional Citizen Info */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 border-t border-slate-100 dark:border-slate-800">
              <div>
                <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-1">
                  اسمك الكامل (اختياري)
                </label>
                <input
                  type="text"
                  value={reporterName}
                  onChange={(e) => setReporterName(e.target.value)}
                  placeholder="مواطن من الوادي"
                  className="w-full min-h-[40px] px-3 py-1.5 text-xs sm:text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-800 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-1">
                  رقم الهاتف للتواصل (اختياري)
                </label>
                <input
                  type="tel"
                  value={reporterPhone}
                  onChange={(e) => setReporterPhone(e.target.value)}
                  placeholder="066X XX XX XX"
                  className="w-full min-h-[40px] px-3 py-1.5 text-xs sm:text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-800 dark:text-white"
                />
              </div>
            </div>

            {errorMsg && (
              <div className="p-2.5 bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 rounded-xl text-xs text-rose-700 dark:text-rose-300 flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Submit CTA */}
            <div className="pt-2 shrink-0">
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full min-h-[46px] py-3 bg-emerald-600 hover:bg-emerald-700 active:scale-[0.99] text-white font-bold rounded-xl text-xs sm:text-sm transition-all shadow-md shadow-emerald-700/20 flex items-center justify-center gap-2"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>جاري إرسال البلاغ لخلية النظافة...</span>
                  </>
                ) : (
                  <>
                    <span>إرسال البلاغ وتثبيته على الخريطة</span>
                    <ChevronLeft className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>

          </form>
        )}

      </div>
    </div>
  );
}
