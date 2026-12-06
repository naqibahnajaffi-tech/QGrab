import React, { useRef, useState } from 'react';
import { OrderStage } from '../types';

interface RouteMapProps {
  mode: 'route';
  stage: OrderStage;
  gpsAgeSeconds: number;
  etaMinutes: number;
  distanceKm: number;
  restaurantLabel: string;
  destinationLabel: string;
}

interface PickerMapProps {
  mode: 'picker';
  pinX: number;
  pinY: number;
  hintText: string;
  onPinChange: (x: number, y: number) => void;
}

type KualaLumpurMapProps = RouteMapProps | PickerMapProps;

// Quadratic Bezier point helper along M 78 186 Q 185 130 302 74
function getBezierPoint(t: number) {
  const p0 = { x: 78, y: 186 };
  const p1 = { x: 185, y: 130 };
  const p2 = { x: 302, y: 74 };
  const u = 1 - t;
  const x = u * u * p0.x + 2 * u * t * p1.x + t * t * p2.x;
  const y = u * u * p0.y + 2 * u * t * p1.y + t * t * p2.y;
  return { x, y };
}

export function KualaLumpurMap(props: KualaLumpurMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [dragging, setDragging] = useState(false);

  const handlePointer = (clientX: number, clientY: number) => {
    if (props.mode !== 'picker' || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = Math.min(92, Math.max(8, ((clientX - rect.left) / rect.width) * 100));
    const y = Math.min(88, Math.max(12, ((clientY - rect.top) / rect.height) * 100));
    props.onPinChange(Math.round(x), Math.round(y));
  };

  // Compute rider progress along route for route mode
  const stageProgressMap: Record<OrderStage, number> = {
    0: 0.04,
    1: 0.12,
    2: 0.22,
    3: 0.56,
    4: 0.98,
  };
  const progress = props.mode === 'route' ? stageProgressMap[props.stage] : 0.56;
  const riderPt = getBezierPoint(progress);

  return (
    <div
      ref={containerRef}
      onPointerDown={(e) => {
        if (props.mode === 'picker') {
          setDragging(true);
          handlePointer(e.clientX, e.clientY);
        }
      }}
      onPointerMove={(e) => {
        if (dragging && props.mode === 'picker') {
          handlePointer(e.clientX, e.clientY);
        }
      }}
      onPointerUp={() => setDragging(false)}
      onPointerLeave={() => setDragging(false)}
      className={`relative w-full h-full select-none overflow-hidden bg-[#E7EFEA] ${
        props.mode === 'picker' ? 'cursor-crosshair touch-none' : ''
      }`}
    >
      {/* Crisp Vector Kuala Lumpur Street & River Base Map */}
      <svg
        viewBox="0 0 390 256"
        preserveAspectRatio="xMidYMid slice"
        className="w-full h-full block"
        aria-hidden="true"
      >
        {/* Urban land blocks */}
        <rect width="390" height="256" fill="#E8F0EC" />

        {/* Parks / Green zones (KLCC Park, Lake Gardens, Titiwangsa) */}
        <path
          d="M 10 20 Q 55 15 72 52 Q 48 82 14 74 Z"
          fill="#CBE4D5"
        />
        <path
          d="M 270 148 Q 335 138 365 182 Q 330 225 274 205 Z"
          fill="#CBE4D5"
        />
        <ellipse cx="190" cy="48" rx="34" ry="18" fill="#D2E8DB" />

        {/* City blocks */}
        <g fill="#DCE7E2">
          <rect x="35" y="95" width="52" height="36" rx="4" />
          <rect x="98" y="88" width="60" height="44" rx="4" />
          <rect x="172" y="102" width="48" height="36" rx="4" />
          <rect x="234" y="92" width="54" height="42" rx="4" />
          <rect x="108" y="152" width="66" height="40" rx="4" />
          <rect x="192" y="156" width="56" height="44" rx="4" />
          <rect x="296" y="28" width="64" height="42" rx="4" />
        </g>

        {/* Sungai Klang / Gombak River */}
        <path
          d="M -10 170 Q 95 150 155 112 T 290 20"
          fill="none"
          stroke="#B3D8DB"
          strokeWidth="12"
          strokeLinecap="round"
        />
        <path
          d="M -10 170 Q 95 150 155 112 T 290 20"
          fill="none"
          stroke="#CBE6E8"
          strokeWidth="6"
          strokeLinecap="round"
        />

        {/* Secondary Streets */}
        <g stroke="#F8FBFA" strokeWidth="4" fill="none" strokeLinecap="round">
          <path d="M 0 65 L 390 42" />
          <path d="M 0 138 L 390 132" />
          <path d="M 0 212 L 390 198" />
          <path d="M 68 0 L 84 256" />
          <path d="M 164 0 L 178 256" />
          <path d="M 255 0 L 244 256" />
          <path d="M 332 0 L 316 256" />
        </g>

        {/* Major Arterial Highways (AKLEH / Jalan Tun Razak / Federal Hwy) */}
        <path
          d="M -15 215 Q 115 182 215 128 T 405 56"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="8"
          strokeLinecap="round"
        />
        <path
          d="M -15 215 Q 115 182 215 128 T 405 56"
          fill="none"
          stroke="#F4D49C"
          strokeWidth="4.5"
          strokeLinecap="round"
        />

        <path
          d="M 42 -10 Q 130 92 220 148 T 360 264"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="7"
          strokeLinecap="round"
        />
        <path
          d="M 42 -10 Q 130 92 220 148 T 360 264"
          fill="none"
          stroke="#E5ECE9"
          strokeWidth="3.5"
          strokeLinecap="round"
        />

        {/* Subtle KL District Watermarks (legible map labels) */}
        <g
          fill="#5B6E6B"
          fontSize="9.5"
          fontFamily="Radio Canada Big, sans-serif"
          fontWeight="600"
          letterSpacing="0.4"
        >
          <text x="165" y="42">KAMPUNG BARU</text>
          <text x="278" y="64">KLCC</text>
          <text x="195" y="138">BUKIT BINTANG</text>
          <text x="58" y="205">KL SENTRAL</text>
          <text x="18" y="238">BANGSAR</text>
        </g>

        {/* Live Route Overlay in route mode */}
        {props.mode === 'route' && (
          <>
            {/* Soft route halo */}
            <path
              d="M 78 186 Q 185 130 302 74"
              fill="none"
              stroke="#005C55"
              strokeOpacity="0.18"
              strokeWidth="10"
              strokeLinecap="round"
            />
            {/* Completed segment */}
            <path
              d="M 78 186 Q 185 130 302 74"
              fill="none"
              stroke="#005C55"
              strokeWidth="4"
              strokeDasharray="6 6"
              strokeLinecap="round"
            />

            {/* Storefront Pin */}
            <g transform="translate(78, 186)">
              <circle r="15" fill="#FFFFFF" stroke="#005C55" strokeWidth="2.5" />
            </g>

            {/* Drop-off Pin */}
            <g transform="translate(302, 74)">
              <circle r="15" fill="#7F4025" />
            </g>
          </>
        )}
      </svg>

      {/* Interactive HTML Pin Overlays for crisp Material Icons */}
      {props.mode === 'route' && (
        <>
          {/* Storefront Icon */}
          <div
            className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none flex flex-col items-center"
            style={{ left: `${(78 / 390) * 100}%`, top: `${(186 / 256) * 100}%` }}
          >
            <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-light-surface-container-lowest border-2 border-light-primary text-light-primary shadow">
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                storefront
              </span>
            </span>
            <span className="mt-1 px-1.5 py-0.5 rounded bg-light-surface-container-lowest/90 text-[10px] font-label text-light-on-surface shadow-sm whitespace-nowrap">
              {props.restaurantLabel}
            </span>
          </div>

          {/* Animated Rider Marker */}
          <div
            className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none transition-all duration-500 ease-out"
            style={{
              left: `${(riderPt.x / 390) * 100}%`,
              top: `${(riderPt.y / 256) * 100}%`,
            }}
          >
            <span className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-primary text-light-on-primary shadow-lg border-2 border-light-surface-container-lowest">
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                two_wheeler
              </span>
            </span>
          </div>

          {/* Customer Drop-off Icon */}
          <div
            className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none flex flex-col items-center"
            style={{ left: `${(302 / 390) * 100}%`, top: `${(74 / 256) * 100}%` }}
          >
            <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-light-tertiary text-light-on-tertiary shadow border-2 border-light-surface-container-lowest">
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                home
              </span>
            </span>
            <span className="mt-1 px-1.5 py-0.5 rounded bg-light-surface-container-lowest/90 text-[10px] font-label text-light-on-surface shadow-sm whitespace-nowrap">
              {props.destinationLabel}
            </span>
          </div>

          {/* Top Map Glass Pills: Position Age <=15s & ETA */}
          <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2 pointer-events-none">
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-light-surface-container-lowest/90 backdrop-blur-md border border-light-outline-variant shadow-sm">
              <span className="w-2 h-2 rounded-full bg-success" aria-hidden="true"></span>
              <span className="font-label text-label-sm text-light-on-surface tabular-nums">
                {props.stage === 4
                  ? 'Delivered • GPS verified'
                  : `GPS live • ${props.gpsAgeSeconds}s ago`}
              </span>
            </div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-light-primary text-light-on-primary shadow-sm">
              <span className="font-mono text-mono-md tabular-nums">
                {props.stage === 4
                  ? 'Arrived'
                  : `${props.etaMinutes} min • ${props.distanceKm.toFixed(1)} km`}
              </span>
            </div>
          </div>
        </>
      )}

      {/* Picker Pin Mode */}
      {props.mode === 'picker' && (
        <>
          <div
            className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none transition-all duration-150"
            style={{ left: `${props.pinX}%`, top: `${props.pinY}%` }}
          >
            <span className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-light-primary text-light-on-primary shadow-lg border-2 border-light-surface-container-lowest">
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                location_on
              </span>
            </span>
          </div>
          <span className="absolute bottom-2 left-2 px-2.5 py-1 rounded-full bg-light-surface-container-lowest/90 backdrop-blur-md font-label text-label-sm text-light-on-surface shadow-sm pointer-events-none">
            {props.hintText}
          </span>
        </>
      )}
    </div>
  );
}
