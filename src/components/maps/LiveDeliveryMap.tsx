import React, { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Order, OrderStatus } from '../../types';
import { useOuedFood } from '../../context/OuedFoodContext';
import { Bike, Clock, MapPin, Navigation, Play, Pause, RotateCcw, Store, LocateFixed } from 'lucide-react';

interface LiveDeliveryMapProps {
  order: Order;
  compact?: boolean;
}

interface LatLng {
  lat: number;
  lng: number;
}

interface RouteSummary {
  distanceMeters: number;
  durationSeconds: number;
}

const DEFAULT_RESTAURANT_COORDS: LatLng = { lat: 33.3561, lng: 6.8437 };

function getInitialProgress(status: OrderStatus): number {
  switch (status) {
    case 'PENDING':
    case 'ACCEPTED':
    case 'PREPARING':
    case 'READY_FOR_PICKUP':
      return 0;
    case 'PICKED_UP':
      return 0.12;
    case 'ON_THE_WAY':
      return 0.45;
    case 'DELIVERED':
      return 1;
    default:
      return 0;
  }
}

function interpolateLatLng(from: LatLng, to: LatLng, t: number): LatLng {
  const clamped = Math.max(0, Math.min(1, t));
  return {
    lat: from.lat + (to.lat - from.lat) * clamped,
    lng: from.lng + (to.lng - from.lng) * clamped,
  };
}

