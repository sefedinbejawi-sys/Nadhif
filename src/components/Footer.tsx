import { ShieldCheck, PhoneCall, Heart } from 'lucide-react';
import { PWAInstallButton } from './PWAInstallButton';
import { ThemeToggleButton } from './ThemeToggleButton';

interface FooterProps {
  onOpenReportModal: () => void;
  onOpenSupabaseModal: () => void;
}

export function Footer({ onOpenReportModal, onOpenSupabaseModal }: FooterProps) {
  return (
    <footer className="mt-16 bg-slate-900 text-slate-400 text-xs border-t border-slate-800 pb-28 md:pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          
          {/* Brand Info */}
          <div className="md:col-span-2 space-y-3">
            <div className="flex items-center gap-2 text-white font-bold text-base">
              <div className="w-7 h-7 rounded-lg bg-emerald-600 flex items-center justify-center text-white">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <span>مدينتي نظيفة · الوادي (الجزائر)</span>
            </div>
            <p className="text-slate-400 text-xs leading-relaxed max-w-md">
              منصة رقمية تشاركية لمكافحة النقاط السوداء وتراكم النفايات في مدينة الوادي. نسعى لتمكين المواطن من التبليغ المباشر وتسهيل تدخلات مصلحة النظافة للبلدية ودعم حملات المجتمع المدني.
            </p>
            <p className="text-[11px] text-emerald-400 font-medium">
              «نظافة أحيائنا مسؤولية مشتركة بين المواطن، البلدية، والمجتمع المدني»
            </p>
          </div>

          {/* Quick Municipal contacts */}
          <div className="space-y-2.5">
            <h4 className="text-white font-bold text-xs">أرقام وتدخلات النظافة:</h4>
            <ul className="space-y-1.5 text-[11px] text-slate-400">
              <li className="flex items-center gap-1.5">
                <PhoneCall className="w-3.5 h-3.5 text-emerald-500" />
                <span>الرقم الأخضر الوطني للنظافة: <strong>1111</strong></span>
              </li>
              <li className="flex items-center gap-1.5">
                <PhoneCall className="w-3.5 h-3.5 text-emerald-500" />
                <span>الحماية المدنية (الوادي): <strong>14</strong></span>
              </li>
              <li className="flex items-center gap-1.5">
                <PhoneCall className="w-3.5 h-3.5 text-emerald-500" />
                <span>خلية الاستماع والمحيط (بلدية الوادي): <strong>032.21.XX.XX</strong></span>
              </li>
            </ul>
          </div>

          {/* Integration Links */}
          <div className="space-y-2.5">
            <h4 className="text-white font-bold text-xs">المنظومة التقنية:</h4>
            <ul className="space-y-1.5 text-[11px] text-slate-400">
              <li>
                <button 
                  onClick={onOpenSupabaseModal}
                  className="hover:text-emerald-400 transition-colors"
                >
                  معمارية الربط مع Supabase
                </button>
              </li>
              <li>
                <button 
                  onClick={onOpenReportModal}
                  className="hover:text-emerald-400 transition-colors"
                >
                  نموذج الإبلاغ الفوري
                </button>
              </li>
              <li>خرائط Leaflet & OpenStreetMap</li>
              <li>تطبيق ويب متجاوب وقابل للتثبيت (PWA)</li>
              <li className="pt-1.5 flex flex-wrap items-center gap-2.5">
                <PWAInstallButton variant="footer" showFallback />
                <ThemeToggleButton variant="footer" showLabel />
              </li>
            </ul>
          </div>

        </div>

        {/* Disclaimer & Copyright */}
        <div className="pt-6 border-t border-slate-800 space-y-3 text-[11px] text-slate-400">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
            <p>
              تطبيق تجريبي تفاعلي لمكافحة النقاط السوداء بمدينة الوادي، الجزائر · © {new Date().getFullYear()}
            </p>
            <div className="flex items-center gap-1 text-slate-400">
              <span>تم التصميم والتطوير بحرص من أجل بيئة وادي سوف</span>
              <Heart className="w-3 h-3 text-rose-500 fill-rose-500" />
            </div>
          </div>
          <div className="pt-3 border-t border-slate-800/70 flex flex-col sm:flex-row items-center justify-center gap-1.5 sm:gap-3 text-center">
            <p className="font-semibold text-slate-300">
              تطوير و تصميم : <span className="text-emerald-400 font-bold" dir="ltr">jimi web</span>
            </p>
            <span className="hidden sm:inline text-slate-600">·</span>
            <p className="text-slate-400">كل الحقوق المحفوظة</p>
          </div>
        </div>

      </div>
    </footer>
  );
}
