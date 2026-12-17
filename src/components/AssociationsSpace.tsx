import { useState } from 'react';
import { 
  Users, 
  Calendar, 
  Clock, 
  MapPin, 
  Sparkles, 
  CheckCircle2, 
  Plus, 
  ArrowLeftRight, 
  HeartHandshake, 
  X,
  FileCheck2
} from 'lucide-react';
import { Campaign } from '../types';
import { NEIGHBORHOODS, wasteDebris, cleanAfter, volunteersImg } from '../data/mockData';

interface AssociationsSpaceProps {
  campaigns: Campaign[];
  onAddCampaign: (newCampaign: Campaign) => void;
  onJoinCampaign: (campaignId: string, volunteerName: string, volunteerPhone: string) => void;
}

export function AssociationsSpace({
  campaigns,
  onAddCampaign,
  onJoinCampaign,
}: AssociationsSpaceProps) {
  // Before & After Slider position (0 - 100%)
  const [sliderPos, setSliderPos] = useState<number>(50);

  // Join Campaign Modal
  const [selectedCampaignToJoin, setSelectedCampaignToJoin] = useState<Campaign | null>(null);
  const [volunteerName, setVolunteerName] = useState('');
  const [volunteerPhone, setVolunteerPhone] = useState('');
  const [volunteerSuccess, setVolunteerSuccess] = useState(false);

  // New Campaign Form Modal
  const [isCreatingCampaign, setIsCreatingCampaign] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newAssoc, setNewAssoc] = useState('');
  const [newHood, setNewHood] = useState(NEIGHBORHOODS[0]);
  const [newDate, setNewDate] = useState('2026-10-30');
  const [newTime, setNewTime] = useState('08:00 صباحاً');
  const [newDesc, setNewDesc] = useState('');
  const [newVolunteersNeeded, setNewVolunteersNeeded] = useState(30);

  const handleJoinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCampaignToJoin || !volunteerName.trim() || !volunteerPhone.trim()) return;

    onJoinCampaign(selectedCampaignToJoin.id, volunteerName.trim(), volunteerPhone.trim());
    setVolunteerSuccess(true);
    setTimeout(() => {
      setVolunteerSuccess(false);
      setSelectedCampaignToJoin(null);
      setVolunteerName('');
      setVolunteerPhone('');
    }, 2000);
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newAssoc.trim()) return;

    const newCamp: Campaign = {
      id: `CMP-2026-${Math.floor(10 + Math.random() * 90)}`,
      title: newTitle.trim(),
      associationName: newAssoc.trim(),
      neighborhood: newHood,
      targetDate: newDate,
      targetTime: newTime,
      description: newDesc.trim() || 'حملة تطوعية بيئية لتنظيف وتشجير الحي بالتعاون مع شباب المنطقة.',
      volunteersNeeded: Number(newVolunteersNeeded) || 25,
      volunteersRegistered: 1,
      toolsProvided: ['قفازات واقية', 'أكياس جمع نفايات', 'عصير ومياه باردة'],
      status: 'upcoming',
      coverImage: volunteersImg,
      beforeImage: wasteDebris,
      afterImage: cleanAfter,
    };

    onAddCampaign(newCamp);
    setIsCreatingCampaign(false);
    setNewTitle('');
    setNewAssoc('');
    setNewDesc('');
  };

  return (
    <div className="space-y-6 sm:space-y-8 animate-in fade-in duration-200">
      
      {/* Associations Header & CTA with Responsive Flex */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-5 sm:p-7 bg-gradient-to-r from-teal-900 to-emerald-950 text-white rounded-3xl shadow-lg">
        <div className="space-y-1.5 max-w-2xl">
          <div className="flex items-center gap-2">
            <span className="p-1 rounded bg-teal-500/20 text-teal-300 text-[11px] font-bold border border-teal-500/30">
              المجتمع المدني والعمل التطوعي
            </span>
          </div>
          <h2 className="text-lg sm:text-2xl font-extrabold text-white">
            فضاء الجمعيات البيئية وحملات التطوع
          </h2>
          <p className="text-xs sm:text-sm text-teal-100/90 leading-relaxed">
            منصة مخصصة لجمعيات ولاية الوادي لتنظيم مبادرات النظافة، توثيق تحول النقاط السوداء بالصور، وتجنيد الشباب المتطوع.
          </p>
        </div>

        <button
          onClick={() => setIsCreatingCampaign(true)}
          className="min-h-[44px] px-5 py-3 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs sm:text-sm rounded-xl shadow-md transition-transform active:scale-95 flex items-center justify-center gap-2 self-start md:self-auto shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>تنظيم حملة تنظيف جديدة</span>
        </button>
      </div>

      {/* Before & After Interactive Responsive Showcase */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 p-4 sm:p-6 shadow-xs space-y-3 sm:space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span>شاهد الفرق: توثيق التحول (قبل وبعد التدخل)</span>
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              حرّك المؤشر لمقارنة حالة الموقع عند الإبلاغ وحالته بعد حملة النظافة
            </p>
          </div>
          <span className="text-[11px] font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/70 px-3 py-1 rounded-full border border-emerald-200 dark:border-emerald-800 self-start sm:self-auto">
            حي تكسبت القديم · الوادي
          </span>
        </div>

        {/* Interactive Responsive Slider Container */}
        <div
          dir="ltr"
          className="relative w-full aspect-[4/3] sm:aspect-video lg:aspect-[21/9] rounded-2xl overflow-hidden select-none border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 shadow-inner"
        >
          {/* AFTER Image (Bottom layer) */}
          <img 
            src={cleanAfter} 
            alt="الموقع بعد التنظيف" 
            className="absolute inset-0 w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />

          {/* BEFORE Image (Clipped overlay without aspect distortion) */}
          <div 
            className="absolute inset-0 pointer-events-none"
            style={{ clipPath: `inset(0 ${100 - sliderPos}% 0 0)` }}
          >
            <img 
              src={wasteDebris} 
              alt="الموقع قبل التنظيف" 
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
          </div>

          {/* Divider Handle */}
          <div 
            className="absolute top-0 bottom-0 w-0.5 sm:w-1 bg-white shadow-[0_0_10px_rgba(0,0,0,0.5)] flex items-center justify-center pointer-events-none -translate-x-1/2"
            style={{ left: `${sliderPos}%` }}
          >
            <div className="w-8 h-8 rounded-full bg-white text-slate-800 shadow-lg border border-slate-300 flex items-center justify-center text-xs shrink-0">
              <ArrowLeftRight className="w-4 h-4 text-emerald-600" />
            </div>
          </div>

          {/* Touch/Mouse Interactive Range Input */}
          <input 
            type="range" 
            min="0" 
            max="100" 
            value={sliderPos} 
            onChange={(e) => setSliderPos(Number(e.target.value))}
            className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize z-10 touch-none"
            aria-label="مؤشر مقارنة قبل وبعد"
          />

          {/* Responsive Badges */}
          <div dir="rtl" className="absolute top-2.5 sm:top-3 left-2.5 sm:left-3 bg-rose-600/90 text-white text-[10px] sm:text-[11px] font-bold px-2 sm:px-2.5 py-1 rounded-lg backdrop-blur-sm pointer-events-none">
            قبل: نقطة سوداء
          </div>
          <div dir="rtl" className="absolute top-2.5 sm:top-3 right-2.5 sm:right-3 bg-emerald-600/90 text-white text-[10px] sm:text-[11px] font-bold px-2 sm:px-2.5 py-1 rounded-lg backdrop-blur-sm pointer-events-none">
            بعد: بيئة نظيفة
          </div>
        </div>
      </div>

      {/* Active Campaigns Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Users className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-600 dark:text-emerald-400" />
            <span>حملات النظافة الميدانية الجارية والقادمة</span>
          </h3>
          <span className="text-xs text-slate-500 dark:text-slate-400 font-mono font-medium">{campaigns.length} مبادرات</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {campaigns.map(camp => {
            const isCompleted = camp.status === 'completed';
            const progressPercent = Math.min(100, Math.round((camp.volunteersRegistered / camp.volunteersNeeded) * 100));

            return (
              <div 
                key={camp.id}
                className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xs overflow-hidden flex flex-col justify-between hover:shadow-md transition-shadow min-w-0"
              >
                <div>
                  {/* Campaign Image with Responsive Aspect */}
                  <div className="relative aspect-video bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <img 
                      src={camp.coverImage} 
                      alt={camp.title} 
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-3 right-3 bg-slate-900/80 backdrop-blur-sm text-white text-[10px] sm:text-[11px] font-bold px-2.5 py-1 rounded-lg">
                      {camp.neighborhood}
                    </div>
                    {isCompleted ? (
                      <div className="absolute bottom-3 left-3 bg-emerald-600 text-white text-[10px] sm:text-[11px] font-bold px-2.5 py-1 rounded-lg flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>تمت بنجاح ({camp.wasteCollectedBags} كيس)</span>
                      </div>
                    ) : (
                      <div className="absolute bottom-3 left-3 bg-amber-500 text-white text-[10px] sm:text-[11px] font-bold px-2.5 py-1 rounded-lg">
                        قادمة قريباً
                      </div>
                    )}
                  </div>

                  {/* Content */}
                  <div className="p-4 sm:p-5 space-y-3">
                    <div className="space-y-1">
                      <p className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400">
                        {camp.associationName}
                      </p>
                      <h4 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white leading-snug">
                        {camp.title}
                      </h4>
                    </div>

                    <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed">
                      {camp.description}
                    </p>

                    {/* Logistics */}
                    <div className="pt-1 flex flex-wrap items-center gap-2.5 text-[11px] text-slate-500 dark:text-slate-400">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                        {camp.targetDate}
                      </span>
                      <span>·</span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-slate-400" />
                        {camp.targetTime}
                      </span>
                    </div>

                    {/* Volunteer Progress Bar */}
                    <div className="space-y-1.5 pt-2 border-t border-slate-100 dark:border-slate-800">
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-slate-500 dark:text-slate-400">المتطوعون:</span>
                        <span className="font-bold text-slate-900 dark:text-white font-mono tabular-nums">
                          {camp.volunteersRegistered} / {camp.volunteersNeeded}
                        </span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                        <div 
                          className="h-full bg-emerald-500 rounded-full transition-all duration-300"
                          style={{ width: `${progressPercent}%` }}
                        />
                      </div>
                    </div>

                    {/* Tools list */}
                    {camp.toolsProvided.length > 0 && (
                      <div className="pt-1 flex flex-wrap gap-1">
                        {camp.toolsProvided.map((tool, idx) => (
                          <span key={idx} className="text-[10px] bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 px-2 py-0.5 rounded">
                            {tool}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Card Action */}
                <div className="p-4 sm:p-5 pt-0">
                  {isCompleted ? (
                    <button
                      disabled
                      className="w-full min-h-[42px] rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500 text-xs font-bold cursor-not-allowed"
                    >
                      اكتملت الحملة بنجاح
                    </button>
                  ) : (
                    <button
                      onClick={() => setSelectedCampaignToJoin(camp)}
                      className="w-full min-h-[42px] rounded-xl bg-emerald-600 hover:bg-emerald-700 active:scale-[0.98] text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-xs transition-colors"
                    >
                      <HeartHandshake className="w-4 h-4" />
                      <span>انضم كمتطوع في هذه الحملة</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Volunteer Registration Modal (Responsive) */}
      {selectedCampaignToJoin && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/60 backdrop-blur-sm overflow-y-auto">
          <div 
            className="relative w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-100 dark:border-slate-800 overflow-hidden my-auto max-h-[90dvh] flex flex-col animate-in fade-in zoom-in-95 duration-200"
            dir="rtl"
          >
            <div className="px-5 sm:px-6 py-4 bg-slate-50 dark:bg-slate-800/80 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300 flex items-center justify-center font-bold">
                  🤝
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">تسجيل التطوع في الحملة</h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate max-w-[200px] sm:max-w-xs">{selectedCampaignToJoin.title}</p>
                </div>
              </div>
              <button 
                onClick={() => setSelectedCampaignToJoin(null)}
                className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-xl"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {volunteerSuccess ? (
              <div className="p-6 text-center space-y-3">
                <div className="w-12 h-12 rounded-full bg-emerald-100 dark:bg-emerald-950/70 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto">
                  <FileCheck2 className="w-6 h-6" />
                </div>
                <h4 className="text-base font-bold text-slate-900 dark:text-white">مرحباً بك في فريق المتطوعين!</h4>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  تم تسجيل اسمك ورقم هاتفك بنجاح، وستتواصل معك الجمعية المنظمة للتنسيق وتزويدك بالعتاد اللازم.
                </p>
              </div>
            ) : (
              <form onSubmit={handleJoinSubmit} className="p-5 sm:p-6 space-y-4 overflow-y-auto flex-1">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    الاسم واللقب *
                  </label>
                  <input
                    type="text"
                    required
                    value={volunteerName}
                    onChange={(e) => setVolunteerName(e.target.value)}
                    placeholder="مثال: يحيى سوفي"
                    className="w-full min-h-[42px] px-3 py-2 text-xs sm:text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white rounded-xl focus:bg-white dark:focus:bg-slate-800 focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    رقم الهاتف للتواصل *
                  </label>
                  <input
                    type="tel"
                    required
                    value={volunteerPhone}
                    onChange={(e) => setVolunteerPhone(e.target.value)}
                    placeholder="06XX XX XX XX"
                    className="w-full min-h-[42px] px-3 py-2 text-xs sm:text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white rounded-xl focus:bg-white dark:focus:bg-slate-800 focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div className="p-3 bg-emerald-50 dark:bg-emerald-950/60 rounded-xl border border-emerald-200 dark:border-emerald-800 text-[11px] text-emerald-900 dark:text-emerald-200 space-y-1">
                  <p className="font-bold">المستلزمات المقدمة من الجمعية:</p>
                  <p>{selectedCampaignToJoin.toolsProvided.join(' · ')}</p>
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    className="w-full min-h-[44px] py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs sm:text-sm shadow-md transition-colors"
                  >
                    تأكيد الانضمام لفريق العمل
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Create New Campaign Modal (Responsive) */}
      {isCreatingCampaign && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/60 backdrop-blur-sm overflow-y-auto">
          <div 
            className="relative w-full max-w-lg bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-100 dark:border-slate-800 overflow-hidden my-auto max-h-[90dvh] flex flex-col animate-in fade-in zoom-in-95 duration-200"
            dir="rtl"
          >
            <div className="px-5 sm:px-6 py-4 bg-slate-50 dark:bg-slate-800/80 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-teal-100 dark:bg-teal-950/70 text-teal-800 dark:text-teal-300 flex items-center justify-center font-bold">
                  🌱
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">إطلاق مبادرة أو حملة تنظيف</h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">مدينة الوادي · المبادرات البيئية التشاركية</p>
                </div>
              </div>
              <button 
                onClick={() => setIsCreatingCampaign(false)}
                className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-xl"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="p-5 sm:p-6 space-y-3.5 overflow-y-auto flex-1">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  عنوان المبادرة / الحملة *
                </label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="مثال: حملة تنظيف محيط ساحة النصر وغرس نخيل الزينة"
                  className="w-full min-h-[42px] px-3 py-2 text-xs sm:text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white rounded-xl focus:bg-white dark:focus:bg-slate-800 focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    اسم الجمعية أو الفوج الكشفي *
                  </label>
                  <input
                    type="text"
                    required
                    value={newAssoc}
                    onChange={(e) => setNewAssoc(e.target.value)}
                    placeholder="جمعية أصدقاء البيئة بالوادي"
                    className="w-full min-h-[42px] px-3 py-2 text-xs sm:text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white rounded-xl focus:bg-white dark:focus:bg-slate-800 focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    الحي المستهدف *
                  </label>
                  <select
                    value={newHood}
                    onChange={(e) => setNewHood(e.target.value)}
                    className="w-full min-h-[42px] px-3 py-2 text-xs sm:text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-800 dark:text-white font-medium"
                  >
                    {NEIGHBORHOODS.map(hood => (
                      <option key={hood} value={hood}>{hood}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    تاريخ الحملة *
                  </label>
                  <input
                    type="date"
                    required
                    value={newDate}
                    onChange={(e) => setNewDate(e.target.value)}
                    className="w-full min-h-[42px] px-3 py-2 text-xs sm:text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-800 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    توقيت الانطلاق
                  </label>
                  <input
                    type="text"
                    value={newTime}
                    onChange={(e) => setNewTime(e.target.value)}
                    placeholder="08:00 صباحاً"
                    className="w-full min-h-[42px] px-3 py-2 text-xs sm:text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-800 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    العدد المستهدف
                  </label>
                  <input
                    type="number"
                    value={newVolunteersNeeded}
                    onChange={(e) => setNewVolunteersNeeded(Number(e.target.value))}
                    min={5}
                    max={200}
                    className="w-full min-h-[42px] px-3 py-2 text-xs sm:text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-800 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  أهداف وبرنامج الحملة
                </label>
                <textarea
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  rows={2}
                  placeholder="وصف لنقطة التجمع، الأدوات المتوفرة، والهدف من الحملة..."
                  className="w-full px-3 py-2 text-xs sm:text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-800 dark:text-white resize-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setIsCreatingCampaign(false)}
                  className="min-h-[40px] px-4 py-2 text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="min-h-[40px] px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-md"
                >
                  نشر الحملة في المنصة
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
