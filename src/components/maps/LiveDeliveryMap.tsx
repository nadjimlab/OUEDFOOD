import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  APIProvider,
  Map as GoogleMap,
  AdvancedMarker,
  useMap,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import { Order, OrderStatus } from '../../types';
import { useOuedFood } from '../../context/OuedFoodContext';
import { Bike, Clock, MapPin, Navigation, Play, Pause, RotateCcw, Store, Home } from 'lucide-react';

interface LiveDeliveryMapProps {
  order: Order;
  compact?: boolean;
}

interface RouteSummary {
  distanceMeters: number;
  durationMillis: number;
}

type ComputeRoutesPromise = ReturnType<
  typeof google.maps.routes.Route.computeRoutes
>;

const DEFAULT_RESTAURANT_COORDS = { lat: 33.3561, lng: 6.8437 };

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

function interpolateLatLng(
  from: google.maps.LatLngLiteral,
  to: google.maps.LatLngLiteral,
  t: number
): google.maps.LatLngLiteral {
  const clamped = Math.max(0, Math.min(1, t));
  return {
    lat: from.lat + (to.lat - from.lat) * clamped,
    lng: from.lng + (to.lng - from.lng) * clamped,
  };
}

function isQuotaError(err: unknown): boolean {
  const text = String(err ?? '');
  return (
    text.includes('429') ||
    text.includes('RESOURCE_EXHAUSTED') ||
    text.includes('OVER_QUERY_LIMIT') ||
    text.includes('QuotaExceededError') ||
    text.includes('OverQuotaMapError')
  );
}

interface RouteOverlayProps {
  originLat: number;
  originLng: number;
  destLat: number;
  destLng: number;
  onPathReady: (points: google.maps.LatLngLiteral[]) => void;
  onSummaryReady: (summary: RouteSummary | null) => void;
  onError: (msg: string | null) => void;
}

