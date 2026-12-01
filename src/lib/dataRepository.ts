import type { Campaign, WasteReport } from '../types';
import { requireSupabase } from './supabaseClient';

type ReportRow = {
  id: string;
  title: string;
  description: string;
  neighborhood: string;
  address: string | null;
  lat: number;
  lng: number;
  waste_type: WasteReport['wasteType'];
  severity: WasteReport['severity'];
  status: WasteReport['status'];
  workflow_stage?: string;
  photo_before: string;
  photo_after: string | null;
  reporter_name?: string | null;
  reporter_phone?: string | null;
  assigned_team: string | null;
  priority: WasteReport['priority'] | null;
  clean_notes: string | null;
  cleaned_date: string | null;
  repeat_count: number;
  created_at: string;
  updated_at: string;
};

type CampaignRow = {
  id: string;
  title: string;
  association_name: string;
  neighborhood: string;
  target_date: string;
  target_time: string;
  description: string;
  volunteers_needed: number;
  volunteers_registered: number;
  tools_provided: string[];
  status: Campaign['status'];
  cover_image: string | null;
  before_image: string | null;
  after_image: string | null;
  waste_collected_bags: number;
};

const reportFromRow = (row: ReportRow): WasteReport => ({
  id: row.id,
  title: row.title,
  description: row.description,
  neighborhood: row.neighborhood,
  address: row.address || '',
  lat: row.lat,
  lng: row.lng,
  wasteType: row.waste_type,
  severity: row.severity,
  status: row.status,
  photoBefore: row.photo_before,
  photoAfter: row.photo_after || undefined,
  reporterName: row.reporter_name || undefined,
  reporterPhone: row.reporter_phone || undefined,
  assignedTeam: row.assigned_team || undefined,
  priority: row.priority || undefined,
  cleanNotes: row.clean_notes || undefined,
  cleanedDate: row.cleaned_date || undefined,
  repeatCount: row.repeat_count,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
});

const workflowStageForStatus: Record<WasteReport['status'], string> = {
  new: 'received',
  assigned: 'assigned',
  in_progress: 'intervention_started',
  cleaned: 'completion_documented',
  rejected: 'rejected',
};

const campaignFromRow = (row: CampaignRow): Campaign => ({
  id: row.id,
  title: row.title,
  associationName: row.association_name,
  neighborhood: row.neighborhood,
  targetDate: row.target_date,
  targetTime: row.target_time,
  description: row.description,
  volunteersNeeded: row.volunteers_needed,
  volunteersRegistered: row.volunteers_registered,
  toolsProvided: row.tools_provided || [],
  status: row.status,
  coverImage: row.cover_image || '',
  beforeImage: row.before_image || undefined,
  afterImage: row.after_image || undefined,
  wasteCollectedBags: row.waste_collected_bags,
});

const reportToRow = (report: WasteReport) => ({
  id: report.id,
  title: report.title,
  description: report.description,
  neighborhood: report.neighborhood,
  address: report.address || null,
  lat: report.lat,
  lng: report.lng,
  waste_type: report.wasteType,
  severity: report.severity,
  status: report.status,
  workflow_stage: workflowStageForStatus[report.status],
  photo_before: report.photoBefore,
  photo_after: report.photoAfter || null,
  reporter_name: report.reporterName || null,
  reporter_phone: report.reporterPhone || null,
  assigned_team: report.assignedTeam || null,
  priority: report.priority || 'normal',
  clean_notes: report.cleanNotes || null,
  cleaned_date: report.cleanedDate || null,
  repeat_count: report.repeatCount,
  created_at: report.createdAt,
  updated_at: report.updatedAt,
});

export async function fetchReports(): Promise<WasteReport[]> {
  const { data, error } = await requireSupabase().from('report_public').select('*').order('created_at', { ascending: false });
  if (error) throw new Error(`تعذر تحميل البلاغات: ${error.message}`);
  return (data as ReportRow[]).map(reportFromRow);
}

export async function fetchAdminReports(): Promise<WasteReport[]> {
  const { data, error } = await requireSupabase().from('reports').select('*').order('created_at', { ascending: false });
  if (error) throw new Error(`تعذر تحميل بلاغات الإدارة: ${error.message}`);
  return (data as ReportRow[]).map(reportFromRow);
}

export async function fetchCampaigns(): Promise<Campaign[]> {
  const { data, error } = await requireSupabase().from('campaigns').select('*').order('target_date', { ascending: true });
  if (error) throw new Error(`تعذر تحميل الحملات: ${error.message}`);
  return (data as CampaignRow[]).map(campaignFromRow);
}

export async function createReport(report: WasteReport): Promise<WasteReport> {
  const client = requireSupabase();
  const { error } = await client.from('reports').insert(reportToRow(report));
  if (error) throw new Error(`تعذر حفظ البلاغ: ${error.message}`);
  const { data, error: readError } = await client.from('report_public').select('*').eq('id', report.id).single();
  if (readError || !data) throw new Error(`تم الحفظ لكن تعذر تأكيد البلاغ من المصدر الرسمي: ${readError?.message || 'لا توجد نتيجة'}`);
  return reportFromRow(data as ReportRow);
}

export async function updateReport(report: WasteReport): Promise<WasteReport> {
  const { data, error } = await requireSupabase().from('reports').update(reportToRow(report)).eq('id', report.id).select('*').single();
  if (error) throw new Error(`تعذر حفظ تحديث البلاغ: ${error.message}`);
  if (!data) throw new Error('لم يُرجع الخادم التحديث المحفوظ. لم يتم تأكيد العملية.');
  return reportFromRow(data as ReportRow);
}

export async function incrementReportRepeat(reportId: string): Promise<WasteReport> {
  const client = requireSupabase();
  const { data, error } = await client.rpc('increment_report_repeat', { report_id_input: reportId });
  if (error) throw new Error(`تعذر تسجيل التكرار: ${error.message}`);
  if (!data) throw new Error('لم يُرجع الخادم البلاغ بعد تسجيل التكرار.');
  return reportFromRow(data as ReportRow);
}

export async function createCampaign(campaign: Campaign): Promise<Campaign> {
  const row = {
    id: campaign.id,
    title: campaign.title,
    association_name: campaign.associationName,
    neighborhood: campaign.neighborhood,
    target_date: campaign.targetDate,
    target_time: campaign.targetTime,
    description: campaign.description,
    volunteers_needed: campaign.volunteersNeeded,
    volunteers_registered: campaign.volunteersRegistered,
    tools_provided: campaign.toolsProvided,
    status: campaign.status,
    cover_image: campaign.coverImage || null,
    before_image: campaign.beforeImage || null,
    after_image: campaign.afterImage || null,
    waste_collected_bags: campaign.wasteCollectedBags || 0,
  };
  const { data, error } = await requireSupabase().from('campaigns').insert(row).select('*').single();
  if (error) throw new Error(`تعذر حفظ الحملة: ${error.message}`);
  if (!data) throw new Error('لم يُرجع الخادم الحملة المحفوظة.');
  return campaignFromRow(data as CampaignRow);
}
