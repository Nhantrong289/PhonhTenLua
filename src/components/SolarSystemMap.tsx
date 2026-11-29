import React, { useState } from 'react';
import { PlanetInfo } from '../types';
import { SOLAR_SYSTEM_PLANETS } from '../solarAndMissions';
import {
  Compass,
  Coins,
  CheckCircle2,
  Sparkles,
  Ruler,
  Thermometer,
  Clock,
  Orbit,
  Globe2,
  ArrowDownUp
} from 'lucide-react';

interface SolarSystemMapProps {
  exploredPlanetIds: string[];
  bestAltitude: number;
  onExplorePlanet: (planet: PlanetInfo) => void;
}

const renderPlanetIllustration = (planet: PlanetInfo, sizeClass = 'w-20 h-20') => (
  <svg className={sizeClass} viewBox="0 0 100 100">
    <defs>
      <radialGradient id={`grad-${planet.id}`} cx="35%" cy="35%" r="68%">
        <stop offset="0%" stopColor="#ffffff" stopOpacity="0.45" />
        <stop offset="28%" stopColor={planet.primaryColor} />
        <stop offset="100%" stopColor={planet.secondaryColor} />
      </radialGradient>
    </defs>

    {planet.isStar && (
      <circle cx="50" cy="50" r="46" fill={planet.primaryColor} opacity="0.22" />
    )}

    {planet.hasRings && (
      <ellipse
        cx="50"
        cy="50"
        rx="45"
        ry="13"
        transform="rotate(-18 50 50)"
        fill="none"
        stroke="#fde68a"
        strokeWidth="5"
        opacity="0.7"
      />
    )}

    <circle
      cx="50"
      cy="50"
      r={planet.isStar ? 34 : 28}
      fill={`url(#grad-${planet.id})`}
      stroke={planet.isStar ? '#fef08a' : '#e2e8f0'}
      strokeOpacity="0.4"
      strokeWidth="1.5"
    />

    {planet.id === 'earth' && (
      <g opacity="0.7" fill="#10b981">
        <path d="M36,38 Q46,32 52,40 Q56,48 45,52 Q36,48 36,38 Z" />
        <path d="M55,54 Q66,50 68,62 Q60,68 54,60 Z" />
      </g>
    )}

    {planet.id === 'jupiter' && (
      <g opacity="0.4" stroke="#7c2d12" strokeWidth="3" fill="none">
        <path d="M26,40 Q50,36 74,40" />
        <path d="M24,52 Q50,56 76,52" />
        <path d="M28,63 Q50,60 72,63" />
      </g>
    )}

    {planet.hasRings && (
      <path
        d="M8,59 A45,13 -18 0 0 92,41"
        fill="none"
        stroke="#fef08a"
        strokeWidth="4.5"
        opacity="0.88"
      />
    )}
  </svg>
);