const RouteOverlay: React.FC<RouteOverlayProps> = ({
  originLat,
  originLng,
  destLat,
  destLng,
  onPathReady,
  onSummaryReady,
  onError,
}) => {
  const map = useMap();
  const routesLib = useMapsLibrary('routes');
  const polylinesRef = useRef<google.maps.Polyline[]>([]);
  const lastFetchedKeyRef = useRef<string | null>(null);
  const inFlightRef = useRef<{ key: string; promise: ComputeRoutesPromise } | null>(null);
  const onPathReadyRef = useRef(onPathReady);
  const onSummaryReadyRef = useRef(onSummaryReady);
  const onErrorRef = useRef(onError);

  useEffect(() => {
    onPathReadyRef.current = onPathReady;
    onSummaryReadyRef.current = onSummaryReady;
    onErrorRef.current = onError;
  });

  useEffect(() => {
    if (!routesLib || !map) {
      polylinesRef.current.forEach((p) => p.setMap(null));
      return;
    }

    const requestKey = `${originLat},${originLng}->${destLat},${destLng}:DRIVING`;
    if (lastFetchedKeyRef.current === requestKey) {
      polylinesRef.current.forEach((p) => {
        if (p.getMap() !== map) p.setMap(map);
      });
      return;
    }

    let cancelled = false;
    const reusesInFlight = inFlightRef.current?.key === requestKey;
    let activePromise: ComputeRoutesPromise;

    if (reusesInFlight && inFlightRef.current) {
      activePromise = inFlightRef.current.promise;
    } else {
      polylinesRef.current.forEach((p) => p.setMap(null));
      polylinesRef.current = [];
      lastFetchedKeyRef.current = null;

      const request: google.maps.routes.ComputeRoutesRequest = {
        origin: { lat: originLat, lng: originLng },
        destination: { lat: destLat, lng: destLng },
        travelMode: 'DRIVING',
        fields: ['path', 'distanceMeters', 'durationMillis', 'viewport'],
      };

      activePromise = routesLib.Route.computeRoutes(request);
      inFlightRef.current = { key: requestKey, promise: activePromise };
    }

    onErrorRef.current(null);

    activePromise
      .then(({ routes }) => {
        if (cancelled) return;
        if (inFlightRef.current?.key === requestKey) {
          inFlightRef.current = null;
        }
        lastFetchedKeyRef.current = requestKey;

        if (!routes || routes.length === 0) {
          onSummaryReadyRef.current(null);
          return;
        }

        const primaryRoute = routes[0];
        const newPolylines = primaryRoute.createPolylines();
        const collectedPoints: google.maps.LatLngLiteral[] = [];

        newPolylines.forEach((polyline: google.maps.Polyline) => {
          polyline.setOptions({
            strokeColor: '#087F5B',
            strokeOpacity: 0.9,
            strokeWeight: 6,
          });
          polyline.setMap(map);

          const path = polyline.getPath();
          if (path) {
            for (let i = 0; i < path.getLength(); i++) {
              const pt = path.getAt(i);
              collectedPoints.push({ lat: pt.lat(), lng: pt.lng() });
            }
          }
        });

        polylinesRef.current = newPolylines;
        if (collectedPoints.length >= 2) {
          onPathReadyRef.current(collectedPoints);
        }

        if (primaryRoute.viewport) {
          map.fitBounds(primaryRoute.viewport, 48);
        }

        onSummaryReadyRef.current({
          distanceMeters: primaryRoute.distanceMeters ?? 0,
          durationMillis: primaryRoute.durationMillis ?? 0,
        });
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        if (inFlightRef.current?.key === requestKey) {
          inFlightRef.current = null;
        }
        lastFetchedKeyRef.current = requestKey;

        if (isQuotaError(err)) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }

        // Draw a clean fallback dashed line without auto-retrying the Routes API
        const fallbackLine = new google.maps.Polyline({
          path: [
            { lat: originLat, lng: originLng },
            { lat: destLat, lng: destLng },
          ],
          strokeColor: '#087F5B',
          strokeOpacity: 0.65,
          strokeWeight: 4,
          geodesic: true,
          map,
        });
        polylinesRef.current = [fallbackLine];

        const bounds = new google.maps.LatLngBounds();
        bounds.extend({ lat: originLat, lng: originLng });
        bounds.extend({ lat: destLat, lng: destLng });
        map.fitBounds(bounds, 56);

        console.error('Route computation failed:', err);
        onErrorRef.current(
          err instanceof Error ? err.message : 'Unable to compute driving route.'
        );
      });

    return () => {
      cancelled = true;
    };
  }, [routesLib, map, originLat, originLng, destLat, destLng]);

  useEffect(() => {
    return () => {
      polylinesRef.current.forEach((p) => p.setMap(null));
      polylinesRef.current = [];
    };
  }, []);

  return null;
};

