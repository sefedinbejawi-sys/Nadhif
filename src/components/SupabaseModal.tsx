import { useState } from 'react';
import { Database, Copy, Check, X, Shield, Code, Server } from 'lucide-react';
import { getStorageStatus } from '../lib/supabaseClient';

interface SupabaseModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const SUPABASE_SCHEMA_SNIPPET = `-- إنشاء جدول البلاغات في Supabase
create table public.reports (
    id text primary key,
    title text not null,
    neighborhood text not null,
    lat double precision not null,
    lng double precision not null,
    waste_type text not null,
    status text not null default 'new',
    photo_before text not null,
    photo_after text,
    created_at timestamptz default now()
);
alter table public.reports enable row level security;
create policy "Allow public read" on public.reports for select using (true);
create policy "Allow public insert" on public.reports for insert with check (true);`;

export function SupabaseModal({ isOpen, onClose }: SupabaseModalProps) {
  const [copied, setCopied] = useState(false);
  const status = getStorageStatus();

  if (!isOpen) return null;

  const handleCopy = () => {
    navigator.clipboard?.writeText(SUPABASE_SCHEMA_SNIPPET);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/60 backdrop-blur-sm overflow-y-auto">
      <div 
        className="relative w-full max-w-xl bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-100 dark:border-slate-800 overflow-hidden my-auto max-h-[90dvh] flex flex-col animate-in fade-in zoom-in-95 duration-200"
        dir="rtl"
      >
        <div className="px-5 sm:px-6 py-4 bg-slate-900 text-white flex items-center justify-between shrink-0 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center border border-emerald-500/30">
              <Database className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold">جاهزية الربط مع Supabase</h3>
              <p className="text-[11px] text-slate-400">Architecture & Backend Readiness</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 sm:p-6 space-y-4 sm:space-y-5 text-xs overflow-y-auto flex-1">
          {/* Status info */}
          <div className="p-3.5 sm:p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 flex items-start gap-3 text-emerald-950 dark:text-emerald-100">
            <Server className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="font-bold text-xs sm:text-sm">
                وضع مصدر البيانات: بيانات افتراضية تجريبية محلية (بدون قاعدة بيانات حالياً)
              </p>
              <p className="text-slate-600 dark:text-slate-300 text-[11px] leading-relaxed">
                يعمل التطبيق حالياً ببيانات افتراضية متكاملة مع حفظ التعديلات مؤقتاً في المتصفح (LocalStorage) لأغراض العرض والتجربة، دون ربط بقاعدة بيانات خارجية. يمكنك ربطه لاحقاً مع Supabase باتباع الخطوات أدناه.
              </p>
            </div>
          </div>

          {/* Steps to wire to Supabase */}
          <div className="space-y-2">
            <h4 className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
              <Shield className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>خطوات تفعيل قاعدة بيانات Supabase الحية:</span>
            </h4>
            <ol className="list-decimal list-inside space-y-1 text-slate-600 dark:text-slate-300 text-[11px] leading-relaxed pr-1">
              <li>أنشئ مشروعاً مجانياً على منصة <span className="font-semibold text-slate-800 dark:text-slate-100">Supabase.com</span>.</li>
              <li>انسخ ملف المخطط <span className="font-mono bg-slate-100 dark:bg-slate-800 px-1 py-0.5 rounded">/supabase_schema.sql</span> الموجود في جذر المشروع إلى SQL Editor في Supabase.</li>
              <li>أضف المتغيرين التاليين إلى ملف <span className="font-mono bg-slate-100 dark:bg-slate-800 px-1 py-0.5 rounded">.env</span>:
                <pre dir="ltr" className="mt-1 p-2 bg-slate-900 dark:bg-slate-950 text-slate-200 rounded-lg font-mono text-[10px] text-left overflow-x-auto border border-slate-800">
                  VITE_SUPABASE_URL=https://your-project.supabase.co{'\n'}
                  VITE_SUPABASE_ANON_KEY=your-anon-public-key
                </pre>
              </li>
            </ol>
          </div>

          {/* SQL Snippet Preview */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1">
                <Code className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
                مقتطف من سكريبت التهيئة (SQL):
              </span>
              <button
                onClick={handleCopy}
                className="text-[11px] text-emerald-700 dark:text-emerald-400 font-bold hover:underline flex items-center gap-1"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'تم النسخ' : 'نسخ الكود'}</span>
              </button>
            </div>
            <pre dir="ltr" className="p-3 bg-slate-900 dark:bg-slate-950 text-slate-200 rounded-xl font-mono text-[10px] overflow-x-auto text-left max-h-36 border border-slate-800">
              {SUPABASE_SCHEMA_SNIPPET}
            </pre>
          </div>

          <div className="pt-2 shrink-0">
            <button
              onClick={onClose}
              className="w-full min-h-[42px] py-2.5 bg-slate-900 dark:bg-emerald-600 hover:bg-slate-800 dark:hover:bg-emerald-700 text-white rounded-xl font-bold transition-colors text-xs"
            >
              إغلاق ومتابعة التجربة
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
