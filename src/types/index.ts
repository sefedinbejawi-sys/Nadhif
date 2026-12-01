export type WasteType = 
  | 'household'       // نفايات منزلية متراكمة
  | 'construction'    // ردم وبقايا بناء
  | 'plastic'         // نفايات بلاستيكية وأكياس
  | 'bulky'           // نفايات صلبة وأثاث قديم
  | 'palm_waste'      // مخلفات نخيل وزراعة
  | 'hazardous';      // نفايات خطرة أو بطاريات

export type ReportSeverity = 'low' | 'medium' | 'high' | 'critical';

export type ReportStatus = 
  | 'new'           // جديد / قيد المراجعة
  | 'assigned'      // تم التعيين لفريق النظافة
  | 'in_progress'   // التدخل جاري الآن
  | 'cleaned'       // تم التنظيف والقضاء على النقطة
  | 'rejected';     // بلاغ مكرر أو ملغى

export interface WasteReport {
  id: string; // e.g., OUE-2026-001
  title: string;
  description: string;
  neighborhood: string;
  address: string;
  lat: number;
  lng: number;
  wasteType: WasteType;
  severity: ReportSeverity;
  status: ReportStatus;
  createdAt: string;
  updatedAt: string;
  photoBefore: string;
  photoAfter?: string;
  reporterName?: string;
  reporterPhone?: string;
  assignedTeam?: string;
  priority?: 'normal' | 'high' | 'urgent';
  cleanNotes?: string;
  cleanedDate?: string;
  repeatCount: number;
}

export interface Campaign {
  id: string;
  title: string;
  associationName: string;
  neighborhood: string;
  targetDate: string;
  targetTime: string;
  description: string;
  volunteersNeeded: number;
  volunteersRegistered: number;
  toolsProvided: string[];
  status: 'upcoming' | 'ongoing' | 'completed';
  coverImage: string;
  beforeImage?: string;
  afterImage?: string;
  wasteCollectedBags?: number;
}

export interface VolunteerRegistration {
  id: string;
  campaignId: string;
  name: string;
  phone: string;
  bloodType?: string;
  registeredAt: string;
}

export interface NeighborhoodStat {
  name: string;
  total: number;
  cleaned: number;
  inProgress: number;
}
