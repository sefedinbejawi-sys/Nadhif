import { useEffect, useMemo, useState } from 'react';
import { Navbar, ActiveTab } from './components/Navbar';
import { DemoBanner } from './components/DemoBanner';
import { StatsOverview } from './components/StatsOverview';
import { MapView } from './components/MapView';
import { MunicipalityPortal } from './components/MunicipalityPortal';
import { AssociationsSpace } from './components/AssociationsSpace';
import { CitizenTracker } from './components/CitizenTracker';
import { ReportModal } from './components/ReportModal';
import { ReportDetailModal } from './components/ReportDetailModal';
import { SupabaseModal } from './components/SupabaseModal';
import { Footer } from './components/Footer';
import type { Campaign, WasteReport } from './types';
import { INITIAL_CAMPAIGNS, INITIAL_REPORTS } from './data/mockData';
import { isSupabaseConfigured } from './lib/supabaseClient';
import {
  createCampaign,
  createReport,
  fetchCampaigns,
  fetchReports,
  incrementReportRepeat,
  updateReport,
} from './lib/dataRepository';

export default function App() {
  const demoMode = useMemo(() => new URLSearchParams(window.location.search).get('demo') === '1', []);
  const [reports, setReports] = useState<WasteReport[]>([]);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [myReportedIds, setMyReportedIds] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState<ActiveTab>('overview');
  const [isLoading, setIsLoading] = useState(true);
  const [dataError, setDataError] = useState<string | null>(null);
  const [operationError, setOperationError] = useState<string | null>(null);
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [reportModalCoords, setReportModalCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [selectedReportForDetail, setSelectedReportForDetail] = useState<WasteReport | null>(null);
  const [isSupabaseModalOpen, setIsSupabaseModalOpen] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function loadData() {
      setIsLoading(true);
      setDataError(null);
      if (demoMode) {
        setReports(INITIAL_REPORTS);
        setCampaigns(INITIAL_CAMPAIGNS);
        setMyReportedIds([]);
        setIsLoading(false);
        return;
      }
      if (!isSupabaseConfigured) {
        setReports([]);
        setCampaigns([]);
        setDataError('الوضع الرسمي غير مهيأ: أضف إعدادات Supabase لعرض البيانات البلدية المحفوظة. يمكنك فتح ?demo=1 للمعاينة فقط.');
        setIsLoading(false);
        return;
      }
      try {
        const [loadedReports, loadedCampaigns] = await Promise.all([fetchReports(), fetchCampaigns()]);
        if (!cancelled) {
          setReports(loadedReports);
          setCampaigns(loadedCampaigns);
        }
      } catch (error) {
        if (!cancelled) setDataError(error instanceof Error ? error.message : 'تعذر تحميل البيانات الرسمية.');
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }
    void loadData();
    return () => { cancelled = true; };
  }, [demoMode]);

  const handleAddReport = async (newReport: WasteReport) => {
    setOperationError(null);
    if (demoMode) {
      setReports(prev => [newReport, ...prev]);
      setMyReportedIds(prev => [newReport.id, ...prev.filter(id => id !== newReport.id)]);
      return;
    }
    const savedReport = await createReport(newReport);
    setReports(prev => [savedReport, ...prev]);
    setMyReportedIds(prev => [savedReport.id, ...prev.filter(id => id !== savedReport.id)]);
  };

  const handleUpdateReport = async (nextReport: WasteReport) => {
    setOperationError(null);
    if (demoMode) {
      setReports(prev => prev.map(report => report.id === nextReport.id ? nextReport : report));
      setSelectedReportForDetail(prev => prev?.id === nextReport.id ? nextReport : prev);
      return;
    }
    const savedReport = await updateReport(nextReport);
    setReports(prev => prev.map(report => report.id === savedReport.id ? savedReport : report));
    setSelectedReportForDetail(prev => prev?.id === savedReport.id ? savedReport : prev);
  };

  const handleConfirmReportRepeat = async (reportId: string) => {
    setOperationError(null);
    if (demoMode) {
      setReports(prev => prev.map(report => report.id === reportId ? { ...report, repeatCount: report.repeatCount + 1 } : report));
      return;
    }
    const savedReport = await incrementReportRepeat(reportId);
    setReports(prev => prev.map(report => report.id === savedReport.id ? savedReport : report));
    setSelectedReportForDetail(prev => prev?.id === savedReport.id ? savedReport : prev);
  };

  const handleAddCampaign = async (newCampaign: Campaign) => {
    setOperationError(null);
    if (demoMode) {
      setCampaigns(prev => [newCampaign, ...prev]);
      return;
    }
    const savedCampaign = await createCampaign(newCampaign);
    setCampaigns(prev => [savedCampaign, ...prev]);
  };

  const handleJoinCampaign = async (campaignId: string) => {
    setOperationError(null);
    if (demoMode) {
      setCampaigns(prev => prev.map(campaign => campaign.id === campaignId ? { ...campaign, volunteersRegistered: campaign.volunteersRegistered + 1 } : campaign));
      return;
    }
    setOperationError('تسجيل المتطوعين سيُفعّل بعد إضافة Auth وسياسة volunteers في المرحلة الثانية. لم يتم الادعاء بحفظ العملية.');
    throw new Error('تسجيل المتطوعين غير مفعّل في المصدر الرسمي بعد.');
  };

  const handleResetData = () => {
    if (demoMode) {
      setReports(INITIAL_REPORTS);
      setCampaigns(INITIAL_CAMPAIGNS);
      setMyReportedIds([]);
    }
  };

  const handleRequestReportAtLocation = (lat: number, lng: number) => {
    setReportModalCoords({ lat, lng });
    setIsReportModalOpen(true);
  };

  const newReportsCount = reports.filter(report => report.status === 'new').length;
  const isReady = !isLoading && !dataError;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-800" dir="rtl">
      <DemoBanner onResetData={handleResetData} onOpenSupabaseModal={() => setIsSupabaseModalOpen(true)} />
      {dataError && (
        <div className="mx-auto mt-3 w-[calc(100%-1.5rem)] max-w-7xl rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-950" role="status">
          {dataError}
        </div>
      )}
      {operationError && (
        <div className="mx-auto mt-3 w-[calc(100%-1.5rem)] max-w-7xl rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-950" role="alert">
          {operationError}
        </div>
      )}
      <Navbar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        onOpenReportModal={() => { setReportModalCoords(null); setIsReportModalOpen(true); }}
        reportsCount={reports.length}
        newReportsCount={newReportsCount}
      />
      <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 lg:px-8 pt-4 sm:pt-6 pb-24 md:pb-12">
        {isLoading && <div className="rounded-3xl bg-white p-10 text-center text-sm text-slate-500">جاري تحميل البيانات الرسمية...</div>}
        {isReady && activeTab === 'overview' && <StatsOverview reports={reports} campaigns={campaigns} onOpenReportModal={() => { setReportModalCoords(null); setIsReportModalOpen(true); }} onNavigateToTab={setActiveTab} />}
        {isReady && activeTab === 'map' && <div className="space-y-4"><div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2"><div><h1 className="text-xl font-extrabold text-slate-900">خريطة النقاط السوداء الحية - مدينة الوادي</h1><p className="text-xs text-slate-500">انقر على نقطة لمعاينتها أو حدد موقعاً جديداً للإبلاغ.</p></div><button onClick={() => { setReportModalCoords(null); setIsReportModalOpen(true); }} className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold self-start sm:self-auto">+ إبلاغ عن نقطة سوداء</button></div><MapView reports={reports} selectedReportId={selectedReportForDetail?.id || null} onSelectReport={setSelectedReportForDetail} onRequestReportAtLocation={handleRequestReportAtLocation} /></div>}
        {isReady && activeTab === 'municipality' && <MunicipalityPortal reports={reports} onUpdateReport={async report => { try { await handleUpdateReport(report); } catch (error) { setOperationError(error instanceof Error ? error.message : 'تعذر حفظ التحديث.'); } }} onViewReportDetails={setSelectedReportForDetail} />}
        {isReady && activeTab === 'associations' && <AssociationsSpace campaigns={campaigns} onAddCampaign={async campaign => { try { await handleAddCampaign(campaign); } catch (error) { setOperationError(error instanceof Error ? error.message : 'تعذر حفظ الحملة.'); } }} onJoinCampaign={async campaignId => { try { await handleJoinCampaign(campaignId); } catch { /* Error is shown above. */ } }} />}
        {isReady && activeTab === 'tracking' && <CitizenTracker reports={reports} myReportedIds={myReportedIds} onSelectReport={setSelectedReportForDetail} onOpenReportModal={() => { setReportModalCoords(null); setIsReportModalOpen(true); }} />}
      </main>
      <ReportModal isOpen={isReportModalOpen} onClose={() => setIsReportModalOpen(false)} onSubmitReport={async report => { try { await handleAddReport(report); } catch (error) { setOperationError(error instanceof Error ? error.message : 'تعذر حفظ البلاغ.'); throw error; } }} initialCoords={reportModalCoords} />
      <ReportDetailModal report={selectedReportForDetail} onClose={() => setSelectedReportForDetail(null)} onConfirmReportRepeat={reportId => { void handleConfirmReportRepeat(reportId).catch(error => setOperationError(error instanceof Error ? error.message : 'تعذر تسجيل التأكيد.')); }} />
      <SupabaseModal isOpen={isSupabaseModalOpen} onClose={() => setIsSupabaseModalOpen(false)} />
      <Footer onOpenReportModal={() => { setReportModalCoords(null); setIsReportModalOpen(true); }} onOpenSupabaseModal={() => setIsSupabaseModalOpen(true)} />
    </div>
  );
}
