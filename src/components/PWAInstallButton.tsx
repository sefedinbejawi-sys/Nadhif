import { useState } from 'react';
import { Download, MoreVertical, PlusSquare, Share, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'banner' | 'hero' | 'footer';
  showFallback?: boolean;
}

export function PWAInstallButton({
  variant = 'hero',
  showFallback = false,
}: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuideModal, setShowGuideModal] = useState(false);

  // Never show install UI when running as an installed standalone PWA
  if (isInstalled) {
    return null;
  }

  // Banner variant stays unobtrusive unless browser install prompt or iOS is active
  if (!isInstallable && !isIOS && !showFallback) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      const accepted = await install();
      if (!accepted) {
        return;
      }
      return;
    }
    setShowGuideModal(true);
  };

  const buttonClasses =
    variant === 'banner'
      ? 'min-h-[30px] flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white text-emerald-900 hover:bg-emerald-50 font-bold transition-colors text-[10px] sm:text-[11px] whitespace-nowrap shrink-0'
      : variant === 'footer'
      ? 'flex items-center gap-1.5 text-emerald-400 hover:text-emerald-300 font-semibold transition-colors whitespace-nowrap'
      : 'min-h-[44px] px-4 sm:px-5 py-2.5 sm:py-3 rounded-xl bg-emerald-950/70 hover:bg-emerald-900/80 text-emerald-100 font-bold text-xs sm:text-sm backdrop-blur-md border border-emerald-400/35 transition-all flex items-center gap-2 whitespace-nowrap';

  const label = isIOS ? 'تثبيت على iPhone' : 'تثبيت التطبيق';

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className={buttonClasses}
        aria-label="تثبيت تطبيق مدينتي نظيفة على جهازك"
      >
        {variant === 'footer' ? (
          <Smartphone className="w-3.5 h-3.5 shrink-0" />
        ) : (
          <Download className="w-4 h-4 shrink-0" />
        )}
        <span>{label}</span>
      </button>

      {showGuideModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4"
          dir="rtl"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-install-guide-title"
          onClick={() => setShowGuideModal(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 p-5 sm:p-6 shadow-2xl border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-100 space-y-4"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <img
                  src="/pwa-192x192.png"
                  alt="أيقونة تطبيق مدينتي نظيفة"
                  className="w-11 h-11 rounded-xl border border-emerald-200 dark:border-emerald-800 shrink-0"
                />
                <div>
                  <h3 id="pwa-install-guide-title" className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
                    {isIOS ? 'تثبيت التطبيق على iPhone / iPad' : 'تثبيت تطبيق مدينتي نظيفة'}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    وصول سريع من الشاشة الرئيسية وتشغيل كتطبيق مستقل
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowGuideModal(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                aria-label="إغلاق نافذة التثبيت"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {isIOS ? (
              <ol className="space-y-2.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/70 rounded-xl p-4 border border-slate-200/80 dark:border-slate-700">
                <li className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-emerald-600 text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                    1
                  </span>
                  <span>
                    اضغط على أيقونة <strong className="inline-flex items-center gap-1 text-slate-900 dark:text-white">المشاركة <Share className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 inline" /></strong> في شريط متصفح Safari.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-emerald-600 text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                    2
                  </span>
                  <span>
                    مرّر للأسفل واختر <strong className="inline-flex items-center gap-1 text-slate-900 dark:text-white">إضافة إلى الشاشة الرئيسية <PlusSquare className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 inline" /></strong>.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-emerald-600 text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                    3
                  </span>
                  <span>
                    اضغط على <strong className="text-slate-900 dark:text-white">إضافة (Add)</strong> ليظهر التطبيق على شاشتك الرئيسية.
                  </span>
                </li>
              </ol>
            ) : (
              <div className="space-y-3 text-xs sm:text-sm text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/70 rounded-xl p-4 border border-slate-200/80 dark:border-slate-700">
                <p className="font-semibold text-slate-900 dark:text-white">
                  لتثبيت التطبيق من متصفحك مباشرة:
                </p>
                <ol className="space-y-2">
                  <li className="flex items-start gap-2">
                    <span className="w-5 h-5 rounded-full bg-emerald-600 text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                      1
                    </span>
                    <span>
                      على Android أو الحاسوب (Chrome / Edge)، افتح الموقع في نافذة متصفح مستقلة ثم اضغط قائمة المتصفح <strong className="inline-flex items-center gap-0.5 text-slate-900 dark:text-white"><MoreVertical className="w-3.5 h-3.5 inline" /></strong> أو أيقونة التثبيت في شريط العنوان.
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="w-5 h-5 rounded-full bg-emerald-600 text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                      2
                    </span>
                    <span>
                      اختر <strong className="text-slate-900 dark:text-white">تثبيت التطبيق</strong> أو <strong className="text-slate-900 dark:text-white">الإضافة إلى الشاشة الرئيسية</strong>.
                    </span>
                  </li>
                </ol>
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowGuideModal(false)}
              className="w-full min-h-[42px] rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-bold transition-colors"
            >
              حسناً، فهمت
            </button>
          </div>
        </div>
      )}
    </>
  );
}