export const SolarSystemMap: React.FC<SolarSystemMapProps> = ({
  exploredPlanetIds,
  bestAltitude,
  onExplorePlanet
}) => {
  const [selectedId, setSelectedId] = useState<string>('earth');
  const selectedPlanet =
    SOLAR_SYSTEM_PLANETS.find(p => p.id === selectedId) || SOLAR_SYSTEM_PLANETS[3];
  const isSelectedExplored = exploredPlanetIds.includes(selectedPlanet.id);

  return (
    <div className="w-full h-full flex flex-col lg:flex-row bg-slate-950 text-white overflow-hidden">
      {/* Main 2D Solar System Orbit Canvas */}
      <div className="flex-1 relative overflow-hidden flex flex-col justify-between p-4 sm:p-6 min-h-[320px]">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_25%_50%,rgba(59,130,246,0.16),rgba(88,28,135,0.12)_45%,rgba(2,6,23,1)_85%)] pointer-events-none" />
        <div className="absolute inset-0 bg-[radial-gradient(#334155_1px,transparent_1px)] [background-size:28px_28px] opacity-30 pointer-events-none" />

        {/* Header Strip */}
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-cyan-300 flex items-center gap-2">
              <Orbit className="w-5 h-5 text-indigo-400" />
              Bản Đồ Hệ Mặt Trời 2D
            </h2>
            <p className="text-xs text-slate-400">
              Nhấn vào Mặt Trời hoặc các hành tinh để xem thông số khoa học và ghi nhận khám phá.
            </p>
          </div>
          <div className="bg-slate-900/90 border border-indigo-500/40 rounded-xl px-3.5 py-2 text-xs font-mono tabular-nums flex items-center gap-3">
            <span className="text-cyan-300 font-semibold">
              Đã khám phá: {exploredPlanetIds.length}/{SOLAR_SYSTEM_PLANETS.length}
            </span>
            <span className="text-slate-600">|</span>
            <span className="text-indigo-300">
              Kỷ lục độ cao: {Math.round(bestAltitude).toLocaleString()} m
            </span>
          </div>
        </div>

        {/* Interactive 2D Orbital Plane */}
        <div className="relative z-10 flex-1 flex items-center justify-center my-2 overflow-x-auto overflow-y-hidden">
          <div className="relative min-w-[660px] w-full max-w-4xl h-[340px] sm:h-[400px] flex items-center">
            {/* Orbital Curves SVG Backdrop */}
            <svg
              className="absolute inset-0 w-full h-full pointer-events-none"
              viewBox="0 0 900 400"
              preserveAspectRatio="none"
            >
              {SOLAR_SYSTEM_PLANETS.filter(p => !p.isStar).map((p) => {
                const cx = 72 + p.orbitIndex * 116;
                return (
                  <ellipse
                    key={p.id}
                    cx="72"
                    cy="200"
                    rx={cx - 72}
                    ry={32 + p.orbitIndex * 27}
                    fill="none"
                    stroke={selectedId === p.id ? '#38bdf8' : '#334155'}
                    strokeOpacity={selectedId === p.id ? '0.65' : '0.45'}
                    strokeDasharray={selectedId === p.id ? '6 4' : '3 5'}
                    strokeWidth={selectedId === p.id ? '2' : '1.2'}
                  />
                );
              })}
            </svg>

            {/* Clickable Planets Along Ecliptic */}
            <div className="relative w-full h-full flex items-center justify-between px-4 sm:px-8">
              {SOLAR_SYSTEM_PLANETS.map((planet, index) => {
                const isSelected = planet.id === selectedId;
                const isExplored = exploredPlanetIds.includes(planet.id);
                const verticalJitter = index % 2 === 0 ? -12 : 16;

                return (
                  <button
                    key={planet.id}
                    type="button"
                    onClick={() => setSelectedId(planet.id)}
                    style={{ transform: `translateY(${planet.isStar ? 0 : verticalJitter}px)` }}
                    className={`group flex flex-col items-center gap-2 p-2 rounded-2xl transition-all cursor-pointer active:scale-95 ${
                      isSelected
                        ? 'bg-indigo-600/25 ring-2 ring-cyan-400 shadow-lg shadow-cyan-500/20'
                        : 'hover:bg-slate-900/70'
                    }`}
                  >
                    <div className="relative flex items-center justify-center">
                      {renderPlanetIllustration(
                        planet,
                        planet.isStar
                          ? 'w-20 h-20 sm:w-24 sm:h-24'
                          : planet.id === 'jupiter' || planet.id === 'saturn'
                          ? 'w-14 h-14 sm:w-16 sm:h-16'
                          : 'w-11 h-11 sm:w-12 sm:h-12'
                      )}
                      {isExplored && (
                        <span
                          className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-emerald-500 border-2 border-slate-950 flex items-center justify-center shadow"
                          title="Đã khám phá"
                        >
                          <CheckCircle2 className="w-3 h-3 text-white" />
                        </span>
                      )}
                    </div>
                    <span
                      className={`text-xs font-bold whitespace-nowrap transition-colors ${
                        isSelected ? 'text-cyan-300' : 'text-slate-300 group-hover:text-white'
                      }`}
                    >
                      {planet.name}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="relative z-10 text-[11px] text-slate-400 flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/80 pt-3">
          <span>Mẹo: Chạm từng hành tinh để thu thập dữ liệu khoa học và nhận điểm thưởng nhiệm vụ.</span>
          <span className="text-cyan-400 font-medium">Hệ Mặt Trời · 7 Thiên Thể Chính</span>
        </div>
      </div>

      {/* Compact Non-Blocking Planet Details Panel */}
      <aside className="w-full lg:w-96 bg-slate-900/95 border-t lg:border-t-0 lg:border-l border-indigo-900/50 p-5 flex flex-col gap-4 overflow-y-auto shrink-0 max-h-[46vh] lg:max-h-none">
        <div className="flex items-center gap-4 border-b border-slate-800 pb-4">
          <div className="w-20 h-20 rounded-2xl bg-slate-950 border border-indigo-500/30 flex items-center justify-center shrink-0">
            {renderPlanetIllustration(selectedPlanet, 'w-18 h-18')}
          </div>
          <div className="min-w-0">
            <div className="text-xs font-semibold text-indigo-300">{selectedPlanet.typeLabel}</div>
            <h3 className="text-xl font-extrabold text-white truncate">
              {selectedPlanet.name} <span className="text-sm font-normal text-slate-400">({selectedPlanet.englishName})</span>
            </h3>
            <div className="mt-1.5 flex items-center gap-2">
              {isSelectedExplored ? (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-400">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Đã khám phá thiên thể
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-300">
                  <Sparkles className="w-3.5 h-3.5" /> Chưa khám phá (+{selectedPlanet.exploreRewardGold.toLocaleString()} Vàng)
                </span>
              )}
            </div>
          </div>
        </div>

        <p className="text-xs text-slate-300 leading-relaxed bg-slate-950/70 border border-slate-800 rounded-2xl p-3.5">
          {selectedPlanet.summary}
        </p>

        {/* Scientific Metrics Grid */}
        <div className="grid grid-cols-2 gap-2.5 text-xs">
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-3">
            <div className="text-[11px] text-slate-400 flex items-center gap-1">
              <Compass className="w-3.5 h-3.5 text-cyan-400" /> Khoảng cách
            </div>
            <div className="font-semibold text-white mt-1">{selectedPlanet.distanceAU}</div>
          </div>
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-3">
            <div className="text-[11px] text-slate-400 flex items-center gap-1">
              <Ruler className="w-3.5 h-3.5 text-indigo-400" /> Đường kính
            </div>
            <div className="font-semibold text-white mt-1">{selectedPlanet.diameterKm}</div>
          </div>
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-3">
            <div className="text-[11px] text-slate-400 flex items-center gap-1">
              <Thermometer className="w-3.5 h-3.5 text-orange-400" /> Nhiệt độ
            </div>
            <div className="font-semibold text-white mt-1">{selectedPlanet.temperature}</div>
          </div>
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-3">
            <div className="text-[11px] text-slate-400 flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-emerald-400" /> Chu kỳ quay
            </div>
            <div className="font-semibold text-white mt-1">{selectedPlanet.orbitalPeriod}</div>
          </div>
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-3">
            <div className="text-[11px] text-slate-400 flex items-center gap-1">
              <ArrowDownUp className="w-3.5 h-3.5 text-purple-400" /> Trọng lực
            </div>
            <div className="font-semibold text-white mt-1">{selectedPlanet.gravity}</div>
          </div>
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-3">
            <div className="text-[11px] text-slate-400 flex items-center gap-1">
              <Globe2 className="w-3.5 h-3.5 text-amber-400" /> Vệ tinh
            </div>
            <div className="font-semibold text-white mt-1">{selectedPlanet.moons}</div>
          </div>
        </div>

        {/* Explore Action Button */}
        <button
          type="button"
          onClick={() => onExplorePlanet(selectedPlanet)}
          disabled={isSelectedExplored}
          className={`w-full py-3 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all active:scale-95 cursor-pointer ${
            isSelectedExplored
              ? 'bg-emerald-600/20 border border-emerald-500/40 text-emerald-300 cursor-default'
              : 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white shadow-lg shadow-indigo-600/30'
          }`}
        >
          {isSelectedExplored ? (
            <>
              <CheckCircle2 className="w-4 h-4" />
              Đã Lưu Vào Nhật Ký Khám Phá
            </>
          ) : (
            <>
              <Coins className="w-4 h-4 text-amber-300" />
              Khám Phá Ngay (+{selectedPlanet.exploreRewardGold.toLocaleString()} Vàng)
            </>
          )}
        </button>
      </aside>
    </div>
  );
};
