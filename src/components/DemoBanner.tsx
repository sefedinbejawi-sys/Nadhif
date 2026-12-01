import { useState } from 'react';
import { RotateCcw, Database, CheckCircle2, ChevronRight, X } from 'lucide-react';
import { getStorageStatus } from '../lib/supabaseClient';

interface DemoBannerProps {
  onResetData: () => void;
  onOpenSupabaseModal: () => void;
}

export function DemoBanner({ onResetData, onOpenSupabaseModal }: DemoBannerProps) {
  const [isDismissed, setIsDismissed] = useState(false);
  const [resetDone, setResetDone] = useState(false);
  const status = getStorageStatus();

  if (isDismissed) return null;

  const handleReset = () => {
    onResetData();
    setResetDone(true);
    setTimeout(() => setResetDone(false), 2500);
  };

  const isDemo = new URLSearchParams(window.location.search).get('demo') === '1';

  return (
    <aside aria-label="حالة مصدر البيانات" className="bg-gradient-to-r from-emerald-950 via-teal-950 to-slate-950 text-white text-[11px] sm:text-xs py-2 px-3 sm:px-6 border-b border-emerald-800/40">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2 sm:gap-3">
        <div className="flex items-center gap-2 min-w-0">
          <span className="bg-emerald-500/20 text-emerald-300 font-bold px-2 py-0.5 rounded text-[10px] sm:text-[11px] border border-emerald-500/30 shrink-0">
            {isDemo ? 'وضع عرض' : status.isConfigured ? 'وضع رسمي' : 'غير مهيأ'}
          </span>
          <span className="text-slate-200 hidden md:inline truncate">
            {isDemo ? 'بيانات العرض ليست بيانات بلدية رسمية ولا تُحفظ كمصدر معتمد.' : status.isConfigured ? 'المصدر الرسمي: Supabase PostgreSQL.' : 'المصدر الرسمي غير مهيأ؛ لا توجد بيانات بلدية محملة.'}
          </span>
          <span className="text-slate-200 md:hidden truncate">
            {isDemo ? 'معاينة فقط · ?demo=1' : status.isConfigured ? 'بيانات رسمية عبر Supabase' : 'يلزم إعداد Supabase'}
          </span>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {resetDone ? (
            <span className="flex items-center gap-1 text-emerald-300 font-medium text-[11px]">
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
              <span>{isDemo ? 'تمت إعادة العرض' : 'لا توجد عملية رسمية'}</span>
            </span>
          ) : (
            <button
              onClick={handleReset}
              className="min-h-[30px] flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-slate-100 transition-colors text-[10px] sm:text-[11px]"
              title={isDemo ? 'إعادة بيانات العرض فقط' : 'لا يمكن إعادة ضبط البيانات الرسمية من هذا الزر'}
            >
              <RotateCcw className="w-3 h-3 shrink-0" />
              <span className="hidden sm:inline">{isDemo ? 'إعادة بيانات العرض' : 'إعادة ضبط العرض'}</span>
              <span className="sm:hidden">{isDemo ? 'إعادة العرض' : 'العرض'}</span>
            </button>
          )}

          <button
            onClick={onOpenSupabaseModal}
            className="min-h-[30px] flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-600/70 hover:bg-emerald-600 text-emerald-100 transition-colors border border-emerald-500/30 text-[10px] sm:text-[11px]"
          >
            <Database className="w-3 h-3 text-emerald-300 shrink-0" />
            <span className="font-semibold">Supabase</span>
            <ChevronRight className="w-3 h-3 rtl:rotate-180 shrink-0" />
          </button>

          <button
            onClick={() => setIsDismissed(true)}
            className="p-1 text-slate-400 hover:text-white transition-colors min-h-[30px] min-w-[30px] flex items-center justify-center rounded"
            title="إخفاء التنبيه"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </aside>
  );
}
