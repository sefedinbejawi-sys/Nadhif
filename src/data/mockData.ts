import { WasteReport, Campaign } from '../types';

// Real asset imports
import elOuedHero from '../assets/images/el_oued_city_clean_oasis_1791965974739.jpg';
import wasteDebris from '../assets/images/waste_report_debris_1791965974625.jpg';
import cleanAfter from '../assets/images/clean_after_intervention_1791965974759.jpg';
import volunteersImg from '../assets/images/volunteers_cleanup_campaign_1791965974896.jpg';

export { elOuedHero, wasteDebris, cleanAfter, volunteersImg };

export const EL_OUED_COORDINATES = {
  lat: 33.3676,
  lng: 6.8516,
  zoom: 14,
};

export const NEIGHBORHOODS = [
  'حي 19 مارس',
  'حي تكسبت',
  'حي الأصنام',
  'حي الأعشاش',
  'حي سيدي مستور',
  'حي النخلة',
  'حي المجاهدين',
  'حي الشط',
  'حي الرمال',
  'حي النور',
  'حي قمار',
];

export const WASTE_TYPES_CONFIG: Record<string, { label: string; icon: string; color: string }> = {
  household: { label: 'نفايات منزلية متراكمة', icon: '🗑️', color: 'text-amber-700 bg-amber-50 border-amber-200 dark:text-amber-300 dark:bg-amber-950/60 dark:border-amber-800/60' },
  construction: { label: 'ردم ومخلفات بناء', icon: '🧱', color: 'text-stone-700 bg-stone-50 border-stone-200 dark:text-stone-300 dark:bg-stone-900/60 dark:border-stone-700' },
  plastic: { label: 'أكياس وبلاستيك متطاير', icon: '🥤', color: 'text-blue-700 bg-blue-50 border-blue-200 dark:text-blue-300 dark:bg-blue-950/60 dark:border-blue-800/60' },
  bulky: { label: 'نفايات صلبة وأثاث قديم', icon: '🛋️', color: 'text-purple-700 bg-purple-50 border-purple-200 dark:text-purple-300 dark:bg-purple-950/60 dark:border-purple-800/60' },
  palm_waste: { label: 'مخلفات نخيل وزراعة واحات', icon: '🌴', color: 'text-emerald-700 bg-emerald-50 border-emerald-200 dark:text-emerald-300 dark:bg-emerald-950/60 dark:border-emerald-800/60' },
  hazardous: { label: 'نفايات خطرة / بطاريات / طبية', icon: '⚠️', color: 'text-rose-700 bg-rose-50 border-rose-200 dark:text-rose-300 dark:bg-rose-950/60 dark:border-rose-800/60' },
};

export const STATUS_CONFIG: Record<string, { label: string; dotColor: string; badgeColor: string }> = {
  new: { label: 'بلاغ جديد (قيد التدقيق)', dotColor: 'bg-rose-500', badgeColor: 'text-rose-700 bg-rose-50 border-rose-200 dark:text-rose-300 dark:bg-rose-950/60 dark:border-rose-800/60' },
  assigned: { label: 'تم تعيين الفريق', dotColor: 'bg-amber-500', badgeColor: 'text-amber-700 bg-amber-50 border-amber-200 dark:text-amber-300 dark:bg-amber-950/60 dark:border-amber-800/60' },
  in_progress: { label: 'التدخل جاري ميدانيًا', dotColor: 'bg-sky-500', badgeColor: 'text-sky-700 bg-sky-50 border-sky-200 dark:text-sky-300 dark:bg-sky-950/60 dark:border-sky-800/60' },
  cleaned: { label: 'تم القضاء على النقطة', dotColor: 'bg-emerald-500', badgeColor: 'text-emerald-700 bg-emerald-50 border-emerald-200 dark:text-emerald-300 dark:bg-emerald-950/60 dark:border-emerald-800/60' },
  rejected: { label: 'ملغى / غير مطابق', dotColor: 'bg-slate-400', badgeColor: 'text-slate-600 bg-slate-100 border-slate-200 dark:text-slate-300 dark:bg-slate-800 dark:border-slate-700' },
};