function haversineMeters(a: LatLng, b: LatLng): number {
  const R = 6371000;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const s =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  return 2 * R * Math.atan2(Math.sqrt(s), Math.sqrt(1 - s));
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function buildMarkerIcon(label: string, bgColor: string, textColor: string, emoji: string, pulse = false) {
  const safeLabel = escapeHtml(label);
  return L.divIcon({
    className: 'ouedfood-leaflet-marker',
    html: `
      <div style="display:flex;flex-direction:column;align-items:center;transform:translate(-50%,-88%);pointer-events:auto;">
        <span style="background:${bgColor};color:${textColor};font-family:'Cairo',sans-serif;font-size:10px;font-weight:900;padding:2px 8px;border-radius:9999px;box-shadow:0 2px 6px rgba(0,0,0,0.25);white-space:nowrap;margin-bottom:3px;">
          ${safeLabel}
        </span>
        <div style="position:relative;display:flex;align-items:center;justify-content:center;">
          ${
            pulse
              ? `<span style="position:absolute;width:46px;height:46px;border-radius:9999px;background:rgba(16,185,129,0.35);animation:ouedfoodPing 1.4s cubic-bezier(0,0,0.2,1) infinite;"></span>`
              : ''
          }
          <div style="position:relative;width:36px;height:36px;border-radius:9999px;background:${bgColor};color:${textColor};display:flex;align-items:center;justify-content:center;border:2.5px solid #fff;box-shadow:0 4px 12px rgba(0,0,0,0.3);font-size:16px;">
            ${emoji}
          </div>
        </div>
      </div>
    `,
    iconSize: [0, 0],
    iconAnchor: [0, 0],
  });
}

export const LiveDeliveryMap: React.FC<LiveDeliveryMapProps> = ({ order, compact = false }) => {
  const { restaurants, drivers, language, updateDriverLocation } = useOuedFood();

  const restaurant = restaurants.find((r) => r.id === order.restaurantId);
  const driver = order.driverId ? drivers.find((d) => d.id === order.driverId) : drivers[0];

  const restaurantCoords = restaurant?.coordinates ?? DEFAULT_RESTAURANT_COORDS;
  const customerCoords = order.coordinates ?? { lat: 33.354, lng: 6.848 };

  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const routeLineRef = useRef<L.Polyline | null>(null);
  const progressLineRef = useRef<L.Polyline | null>(null);
  const restaurantMarkerRef = useRef<L.Marker | null>(null);
  const customerMarkerRef = useRef<L.Marker | null>(null);
  const driverMarkerRef = useRef<L.Marker | null>(null);

  const [routePath, setRoutePath] = useState<LatLng[]>([restaurantCoords, customerCoords]);
  const [routeSummary, setRouteSummary] = useState<RouteSummary | null>(null);
  const [progress, setProgress] = useState<number>(() => getInitialProgress(order.status));
  const [isSimulating, setIsSimulating] = useState<boolean>(
    order.status === 'ON_THE_WAY' || order.status === 'PICKED_UP'
  );
  const [useLiveGps, setUseLiveGps] = useState<boolean>(false);

  const originLat = restaurantCoords.lat;
  const originLng = restaurantCoords.lng;
  const destLat = customerCoords.lat;
  const destLng = customerCoords.lng;

  // Initialize Leaflet map with OpenStreetMap tiles (free, no API key required)
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [(originLat + destLat) / 2, (originLng + destLng) / 2],
      zoom: 14,
      zoomControl: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap contributors',
    }).addTo(map);

    mapRef.current = map;

    // Force proper layout sizing inside drawers/modals
    const resizeTimer = window.setTimeout(() => {
      map.invalidateSize();
    }, 150);

    return () => {
      window.clearTimeout(resizeTimer);
      map.remove();
      mapRef.current = null;
      routeLineRef.current = null;
      progressLineRef.current = null;
      restaurantMarkerRef.current = null;
      customerMarkerRef.current = null;
      driverMarkerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Fetch real driving route via free public OSRM API (with straight-line fallback)
  useEffect(() => {
    let cancelled = false;
    const controller = new AbortController();

    const applyFallback = () => {
      if (cancelled) return;
      const straight: LatLng[] = [
        { lat: originLat, lng: originLng },
        { lat: destLat, lng: destLng },
      ];
      setRoutePath(straight);
      const dist = haversineMeters(straight[0], straight[1]);
      setRouteSummary({ distanceMeters: dist, durationSeconds: Math.max(240, dist / 6.5) });
    };

    const url = `https://router.project-osrm.org/route/v1/driving/${originLng},${originLat};${destLng},${destLat}?overview=full&geometries=geojson`;

    fetch(url, { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error('OSRM failed'))))
      .then((data) => {
        if (cancelled) return;
        const route = data?.routes?.[0];
        const coords: [number, number][] | undefined = route?.geometry?.coordinates;
        if (!coords || coords.length < 2) {
          applyFallback();
          return;
        }
        const latLngs: LatLng[] = coords.map(([lng, lat]) => ({ lat, lng }));
        setRoutePath(latLngs);
        setRouteSummary({
          distanceMeters: Number(route.distance) || haversineMeters(latLngs[0], latLngs[latLngs.length - 1]),
          durationSeconds: Number(route.duration) || 300,
        });
      })
      .catch(() => {
        applyFallback();
      });

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [originLat, originLng, destLat, destLng]);

  // Draw route polyline and static restaurant/customer markers
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const restLabel = language === 'ar' ? 'المطعم' : 'Restaurant';
    const custLabel = language === 'ar' ? 'عنوان التوصيل' : 'Livraison';

    if (restaurantMarkerRef.current) restaurantMarkerRef.current.remove();
    restaurantMarkerRef.current = L.marker([originLat, originLng], {
      icon: buildMarkerIcon(restLabel, '#087F5B', '#FFFFFF', '🍽️'),
    })
      .addTo(map)
      .bindPopup(escapeHtml(order.restaurantName));

    if (customerMarkerRef.current) customerMarkerRef.current.remove();
    customerMarkerRef.current = L.marker([destLat, destLng], {
      icon: buildMarkerIcon(custLabel, '#FF9F43', '#17231D', '🏠'),
    })
      .addTo(map)
      .bindPopup(escapeHtml(order.deliveryAddress));

    if (routeLineRef.current) routeLineRef.current.remove();
    routeLineRef.current = L.polyline(
      routePath.map((p) => [p.lat, p.lng] as [number, number]),
      {
        color: '#087F5B',
        weight: 5,
        opacity: 0.45,
        dashArray: routePath.length <= 2 ? '8, 8' : undefined,
      }
    ).addTo(map);

    if (routePath.length >= 2) {
      map.fitBounds(routeLineRef.current.getBounds(), { padding: [52, 52] });
    }
  }, [routePath, originLat, originLng, destLat, destLng, order.restaurantName, order.deliveryAddress, language]);

  // Sync progress baseline when order status transitions
  useEffect(() => {
    if (order.status === 'DELIVERED') {
      setProgress(1);
      setIsSimulating(false);
    } else if (order.status === 'ON_THE_WAY') {
      setProgress((prev) => (prev < 0.15 ? 0.3 : prev));
      setIsSimulating(true);
    } else if (order.status === 'PICKED_UP') {
      setProgress((prev) => (prev < 0.05 ? 0.12 : prev));
    }
  }, [order.status]);

  // Smooth live driver movement simulation along route path
  useEffect(() => {
    if (useLiveGps || !isSimulating || order.status === 'DELIVERED' || order.status === 'CANCELLED') {
      return;
    }

    const timer = window.setInterval(() => {
      setProgress((prev) => {
        const next = prev + 0.025;
        if (next >= 1) {
          setIsSimulating(false);
          return 1;
        }
        return next;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [isSimulating, useLiveGps, order.status]);

  // Calculate active driver coordinates (either real GPS or interpolated along OSRM route)
  const liveDriverCoords = useMemo<LatLng>(() => {
    if (useLiveGps && driver?.currentLocation) {
      return driver.currentLocation;
    }
    if (routePath.length >= 2) {
      const scaled = progress * (routePath.length - 1);
      const idx = Math.floor(scaled);
      const nextIdx = Math.min(routePath.length - 1, idx + 1);
      const frac = scaled - idx;
      return interpolateLatLng(routePath[idx], routePath[nextIdx], frac);
    }
    return interpolateLatLng(restaurantCoords, customerCoords, progress);
  }, [useLiveGps, driver?.currentLocation, progress, routePath, restaurantCoords, customerCoords]);

  // Update moving driver marker and completed route highlight
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const driverLabel = order.driverName || (language === 'ar' ? 'السائق' : 'Livreur');
    const isMoving = (isSimulating || useLiveGps) && order.status !== 'DELIVERED';

    if (!driverMarkerRef.current) {
      driverMarkerRef.current = L.marker([liveDriverCoords.lat, liveDriverCoords.lng], {
        icon: buildMarkerIcon(driverLabel, '#111827', '#FF9F43', '🛵', isMoving),
        zIndexOffset: 1000,
      }).addTo(map);
    } else {
      driverMarkerRef.current.setLatLng([liveDriverCoords.lat, liveDriverCoords.lng]);
      driverMarkerRef.current.setIcon(
        buildMarkerIcon(driverLabel, '#111827', '#FF9F43', '🛵', isMoving)
      );
    }

    // Highlight traversed portion of the route in solid emerald
    if (progressLineRef.current) progressLineRef.current.remove();
    if (!useLiveGps && routePath.length >= 2 && progress > 0) {
      const endIdx = Math.max(1, Math.floor(progress * (routePath.length - 1)));
      const doneSegment = routePath
        .slice(0, endIdx + 1)
        .map((p) => [p.lat, p.lng] as [number, number]);
      doneSegment.push([liveDriverCoords.lat, liveDriverCoords.lng]);
      progressLineRef.current = L.polyline(doneSegment, {
        color: '#087F5B',
        weight: 6,
        opacity: 1,
      }).addTo(map);
    }
  }, [liveDriverCoords, routePath, progress, isSimulating, useLiveGps, order.driverName, order.status, language]);

  // Broadcast simulated position back to context
  useEffect(() => {
    if (!useLiveGps && isSimulating && driver && order.driverId === driver.id) {
      updateDriverLocation(driver.id, liveDriverCoords);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [liveDriverCoords.lat, liveDriverCoords.lng, isSimulating, useLiveGps]);

  const remainingDistanceKm = useMemo(() => {
    if (useLiveGps && driver?.currentLocation) {
      return (haversineMeters(driver.currentLocation, customerCoords) / 1000).toFixed(2);
    }
    const totalMeters =
      routeSummary?.distanceMeters ?? haversineMeters(restaurantCoords, customerCoords);
    return Math.max(0, (totalMeters * (1 - progress)) / 1000).toFixed(2);
  }, [useLiveGps, driver?.currentLocation, routeSummary, customerCoords, restaurantCoords, progress]);

  const remainingMinutes = useMemo(() => {
    if (useLiveGps) {
      return Math.max(1, Math.ceil(Number(remainingDistanceKm) * 3.5));
    }
    const totalMins = routeSummary?.durationSeconds
      ? routeSummary.durationSeconds / 60
      : Math.max(5, Number(remainingDistanceKm) * 3.5);
    return Math.max(0, Math.ceil(totalMins * (1 - progress)));
  }, [useLiveGps, routeSummary, remainingDistanceKm, progress]);

  const recenterMap = () => {
    if (!mapRef.current || !routeLineRef.current) return;
    mapRef.current.fitBounds(routeLineRef.current.getBounds(), { padding: [52, 52] });
  };

  return (
    <div className="space-y-3">
      {/* Interactive OpenStreetMap / Leaflet Map */}
      <div
        className={`relative w-full ${
          compact ? 'h-[260px] sm:h-[300px]' : 'h-[320px] sm:h-[400px]'
        } rounded-2xl overflow-hidden border border-emerald-200 shadow-inner bg-emerald-50`}
      >
        <div ref={containerRef} className="w-full h-full z-0" />

        {/* Live ETA & Distance Overlay */}
        <div className="absolute top-3 start-3 z-[450] bg-white/95 backdrop-blur-md rounded-2xl px-3 py-2 shadow-lg border border-gray-100 flex items-center gap-3 text-xs font-bold">
          <div className="flex items-center gap-1 text-[#087F5B]">
            <Clock className="w-3.5 h-3.5 shrink-0" />
            <span>
              {order.status === 'DELIVERED' || (!useLiveGps && progress >= 1)
                ? language === 'ar'
                  ? 'وصل الطلب!'
                  : 'Arrivé !'
                : `${remainingMinutes} ${language === 'ar' ? 'د' : 'min'}`}
            </span>
          </div>
          <span className="text-gray-300">|</span>
          <div className="flex items-center gap-1 text-gray-700">
            <Navigation className="w-3.5 h-3.5 text-[#FF9F43] shrink-0" />
            <span dir="ltr">{remainingDistanceKm} km</span>
          </div>
        </div>

        {/* Recenter Button */}
        <button
          type="button"
          onClick={recenterMap}
          className="absolute bottom-7 end-3 z-[450] w-9 h-9 rounded-xl bg-white/95 hover:bg-white text-[#087F5B] border border-gray-200 shadow-md flex items-center justify-center transition"
          title={language === 'ar' ? 'إعادة تمركز الخريطة' : 'Recentrer la carte'}
          aria-label={language === 'ar' ? 'إعادة تمركز الخريطة' : 'Recentrer la carte'}
        >
          <LocateFixed className="w-4 h-4" />
        </button>

        {/* Free OpenStreetMap Badge */}
        <div className="absolute top-3 end-3 z-[450] bg-emerald-950/80 text-emerald-100 backdrop-blur-sm text-[10px] font-bold px-2.5 py-1 rounded-full">
          OpenStreetMap • {language === 'ar' ? 'مجاني' : 'Gratuit'}
        </div>
      </div>

      {/* Progress Bar & Controls */}
      <div className="bg-emerald-50/70 rounded-2xl p-3 border border-emerald-100 space-y-2">
        <div className="flex items-center justify-between text-[11px] font-bold text-gray-700 gap-2">
          <span className="flex items-center gap-1 truncate">
            <Store className="w-3.5 h-3.5 text-[#087F5B] shrink-0" />
            <span className="truncate">{order.restaurantName}</span>
          </span>
          <span className="text-[#087F5B] font-black shrink-0">
            {useLiveGps ? 'GPS' : `${Math.round(progress * 100)}%`}
          </span>
          <span className="flex items-center gap-1 shrink-0">
            <MapPin className="w-3.5 h-3.5 text-[#FF9F43]" />
            {language === 'ar' ? 'باب دارك' : 'Domicile'}
          </span>
        </div>

        <div className="w-full h-2.5 bg-white rounded-full overflow-hidden border border-emerald-100">
          <div
            className="h-full bg-gradient-to-r from-[#087F5B] to-[#20A36B] rounded-full transition-all duration-700"
            style={{ width: `${useLiveGps ? 100 : Math.round(progress * 100)}%` }}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="text-[11px] text-gray-600 font-medium flex items-center gap-1.5">
            <Bike className="w-3.5 h-3.5 text-[#087F5B] shrink-0" />
            <span>
              {order.status === 'DELIVERED' || (!useLiveGps && progress >= 1)
                ? language === 'ar'
                  ? 'تم الوصول إلى عنوان التوصيل بنجاح.'
                  : 'Le livreur est arrivé à destination.'
                : useLiveGps
                ? language === 'ar'
                  ? 'عرض موقع السائق الحقيقي عبر GPS'
                  : 'Position GPS réelle du livreur'
                : isSimulating
                ? language === 'ar'
                  ? 'جاري تتبع حركة السائق مباشرة على خريطة الوادي...'
                  : 'Suivi en direct du livreur sur OpenStreetMap...'
                : language === 'ar'
                ? 'اضغط لتشغيل التتبع المباشر من المطعم إليك'
                : 'Lancer le suivi en direct du trajet'}
            </span>
          </div>

          {order.status !== 'DELIVERED' && order.status !== 'CANCELLED' && (
            <div className="flex items-center gap-1.5 flex-wrap">
              <button
                type="button"
                onClick={() => {
                  setUseLiveGps(false);
                  if (progress >= 1) setProgress(0);
                  setIsSimulating((prev) => !prev);
                }}
                className="min-h-[36px] px-3 py-1.5 rounded-xl bg-[#087F5B] hover:bg-[#065F43] text-white text-[11px] font-black flex items-center gap-1 shadow-sm transition"
              >
                {!useLiveGps && isSimulating ? (
                  <Pause className="w-3.5 h-3.5" />
                ) : (
                  <Play className="w-3.5 h-3.5" />
                )}
                <span>
                  {!useLiveGps && isSimulating
                    ? language === 'ar'
                      ? 'إيقاف'
                      : 'Pause'
                    : language === 'ar'
                    ? 'تتبع مباشر'
                    : 'Suivre'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsSimulating(false);
                  setUseLiveGps((prev) => !prev);
                }}
                className={`min-h-[36px] px-2.5 py-1.5 rounded-xl text-[11px] font-bold flex items-center gap-1 border transition ${
                  useLiveGps
                    ? 'bg-[#FF9F43] text-gray-950 border-amber-400'
                    : 'bg-white hover:bg-gray-100 text-gray-700 border-gray-200'
                }`}
                title={language === 'ar' ? 'التبديل إلى موقع GPS السائق' : 'Basculer vers GPS réel'}
              >
                <LocateFixed className="w-3.5 h-3.5" />
                <span>GPS</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setUseLiveGps(false);
                  setIsSimulating(false);
                  setProgress(0);
                }}
                className="min-h-[36px] px-2.5 py-1.5 rounded-xl bg-white hover:bg-gray-100 text-gray-700 border border-gray-200 text-[11px] font-bold flex items-center gap-1 transition"
                title={language === 'ar' ? 'إعادة من المطعم' : 'Réinitialiser'}
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
