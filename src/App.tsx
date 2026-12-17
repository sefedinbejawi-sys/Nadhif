import { useEffect, useState } from 'react';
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
import { OfflineIndicator } from './components/OfflineIndicator';
import type { Campaign, WasteReport } from './types';
import {
  getMyReportedIds,
  loadCampaigns,
  loadReports,
  resetMockData,
  saveCampaigns,
  saveMyReportId,
  saveReports,
} from './data/mockData';

export default function App() {
  const [reports, setReports] = useState<WasteReport[]>([]);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [myReportedIds, setMyReportedIds] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState<ActiveTab>('overview');
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [reportModalCoords, setReportModalCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [selectedReportForDetail, setSelectedReportForDetail] = useState<WasteReport | null>(null);
  const [isSupabaseModalOpen, setIsSupabaseModalOpen] = useState(false);

  // Load default/mock data immediately from localStorage without connecting to any external database
  useEffect(() => {
    setReports(loadReports());
    setCampaigns(loadCampaigns());
    setMyReportedIds(getMyReportedIds());
  }, []);

  const handleAddReport = async (newReport: WasteReport) => {
    const updated = [newReport, ...reports];
    setReports(updated);
    saveReports(updated);

    saveMyReportId(newReport.id);
    setMyReportedIds(prev => [newReport.id, ...prev.filter(id => id !== newReport.id)]);
  };

  const handleUpdateReport = async (updatedReport: WasteReport) => {
    const updated = reports.map(report =>
      report.id === updatedReport.id ? updatedReport : report
    );
    setReports(updated);
    saveReports(updated);

    if (selectedReportForDetail && selectedReportForDetail.id === updatedReport.id) {
      setSelectedReportForDetail(updatedReport);
    }
  };

  const handleConfirmReportRepeat = (reportId: string) => {
    const updated = reports.map(report =>
      report.id === reportId
        ? { ...report, repeatCount: report.repeatCount + 1 }
        : report
    );
    setReports(updated);
    saveReports(updated);

    setSelectedReportForDetail(prev =>
      prev?.id === reportId ? { ...prev, repeatCount: prev.repeatCount + 1 } : prev
    );
  };

  const handleAddCampaign = (newCampaign: Campaign) => {
    const updated = [newCampaign, ...campaigns];
    setCampaigns(updated);
    saveCampaigns(updated);
  };

  const handleJoinCampaign = (campaignId: string, _name: string, _phone: string) => {
    const updated = campaigns.map(campaign =>
      campaign.id === campaignId
        ? { ...campaign, volunteersRegistered: campaign.volunteersRegistered + 1 }
        : campaign
    );
    setCampaigns(updated);
    saveCampaigns(updated);
  };

  const handleResetData = () => {
    resetMockData();
    setReports(loadReports());
    setCampaigns(loadCampaigns());
    setMyReportedIds(getMyReportedIds());
    setSelectedReportForDetail(null);
  };

  const handleRequestReportAtLocation = (lat: number, lng: number) => {
    setReportModalCoords({ lat, lng });
    setIsReportModalOpen(true);
  };

  const newReportsCount = reports.filter(report => report.status === 'new').length;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-800" dir="rtl">
      <DemoBanner
        onResetData={handleResetData}
        onOpenSupabaseModal={() => setIsSupabaseModalOpen(true)}
      />

      <Navbar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        onOpenReportModal={() => {
          setReportModalCoords(null);
          setIsReportModalOpen(true);
        }}
        reportsCount={reports.length}
        newReportsCount={newReportsCount}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 lg:px-8 pt-4 sm:pt-6 pb-24 md:pb-12">
        {activeTab === 'overview' && (
          <StatsOverview
            reports={reports}
            campaigns={campaigns}
            onOpenReportModal={() => {
              setReportModalCoords(null);
              setIsReportModalOpen(true);
            }}
            onNavigateToTab={setActiveTab}
          />
        )}

        {activeTab === 'map' && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h1 className="text-xl font-extrabold text-slate-900">
                  خريطة النقاط السوداء الحية - مدينة الوادي
                </h1>
                <p className="text-xs text-slate-500">
                  انقر على أي نقطة لمعاينتها أو حدد موقعاً جديداً على الخريطة للتبليغ الفوري عنه
                </p>
              </div>
              <button
                onClick={() => {
                  setReportModalCoords(null);
                  setIsReportModalOpen(true);
                }}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-sm transition-colors self-start sm:self-auto"
              >
                + إبلاغ عن نقطة سوداء
              </button>
            </div>
            <MapView
              reports={reports}
              selectedReportId={selectedReportForDetail?.id || null}
              onSelectReport={setSelectedReportForDetail}
              onRequestReportAtLocation={handleRequestReportAtLocation}
            />
          </div>
        )}

        {activeTab === 'municipality' && (
          <MunicipalityPortal
            reports={reports}
            onUpdateReport={handleUpdateReport}
            onViewReportDetails={setSelectedReportForDetail}
          />
        )}

        {activeTab === 'associations' && (
          <AssociationsSpace
            campaigns={campaigns}
            onAddCampaign={handleAddCampaign}
            onJoinCampaign={handleJoinCampaign}
          />
        )}

        {activeTab === 'tracking' && (
          <CitizenTracker
            reports={reports}
            myReportedIds={myReportedIds}
            onSelectReport={setSelectedReportForDetail}
            onOpenReportModal={() => {
              setReportModalCoords(null);
              setIsReportModalOpen(true);
            }}
          />
        )}
      </main>

      <ReportModal
        isOpen={isReportModalOpen}
        onClose={() => setIsReportModalOpen(false)}
        onSubmitReport={handleAddReport}
        initialCoords={reportModalCoords}
      />

      <ReportDetailModal
        report={selectedReportForDetail}
        onClose={() => setSelectedReportForDetail(null)}
        onConfirmReportRepeat={handleConfirmReportRepeat}
      />

      <SupabaseModal
        isOpen={isSupabaseModalOpen}
        onClose={() => setIsSupabaseModalOpen(false)}
      />

      <Footer
        onOpenReportModal={() => {
          setReportModalCoords(null);
          setIsReportModalOpen(true);
        }}
        onOpenSupabaseModal={() => setIsSupabaseModalOpen(true)}
      />

      <OfflineIndicator />
    </div>
  );
}
