import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { 
  Filter, 
  MapPin, 
  Crosshair, 
  Eye, 
  CheckCircle2, 
  AlertTriangle, 
  Clock, 
  Plus, 
  Search,
  List,
  Map as MapIcon,
  ChevronLeft,
  Navigation
} from 'lucide-react';
import { WasteReport, ReportStatus } from '../types';
import { EL_OUED_COORDINATES, NEIGHBORHOODS, STATUS_CONFIG, WASTE_TYPES_CONFIG } from '../data/mockData';

interface MapViewProps {
  reports: WasteReport[];
  selectedReportId: string | null;
  onSelectReport: (report: WasteReport) => void;
  onRequestReportAtLocation: (lat: number, lng: number) => void;
}

export function MapView({
  reports,
  selectedReportId,
  onSelectReport,
  onRequestReportAtLocation,
}: MapViewProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const tempMarkerRef = useRef<L.Marker | null>(null);

  const [statusFilter, setStatusFilter] = useState<'all' | ReportStatus>('all');
  const [selectedNeighborhood, setSelectedNeighborhood] = useState<string>('all');
  const [clickedCoord, setClickedCoord] = useState<{ lat: number; lng: number } | null>(null);
  const [isLocating, setIsLocating] = useState(false);
  const [locationNotice, setLocationNotice] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Mobile view mode: 'map' or 'list'
  const [mobileViewMode, setMobileViewMode] = useState<'map' | 'list'>('map');

  // Filtered reports
  const filteredReports = reports.filter(r => {
    if (statusFilter !== 'all' && r.status !== statusFilter) return false;
    if (selectedNeighborhood !== 'all' && r.neighborhood !== selectedNeighborhood) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const match = r.id.toLowerCase().includes(q) || 
                    r.title.toLowerCase().includes(q) || 
                    r.neighborhood.toLowerCase().includes(q) || 
                    r.address.toLowerCase().includes(q);
      if (!match) return false;
    }
    return true;
  });

  // Initialize Map
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: [EL_OUED_COORDINATES.lat, EL_OUED_COORDINATES.lng],
      zoom: EL_OUED_COORDINATES.zoom,
      zoomControl: false,
    });

    // CartoDB / OpenStreetMap clean tiles
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

    // Zoom control in bottom left (for RTL layout)
    L.control.zoom({ position: 'bottomleft' }).addTo(map);

    const markersGroup = L.layerGroup().addTo(map);
    markersLayerRef.current = markersGroup;
    mapInstanceRef.current = map;

    // Invalidate size on window resize and container resize
    const handleResize = () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.invalidateSize();
      }
    };
    window.addEventListener('resize', handleResize);

    const resizeObserver = new ResizeObserver(() => {
      handleResize();
    });
    if (mapContainerRef.current) {
      resizeObserver.observe(mapContainerRef.current);
    }

    // Map click handler for picking location
    map.on('click', (e: L.LeafletMouseEvent) => {
      const { lat, lng } = e.latlng;
      setClickedCoord({ lat, lng });

      if (tempMarkerRef.current) {
        tempMarkerRef.current.remove();
      }

      // Add a distinct temporary selection pin
      const pulseIcon = L.divIcon({
        className: 'custom-map-marker',
        html: `
          <div class="relative flex items-center justify-center w-8 h-8">
            <div class="custom-pulse-ring bg-emerald-500"></div>
            <div class="w-6 h-6 rounded-full bg-emerald-600 text-white flex items-center justify-center shadow-lg border-2 border-white text-xs font-bold">
              📍
            </div>
          </div>
        `,
        iconSize: [32, 32],
        iconAnchor: [16, 16],
      });

      tempMarkerRef.current = L.marker([lat, lng], { icon: pulseIcon }).addTo(map);
    });

    return () => {
      window.removeEventListener('resize', handleResize);
      resizeObserver.disconnect();
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  // Update Markers when reports change or filter changes
  useEffect(() => {
    if (!mapInstanceRef.current || !markersLayerRef.current) return;

    markersLayerRef.current.clearLayers();

    filteredReports.forEach(report => {
      let pinColor = '#f43f5e'; // red for new
      let statusIcon = '⚠️';

      if (report.status === 'cleaned') {
        pinColor = '#10b981'; // emerald green
        statusIcon = '✓';
      } else if (report.status === 'in_progress' || report.status === 'assigned') {
        pinColor = '#f59e0b'; // amber orange
        statusIcon = '⚙️';
      }

      const isSelected = report.id === selectedReportId;

      const customIcon = L.divIcon({
        className: 'custom-map-marker',
        html: `
          <div style="
            position: relative;
            display: flex;
            align-items: center;
            justify-content: center;
            width: ${isSelected ? '38px' : '30px'};
            height: ${isSelected ? '38px' : '30px'};
            background-color: ${pinColor};
            color: white;
            border-radius: 9999px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.3);
            border: 2.5px solid #ffffff;
            font-size: ${isSelected ? '16px' : '12px'};
            cursor: pointer;
            transition: all 0.2s ease;
          ">
            <span>${statusIcon}</span>
            ${report.severity === 'critical' ? '<span style="position:absolute;top:-4px;right:-4px;width:10px;height:10px;background:#dc2626;border-radius:9999px;border:1.5px solid #fff;"></span>' : ''}
          </div>
        `,
        iconSize: [isSelected ? 38 : 30, isSelected ? 38 : 30],
        iconAnchor: [isSelected ? 19 : 15, isSelected ? 19 : 15],
      });

      const marker = L.marker([report.lat, report.lng], { icon: customIcon });

      marker.on('click', () => {
        onSelectReport(report);
        if (mapInstanceRef.current) {
          mapInstanceRef.current.panTo([report.lat, report.lng], { animate: true });
        }
      });

      markersLayerRef.current?.addLayer(marker);
    });
  }, [filteredReports, selectedReportId, onSelectReport]);

  // When switching views or selecting report, invalidate map size
  useEffect(() => {
    if (mobileViewMode === 'map' && mapInstanceRef.current) {
      setTimeout(() => {
        mapInstanceRef.current?.invalidateSize();
      }, 100);
    }
  }, [mobileViewMode]);

  // Center on selected report
  useEffect(() => {
    if (selectedReportId && mapInstanceRef.current) {
      const target = reports.find(r => r.id === selectedReportId);
      if (target) {
        mapInstanceRef.current.setView([target.lat, target.lng], 16, { animate: true });
      }
    }
  }, [selectedReportId, reports]);

  // Geolocation
  const handleLocateMe = () => {
    if (!navigator.geolocation) {
      setLocationNotice('خدمة تحديد الموقع الجغرافي غير مدعومة في متصفحك.');
      window.setTimeout(() => setLocationNotice(null), 3500);
      return;
    }
    setLocationNotice(null);
    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      pos => {
        setIsLocating(false);
        const { latitude, longitude } = pos.coords;
        if (mapInstanceRef.current) {
          mapInstanceRef.current.setView([latitude, longitude], 16, { animate: true });
          setClickedCoord({ lat: latitude, lng: longitude });

          if (tempMarkerRef.current) {
            tempMarkerRef.current.remove();
          }

          const myIcon = L.divIcon({
            className: 'custom-map-marker',
            html: `
              <div class="w-7 h-7 rounded-full bg-blue-600 text-white flex items-center justify-center border-2 border-white shadow-lg text-xs font-bold animate-pulse">
                📍
              </div>
            `,
            iconSize: [28, 28],
            iconAnchor: [14, 14],
          });

          tempMarkerRef.current = L.marker([latitude, longitude], { icon: myIcon }).addTo(mapInstanceRef.current);
        }
      },
      () => {
        setIsLocating(false);
        setLocationNotice('تعذر الحصول على موقعك الحالي، تم التمركز على وسط مدينة الوادي.');
        window.setTimeout(() => setLocationNotice(null), 3500);
        if (mapInstanceRef.current) {
          mapInstanceRef.current.setView([EL_OUED_COORDINATES.lat, EL_OUED_COORDINATES.lng], 15);
        }
      },
      { timeout: 7000 }
    );
  };

  const handleNeighborhoodChange = (hood: string) => {
    setSelectedNeighborhood(hood);
    if (!mapInstanceRef.current) return;
    if (hood === 'all') {
      mapInstanceRef.current.setView([EL_OUED_COORDINATES.lat, EL_OUED_COORDINATES.lng], EL_OUED_COORDINATES.zoom);
      return;
    }

    const hoodReport = reports.find(r => r.neighborhood === hood);
    if (hoodReport) {
      mapInstanceRef.current.setView([hoodReport.lat, hoodReport.lng], 15, { animate: true });
    }
  };

  return (
    <div className="space-y-3">
      
      {/* Mobile Toggle Bar between Map and List (hidden on lg:) */}
      <div className="flex lg:hidden items-center justify-between gap-2 p-1.5 bg-slate-200/80 dark:bg-slate-800 rounded-2xl">
        <button
          onClick={() => setMobileViewMode('map')}
          className={`flex-1 min-h-[40px] rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
            mobileViewMode === 'map'
              ? 'bg-white dark:bg-slate-900 text-emerald-800 dark:text-emerald-300 shadow-sm'
              : 'text-slate-600 dark:text-slate-300'
          }`}
        >
          <MapIcon className="w-4 h-4" />
          <span>الخريطة الحية</span>
        </button>

        <button
          onClick={() => setMobileViewMode('list')}
          className={`flex-1 min-h-[40px] rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
            mobileViewMode === 'list'
              ? 'bg-white dark:bg-slate-900 text-emerald-800 dark:text-emerald-300 shadow-sm'
              : 'text-slate-600 dark:text-slate-300'
          }`}
        >
          <List className="w-4 h-4" />
          <span>قائمة النقاط ({filteredReports.length})</span>
        </button>
      </div>

      {/* Main Container - Split View on Desktop (lg:), Full View on Mobile & Tablet */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 h-[62dvh] min-h-[380px] sm:h-[68dvh] sm:min-h-[460px] lg:h-[calc(100vh-13rem)] lg:min-h-[560px] lg:max-h-[820px]">
        
        {/* Left Column on Desktop (lg:col-span-5 xl:col-span-4): Interactive Report Explorer */}
        <div className={`lg:col-span-5 xl:col-span-4 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col overflow-hidden min-h-0 ${
          mobileViewMode === 'list' ? 'flex h-full' : 'hidden lg:flex'
        }`}>
          {/* Header & Search */}
          <div className="p-4 border-b border-slate-100 dark:border-slate-800 space-y-3 bg-slate-50/50 dark:bg-slate-900/50">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span>النقاط المرصودة</span>
              </h3>
              <span className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-300 font-bold bg-white dark:bg-slate-800 px-2 py-0.5 rounded-full border border-slate-200 dark:border-slate-700">
                {filteredReports.length} نقطة
              </span>
            </div>

            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="بحث بالحي، الشارع، أو نوع النفايات..."
                className="w-full pl-3 pr-8 py-2 text-xs bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-emerald-500 text-slate-800 dark:text-slate-100 placeholder:text-slate-400"
              />
            </div>

            {/* Neighborhood Filter in sidebar */}
            <select
              value={selectedNeighborhood}
              onChange={(e) => handleNeighborhoodChange(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-700 dark:text-slate-200 font-medium focus:ring-2 focus:ring-emerald-500"
            >
              <option value="all">كل أحياء الوادي ({reports.length})</option>
              {NEIGHBORHOODS.map(hood => (
                <option key={hood} value={hood}>{hood}</option>
              ))}
            </select>
          </div>

          {/* Scrollable Report List */}
          <div className="flex-1 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800 p-2 space-y-1">
            {filteredReports.map(report => {
              const isSelected = report.id === selectedReportId;
              return (
                <div
                  key={report.id}
                  onClick={() => {
                    onSelectReport(report);
                    if (window.innerWidth < 1024) {
                      setMobileViewMode('map');
                    }
                  }}
                  className={`p-3 rounded-2xl transition-all cursor-pointer space-y-2 border ${
                    isSelected 
                      ? 'bg-emerald-50/80 dark:bg-emerald-950/60 border-emerald-300 dark:border-emerald-700 ring-1 ring-emerald-400 dark:ring-emerald-600' 
                      : 'hover:bg-slate-50 dark:hover:bg-slate-800/60 border-transparent hover:border-slate-200 dark:hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono font-bold text-slate-800 dark:text-slate-200 bg-white dark:bg-slate-800 px-2 py-0.5 rounded border border-slate-200 dark:border-slate-700">
                      {report.id}
                    </span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${STATUS_CONFIG[report.status]?.badgeColor}`}>
                      {STATUS_CONFIG[report.status]?.label}
                    </span>
                  </div>

                  <div>
                    <h4 className="text-xs font-bold text-slate-900 dark:text-white leading-snug line-clamp-1">
                      {report.title}
                    </h4>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5 flex items-center gap-1">
                      <span className="font-semibold text-slate-700 dark:text-slate-300">{report.neighborhood}</span>
                      <span>·</span>
                      <span>{report.address}</span>
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-1 text-[10px] text-slate-400 border-t border-slate-100/60 dark:border-slate-800">
                    <span className="font-medium text-slate-600 dark:text-slate-300">
                      {WASTE_TYPES_CONFIG[report.wasteType]?.label}
                    </span>
                    <span className="text-emerald-700 dark:text-emerald-400 font-bold flex items-center gap-0.5">
                      عرض في الخريطة
                      <ChevronLeft className="w-3 h-3" />
                    </span>
                  </div>
                </div>
              );
            })}

            {filteredReports.length === 0 && (
              <div className="p-8 text-center text-slate-400 dark:text-slate-500 text-xs">
                لا توجد نقاط مطابقة للبحث أو التصفية الحالية.
              </div>
            )}
          </div>
        </div>

        {/* Right Column on Desktop (lg:col-span-7 xl:col-span-8): The Interactive Map */}
        <div className={`lg:col-span-7 xl:col-span-8 relative w-full h-full min-h-0 rounded-3xl overflow-hidden border border-slate-200 dark:border-slate-800 shadow-sm bg-white dark:bg-slate-900 ${
          mobileViewMode === 'map' ? 'block' : 'hidden lg:block'
        }`}>
          
          {/* Top Floating Controls Bar */}
          <div className="absolute top-3 left-3 right-3 z-20 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
            
            {/* Status Filter Pills (Horizontally scrollable on mobile) */}
            <div className="pointer-events-auto flex items-center gap-1 p-1 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md rounded-2xl shadow-md border border-slate-200/80 dark:border-slate-700 text-xs max-w-full min-w-0 overflow-x-auto no-scrollbar">
              <button
                onClick={() => setStatusFilter('all')}
                className={`min-h-[34px] px-3 rounded-xl font-bold transition-colors whitespace-nowrap text-[11px] ${
                  statusFilter === 'all' ? 'bg-slate-900 dark:bg-emerald-600 text-white shadow-xs' : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                الكل ({reports.length})
              </button>

              <button
                onClick={() => setStatusFilter('new')}
                className={`min-h-[34px] px-3 rounded-xl font-bold transition-colors whitespace-nowrap text-[11px] flex items-center gap-1 ${
                  statusFilter === 'new' ? 'bg-rose-600 text-white shadow-xs' : 'text-rose-700 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/60'
                }`}
              >
                <span className="w-1.5 h-1.5 rounded-full bg-rose-500 inline-block"></span>
                معلقة
              </button>

              <button
                onClick={() => setStatusFilter('in_progress')}
                className={`min-h-[34px] px-3 rounded-xl font-bold transition-colors whitespace-nowrap text-[11px] flex items-center gap-1 ${
                  statusFilter === 'in_progress' ? 'bg-amber-600 text-white shadow-xs' : 'text-amber-700 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-950/60'
                }`}
              >
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500 inline-block"></span>
                قيد التدخل
              </button>

              <button
                onClick={() => setStatusFilter('cleaned')}
                className={`min-h-[34px] px-3 rounded-xl font-bold transition-colors whitespace-nowrap text-[11px] flex items-center gap-1 ${
                  statusFilter === 'cleaned' ? 'bg-emerald-600 text-white shadow-xs' : 'text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/60'
                }`}
              >
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block"></span>
                نظيفة
              </button>
            </div>

            {/* Locate Me button */}
            <div className="pointer-events-auto flex items-center gap-2">
              <button
                onClick={handleLocateMe}
                disabled={isLocating}
                className="min-h-[38px] px-3 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md hover:bg-white dark:hover:bg-slate-800 text-slate-700 dark:text-slate-100 rounded-2xl shadow-md border border-slate-200/80 dark:border-slate-700 transition-all flex items-center gap-1.5 text-xs font-bold"
                title="تحديد موقعي الجغرافي الحالي"
              >
                <Crosshair className={`w-4 h-4 text-emerald-600 dark:text-emerald-400 ${isLocating ? 'animate-spin' : ''}`} />
                <span className="hidden sm:inline">موقعي الحالي</span>
              </button>
            </div>
          </div>

          {/* Leaflet Map Div */}
          <div ref={mapContainerRef} className="w-full h-full relative" />

          {locationNotice && (
            <div role="status" className="absolute top-16 sm:top-14 left-3 right-3 sm:left-auto sm:right-3 z-20 sm:max-w-xs bg-slate-900/90 text-white text-[11px] font-medium px-3 py-2 rounded-xl shadow-lg">
              {locationNotice}
            </div>
          )}

          {/* Bottom Floating Prompt when clicked on map to report */}
          {clickedCoord && (
            <div className="absolute bottom-3 sm:bottom-5 left-3 right-3 sm:left-1/2 sm:right-auto sm:-translate-x-1/2 z-20 sm:w-full sm:max-w-sm bg-white/95 dark:bg-slate-900/95 backdrop-blur-md rounded-2xl shadow-xl border border-slate-200 dark:border-slate-700 p-3 sm:p-3.5 flex items-center justify-between gap-2 sm:gap-3 animate-in fade-in slide-in-from-bottom-3 duration-200">
              <div className="flex items-center gap-2 min-w-0">
                <div className="w-8 h-8 rounded-xl bg-emerald-100 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-400 flex items-center justify-center shrink-0">
                  <MapPin className="w-4 h-4" />
                </div>
                <div className="truncate">
                  <p className="text-xs font-bold text-slate-800 dark:text-white truncate">إحداثيات محددة على الخريطة</p>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                    {clickedCoord.lat.toFixed(4)}°, {clickedCoord.lng.toFixed(4)}°
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => onRequestReportAtLocation(clickedCoord.lat, clickedCoord.lng)}
                  className="min-h-[36px] px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center gap-1 shadow-sm transition-colors whitespace-nowrap"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>إبلاغ هنا</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setClickedCoord(null);
                    if (tempMarkerRef.current) tempMarkerRef.current.remove();
                  }}
                  className="min-h-[36px] px-2 py-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 text-xs whitespace-nowrap"
                >
                  إلغاء
                </button>
              </div>
            </div>
          )}

          {/* Map Status Legend (Bottom right) */}
          <div className="absolute bottom-3 right-3 z-10 hidden md:flex items-center gap-3 px-3 py-1.5 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md rounded-xl border border-slate-200/80 dark:border-slate-700 shadow-xs text-[11px] text-slate-600 dark:text-slate-300">
            <span className="flex items-center gap-1.5 font-medium">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500"></span>
              معلقة
            </span>
            <span className="text-slate-300 dark:text-slate-600">·</span>
            <span className="flex items-center gap-1.5 font-medium">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span>
              قيد التدخل
            </span>
            <span className="text-slate-300 dark:text-slate-600">·</span>
            <span className="flex items-center gap-1.5 font-medium">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
              تم القضاء عليها
            </span>
          </div>

        </div>

      </div>

    </div>
  );
}