export const INITIAL_REPORTS: WasteReport[] = [
  {
    id: 'OUE-2026-001',
    title: 'تراكم ردم البناء والنفايات قرب مقبرة سيدي مستور',
    description: 'رمي عشوائي لردوم خرسانية وأكياس قمامة منزلية على قارعة الطريق المؤدي للمقبرة، مما يشوه المظهر ويعرقل حركة المرور.',
    neighborhood: 'حي سيدي مستور',
    address: 'شارع المقبرة، المحايد للمدخل الغربي',
    lat: 33.3618,
    lng: 6.8612,
    wasteType: 'construction',
    severity: 'critical',
    status: 'in_progress',
    createdAt: '2026-10-12T09:30:00Z',
    updatedAt: '2026-10-13T14:15:00Z',
    photoBefore: wasteDebris,
    reporterName: 'عبد الرحمن سوفي',
    reporterPhone: '0661234567',
    assignedTeam: 'شاحنة البلدية رقم 04 + جرافة التدخل السريع',
    priority: 'urgent',
    repeatCount: 6,
  },
  {
    id: 'OUE-2026-002',
    title: 'نقطة سوداء لأكياس البلاستيك المتطايرة بجانب حائط تكسبت',
    description: 'تجمع هائل لأكياس البلاستيك والعلب الكرتونية محاصرة بأشجار النخيل قرب السوق الأسبوعي القديم بسبب الرياح.',
    neighborhood: 'حي تكسبت',
    address: 'طريق النخيل، بجانب الساحة الخلفية',
    lat: 33.3725,
    lng: 6.8631,
    wasteType: 'plastic',
    severity: 'medium',
    status: 'cleaned',
    createdAt: '2026-10-08T11:00:00Z',
    updatedAt: '2026-10-10T16:00:00Z',
    photoBefore: wasteDebris,
    photoAfter: cleanAfter,
    reporterName: 'فاطمة الزهراء ع.',
    assignedTeam: 'فرقة النظافة اليدوية لحي تكسبت',
    cleanedDate: '2026-10-10T16:00:00Z',
    cleanNotes: 'تم كنس الساحة وجمع 45 كيس بلاستيكي وتنسيق الحزام الأخضر بالكامل بمساعدة شباب الحي.',
    repeatCount: 12,
  },
  {
    id: 'OUE-2026-003',
    title: 'تفريغ عشوائي لمخلفات تقليم النخيل والجريد الجاف',
    description: 'كومة ضخمة من الجريد ومخلفات الواحات تشكل خطر نشوب حريق بجوار المنازل الشعبية في حي 19 مارس.',
    neighborhood: 'حي 19 مارس',
    address: 'الزنقة رقم 7 متفرع من نهج الشهداء',
    lat: 33.3648,
    lng: 6.8475,
    wasteType: 'palm_waste',
    severity: 'high',
    status: 'new',
    createdAt: '2026-10-13T18:20:00Z',
    updatedAt: '2026-10-13T18:20:00Z',
    photoBefore: wasteDebris,
    reporterName: 'محمد لمين',
    reporterPhone: '0550987654',
    priority: 'high',
    repeatCount: 3,
  },
  {
    id: 'OUE-2026-004',
    title: 'مفرغة فوضوية للنفايات المنزلية خلف محطة المسافرين',
    description: 'تراكم نفايات عضوية متحللة تصدر روائح كريهة وتجلب الكلاب الضالة بالقرب من حي الأصنام.',
    neighborhood: 'حي الأصنام',
    address: 'المساحة المحاذية للمحطة البرية القديمة',
    lat: 33.3688,
    lng: 6.8542,
    wasteType: 'household',
    severity: 'critical',
    status: 'assigned',
    createdAt: '2026-10-11T08:10:00Z',
    updatedAt: '2026-10-12T10:00:00Z',
    photoBefore: wasteDebris,
    reporterName: 'ياسين ح.',
    assignedTeam: 'شاحنة الدك الميكانيكية رقم 02',
    priority: 'urgent',
    repeatCount: 9,
  },
  {
    id: 'OUE-2026-005',
    title: 'تنظيف مساحة لعب الأطفال ومحيط المستوصف',
    description: 'تم التخلص نهائياً من بقايا الأثاث المكسور والنفايات الصلبة التي كانت تعيق الأطفال وتلوث الحي.',
    neighborhood: 'حي الأعشاش',
    address: 'ساحة مسجد النور، حي الأعشاش',
    lat: 33.3762,
    lng: 6.8519,
    wasteType: 'bulky',
    severity: 'medium',
    status: 'cleaned',
    createdAt: '2026-10-05T14:00:00Z',
    updatedAt: '2026-10-07T11:30:00Z',
    photoBefore: wasteDebris,
    photoAfter: cleanAfter,
    reporterName: 'أحمد التومي',
    assignedTeam: 'فريق بلدية الوادي + متطوعي جمعية بصمة',
    cleanedDate: '2026-10-07T11:30:00Z',
    cleanNotes: 'تم رفع 3 شاحنات أثاث وردم وتسوية الأرضية الرملية وتثبيت حاويات نفايات جديدة.',
    repeatCount: 15,
  },
  {
    id: 'OUE-2026-006',
    title: 'تراكم إطارات مطاطية قديمة وخردة حديدية',
    description: 'وجود إطارات سيارات ومواد قابلة للاشتعال في أرض مهجورة قرب حي المجاهدين.',
    neighborhood: 'حي المجاهدين',
    address: 'المنطقة الصناعية المصغرة، مخرج المدينة',
    lat: 33.3695,
    lng: 6.8715,
    wasteType: 'hazardous',
    severity: 'high',
    status: 'new',
    createdAt: '2026-10-13T21:40:00Z',
    updatedAt: '2026-10-13T21:40:00Z',
    photoBefore: wasteDebris,
    reporterName: 'سليم كواشي',
    priority: 'normal',
    repeatCount: 2,
  },
];