export const LiveDeliveryMap: React.FC<LiveDeliveryMapProps> = ({ order, compact = false }) => {
  const { restaurants, drivers, language, updateDriverLocation } = useOuedFood();
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '';

  const restaurant = restaurants.find((r) => r.id === order.restaurantId);
  const driver = order.driverId ? drivers.find((d) => d.id === order.driverId) : drivers[0];

  const restaurantCoords = restaurant?.coordinates ?? DEFAULT_RESTAURANT_COORDS;
  const customerCoords = order.coordinates ?? { lat: 33.354, lng: 6.848 };

  const [routePath, setRoutePath] = useState<google.maps.LatLngLiteral[]>([
    restaurantCoords,
    customerCoords,
  ]);
  const [routeSummary, setRouteSummary] = useState<RouteSummary | null>(null);
  const [routeError, setRouteError] = useState<string | null>(null);
  const [progress, setProgress] = useState<number>(() => getInitialProgress(order.status));
  const [isSimulating, setIsSimulating] = useState<boolean>(
    order.status === 'ON_THE_WAY' || order.status === 'PICKED_UP'
  );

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

  // Smooth live driver animation along route polyline
  useEffect(() => {
    if (!isSimulating || order.status === 'DELIVERED' || order.status === 'CANCELLED') {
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
  }, [isSimulating, order.status]);

  // Compute current driver marker position along routePath
  const liveDriverCoords = useMemo(() => {
    if (routePath.length >= 2) {
      const scaled = progress * (routePath.length - 1);
      const idx = Math.floor(scaled);
      const nextIdx = Math.min(routePath.length - 1, idx + 1);
      const frac = scaled - idx;
      return interpolateLatLng(routePath[idx], routePath[nextIdx], frac);
    }
    return interpolateLatLng(restaurantCoords, customerCoords, progress);
  }, [progress, routePath, restaurantCoords, customerCoords]);

  // Broadcast simulated position back to context only while actively simulating
  useEffect(() => {
    if (isSimulating && driver && order.driverId === driver.id) {
      updateDriverLocation(driver.id, liveDriverCoords);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [liveDriverCoords.lat, liveDriverCoords.lng, isSimulating]);

  const mapCenter = useMemo(
    () => ({
      lat: (restaurantCoords.lat + customerCoords.lat) / 2,
      lng: (restaurantCoords.lng + customerCoords.lng) / 2,
    }),
    [restaurantCoords.lat, restaurantCoords.lng, customerCoords.lat, customerCoords.lng]
  );

  const remainingDistanceKm = useMemo(() => {
    const totalMeters =
      routeSummary?.distanceMeters ??
      Math.hypot(
        (customerCoords.lat - restaurantCoords.lat) * 111000,
        (customerCoords.lng - restaurantCoords.lng) * 92000
      );
    return Math.max(0, ((totalMeters * (1 - progress)) / 1000)).toFixed(2);
  }, [routeSummary, customerCoords, restaurantCoords, progress]);

  const remainingMinutes = useMemo(() => {
    const totalMins = routeSummary?.durationMillis
      ? routeSummary.durationMillis / 60000
      : Math.max(5, Number(remainingDistanceKm) * 3.5);
    return Math.max(0, Math.ceil(totalMins * (1 - progress)));
  }, [routeSummary, remainingDistanceKm, progress]);

  if (!apiKey) {
    return (
      <div className="bg-amber-50 border border-amber-200 text-amber-900 rounded-2xl p-4 text-xs font-bold text-center">
        {language === 'ar'
          ? 'مفتاح خرائط جوجل (VITE_GOOGLE_MAPS_API_KEY) غير متوفر حالياً.'
          : 'Google Maps API key (VITE_GOOGLE_MAPS_API_KEY) is not configured.'}
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* Map Viewport (Explicit height prevents 0x0 collapse) */}
      <div
        className={`relative w-full ${
          compact ? 'h-[260px] sm:h-[300px]' : 'h-[320px] sm:h-[400px]'
        } rounded-2xl overflow-hidden border border-emerald-200 shadow-inner bg-emerald-50`}
      >
        <APIProvider
          apiKey={apiKey}
          language={language === 'ar' ? 'ar' : 'fr'}
          region="DZ"
          libraries={['routes', 'marker']}
        >
          <GoogleMap
            mapId="DEMO_MAP_ID"
            defaultCenter={mapCenter}
            defaultZoom={14}
            gestureHandling="greedy"
            disableDefaultUI={false}
            streetViewControl={false}
            mapTypeControl={false}
            internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
            className="w-full h-full"
          >
            <RouteOverlay
              originLat={restaurantCoords.lat}
              originLng={restaurantCoords.lng}
              destLat={customerCoords.lat}
              destLng={customerCoords.lng}
              onPathReady={setRoutePath}
              onSummaryReady={setRouteSummary}
              onError={setRouteError}
            />

            {/* Restaurant Marker */}
            <AdvancedMarker
              position={restaurantCoords}
              title={order.restaurantName}
              zIndex={10}
            >
              <div className="flex flex-col items-center">
                <span className="bg-[#087F5B] text-white text-[10px] font-black px-2 py-0.5 rounded-full shadow-md mb-1 whitespace-nowrap">
                  {language === 'ar' ? 'المطعم' : 'Restaurant'}
                </span>
                <div className="w-9 h-9 rounded-full bg-[#087F5B] text-white flex items-center justify-center border-2 border-white shadow-lg">
                  <Store className="w-4 h-4" />
                </div>
              </div>
            </AdvancedMarker>

            {/* Customer Delivery Address Marker */}
            <AdvancedMarker
              position={customerCoords}
              title={order.deliveryAddress}
              zIndex={10}
            >
              <div className="flex flex-col items-center">
                <span className="bg-[#FF9F43] text-gray-950 text-[10px] font-black px-2 py-0.5 rounded-full shadow-md mb-1 whitespace-nowrap">
                  {language === 'ar' ? 'عنوان التوصيل' : 'Livraison'}
                </span>
                <div className="w-9 h-9 rounded-full bg-[#FF9F43] text-gray-950 flex items-center justify-center border-2 border-white shadow-lg">
                  <Home className="w-4 h-4" />
                </div>
              </div>
            </AdvancedMarker>

            {/* Live Moving Driver Marker */}
            <AdvancedMarker
              position={liveDriverCoords}
              title={order.driverName || driver?.name || 'Driver'}
              zIndex={25}
            >
              <div className="flex flex-col items-center">
                <span className="bg-gray-900 text-white text-[10px] font-black px-2 py-0.5 rounded-full shadow-md mb-1 whitespace-nowrap">
                  {order.driverName || (language === 'ar' ? 'السائق' : 'Livreur')}
                </span>
                <div className="relative flex items-center justify-center">
                  {isSimulating && (
                    <span className="absolute w-12 h-12 rounded-full bg-emerald-500/35 animate-ping" />
                  )}
                  <div className="w-10 h-10 rounded-full bg-gray-900 text-[#FF9F43] flex items-center justify-center border-2 border-white shadow-xl">
                    <Bike className="w-5 h-5" />
                  </div>
                </div>
              </div>
            </AdvancedMarker>
          </GoogleMap>
        </APIProvider>

        {/* Live ETA Overlay Chip */}
        <div className="absolute top-3 start-3 bg-white/95 backdrop-blur-md rounded-2xl px-3 py-2 shadow-lg border border-gray-100 flex items-center gap-3 text-xs font-bold">
          <div className="flex items-center gap-1 text-[#087F5B]">
            <Clock className="w-3.5 h-3.5 shrink-0" />
            <span>
              {order.status === 'DELIVERED' || progress >= 1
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
      </div>

      {/* Delivery Progress Bar */}
      <div className="bg-emerald-50/70 rounded-2xl p-3 border border-emerald-100 space-y-2">
        <div className="flex items-center justify-between text-[11px] font-bold text-gray-700">
          <span className="flex items-center gap-1">
            <Store className="w-3.5 h-3.5 text-[#087F5B]" />
            {order.restaurantName}
          </span>
          <span className="text-[#087F5B] font-black">{Math.round(progress * 100)}%</span>
          <span className="flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5 text-[#FF9F43]" />
            {language === 'ar' ? 'باب دارك' : 'Domicile'}
          </span>
        </div>

        <div className="w-full h-2.5 bg-white rounded-full overflow-hidden border border-emerald-100">
          <div
            className="h-full bg-gradient-to-r from-[#087F5B] to-[#20A36B] rounded-full transition-all duration-700"
            style={{ width: `${Math.round(progress * 100)}%` }}
          />
        </div>

        {/* Interactive Tracking Playback Controls */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="text-[11px] text-gray-600 font-medium">
            {order.status === 'DELIVERED' || progress >= 1
              ? language === 'ar'
                ? 'تم الوصول إلى عنوان التوصيل بنجاح.'
                : 'Le livreur est arrivé à destination.'
              : isSimulating
              ? language === 'ar'
                ? 'جاري تتبع حركة السائق مباشرة على المسار...'
                : 'Suivi en direct du livreur sur l’itinéraire...'
              : language === 'ar'
              ? 'اضغط لتشغيل محاكاة حركة السائق من المطعم إليك'
              : 'Lancer la simulation du trajet en direct'}
          </div>

          {order.status !== 'DELIVERED' && order.status !== 'CANCELLED' && (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  if (progress >= 1) setProgress(0);
                  setIsSimulating((prev) => !prev);
                }}
                className="min-h-[36px] px-3 py-1.5 rounded-xl bg-[#087F5B] hover:bg-[#065F43] text-white text-[11px] font-black flex items-center gap-1 shadow-sm transition"
              >
                {isSimulating ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>
                  {isSimulating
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

        {routeError && (
          <div className="text-[10px] text-amber-700 bg-amber-50 border border-amber-200 rounded-xl px-2.5 py-1.5 font-bold">
            {language === 'ar'
              ? 'تعذّر حساب المسار الدقيق عبر الشبكة، يتم عرض مسار مباشر تقريبي.'
              : 'Itinéraire exact indisponible, affichage du trajet direct.'}
          </div>
        )}
      </div>
    </div>
  );
};