export const INITIAL_CAMPAIGNS: Campaign[] = [
  {
    id: 'CMP-2026-01',
    title: 'مبادرة "وادينا خالي من البلاستيك" بحي تكسبت',
    associationName: 'جمعية بصمة شباب الوادي للتنمية والبيئة',
    neighborhood: 'حي تكسبت',
    targetDate: '2026-10-18',
    targetTime: '08:30 صباحاً',
    description: 'حملة شعبية تشاركية بمشاركة شباب وأعيان الحي لإزالة الأكياس البلاستيكية من محيط غابات النخيل وغرس 50 شجيرة مقاومة للمناخ الصحراوي.',
    volunteersNeeded: 35,
    volunteersRegistered: 28,
    toolsProvided: ['قفازات واقية سميكة', 'أكياس صديقة للبيئة', 'ملاقط جمع النفايات', 'مياه شرب وعصير تمور'],
    status: 'upcoming',
    coverImage: volunteersImg,
    beforeImage: wasteDebris,
    afterImage: cleanAfter,
    wasteCollectedBags: 0,
  },
  {
    id: 'CMP-2026-02',
    title: 'تطهير وتشجير محيط واد الرمال وقوس النصر',
    associationName: 'جمعية حماية البيئة والتراث السوفي',
    neighborhood: 'حي الأصنام',
    targetDate: '2026-10-25',
    targetTime: '07:00 صباحاً',
    description: 'تنظيف شامل للردوم والمخلفات التاريخية في ساحات المدينة القديمة ذات القباب البيضاء وتزيين الأرصفة بطلاء بيئي.',
    volunteersNeeded: 50,
    volunteersRegistered: 41,
    toolsProvided: ['عربات يدوية', 'مجارف حديدية', 'شاحنة لنقل الردم', 'سترات عاكسة خضراء'],
    status: 'upcoming',
    coverImage: elOuedHero,
    beforeImage: wasteDebris,
    afterImage: cleanAfter,
    wasteCollectedBags: 0,
  },
  {
    id: 'CMP-2026-03',
    title: 'حملة إزالة النقطة السوداء بساحة مسجد سيدي مستور',
    associationName: 'فوج الفداء للكشافة الإسلامية الجزائرية - الوادي',
    neighborhood: 'حي سيدي مستور',
    targetDate: '2026-10-08',
    targetTime: '09:00 صباحاً',
    description: 'تم بنجاح استئصال مفرغة عشوائية كانت تؤرق المصلين وتلاميذ المدرسة الابتدائية المجاورة وتحويل المكان لساحة نظيفة وآمنة.',
    volunteersNeeded: 30,
    volunteersRegistered: 34,
    toolsProvided: ['أكياس متينة', 'معقمات', 'حاويات مفرزة'],
    status: 'completed',
    coverImage: volunteersImg,
    beforeImage: wasteDebris,
    afterImage: cleanAfter,
    wasteCollectedBags: 82,
  },
];

// Local Storage Keys for Default/Demo Data Persistence
const REPORTS_STORAGE_KEY = 'el_oued_clean_reports_v1';
const CAMPAIGNS_STORAGE_KEY = 'el_oued_clean_campaigns_v1';
const MY_REPORTS_KEY = 'el_oued_my_reported_ids';

export function loadReports(): WasteReport[] {
  try {
    const raw = localStorage.getItem(REPORTS_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(REPORTS_STORAGE_KEY, JSON.stringify(INITIAL_REPORTS));
      return INITIAL_REPORTS;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : INITIAL_REPORTS;
  } catch (e) {
    console.error('Failed to parse reports from localStorage', e);
    return INITIAL_REPORTS;
  }
}

export function saveReports(reports: WasteReport[]): void {
  try {
    localStorage.setItem(REPORTS_STORAGE_KEY, JSON.stringify(reports));
  } catch (e) {
    console.error('Failed to save reports to localStorage', e);
  }
}

export function loadCampaigns(): Campaign[] {
  try {
    const raw = localStorage.getItem(CAMPAIGNS_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(CAMPAIGNS_STORAGE_KEY, JSON.stringify(INITIAL_CAMPAIGNS));
      return INITIAL_CAMPAIGNS;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : INITIAL_CAMPAIGNS;
  } catch (e) {
    console.error('Failed to parse campaigns from localStorage', e);
    return INITIAL_CAMPAIGNS;
  }
}

export function saveCampaigns(campaigns: Campaign[]): void {
  try {
    localStorage.setItem(CAMPAIGNS_STORAGE_KEY, JSON.stringify(campaigns));
  } catch (e) {
    console.error('Failed to save campaigns to localStorage', e);
  }
}

export function getMyReportedIds(): string[] {
  try {
    const raw = localStorage.getItem(MY_REPORTS_KEY);
    return raw ? JSON.parse(raw) : ['OUE-2026-001', 'OUE-2026-003'];
  } catch {
    return ['OUE-2026-001', 'OUE-2026-003'];
  }
}

export function saveMyReportId(id: string): void {
  try {
    const existing = getMyReportedIds();
    if (!existing.includes(id)) {
      existing.unshift(id);
      localStorage.setItem(MY_REPORTS_KEY, JSON.stringify(existing));
    }
  } catch (e) {
    console.error('Failed to save my report ID', e);
  }
}

export function resetMockData(): void {
  try {
    localStorage.setItem(REPORTS_STORAGE_KEY, JSON.stringify(INITIAL_REPORTS));
    localStorage.setItem(CAMPAIGNS_STORAGE_KEY, JSON.stringify(INITIAL_CAMPAIGNS));
    localStorage.setItem(MY_REPORTS_KEY, JSON.stringify(['OUE-2026-001', 'OUE-2026-003']));
  } catch (e) {
    console.error('Failed to reset mock data', e);
  }
}
