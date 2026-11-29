import React, { useState } from 'react';
import { PlanetInfo } from '../types';
import { SOLAR_SYSTEM_PLANETS, PLANET_UNLOCK_ORDER } from '../solarAndMissions';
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
  ArrowDownUp,
  Lock,
  Play,
  Skull
} from 'lucide-react';

interface SolarSystemMapProps {
  exploredPlanetIds: string[];
  unlockedPlanetIds: string[];
  completedPlanetIds: string[];
  selectedPlanetId: string;
  bestAltitude: number;
  isShipReady: boolean;
  onExplorePlanet: (planet: PlanetInfo) => void;
  onSelectAndPlayPlanet: (planetId: string) => void;
}

const renderPlanetIllustration = (
  planet: PlanetInfo,
  sizeClass = 'w-14 h-14',
  locked = false
) => (
  <svg
    className={`${sizeClass} ${locked ? 'grayscale opacity-55' : ''}`}
    viewBox="0 0 100 100"
  >
    <defs>
      <radialGradient id={`grad-${planet.id}`} cx="35%" cy="35%" r="68%">
        <stop offset="0%" stopColor="#ffffff" stopOpacity="0.48" />
        <stop offset="30%" stopColor={planet.primaryColor} />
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
        ry="12"
        transform={planet.id === 'uranus' ? 'rotate(68 50 50)' : 'rotate(-18 50 50)'}
        fill="none"
        stroke={planet.id === 'uranus' ? '#a5f3fc' : '#fde68a'}
        strokeWidth={planet.id === 'uranus' ? '3' : '5.5'}
        opacity={planet.id === 'uranus' ? '0.55' : '0.72'}
      />
    )}

    <circle
      cx="50"
      cy="50"
      r={planet.isStar ? 34 : 28}
      fill={`url(#grad-${planet.id})`}
      stroke={planet.isStar ? '#fef08a' : '#e2e8f0'}
      strokeOpacity="0.45"
      strokeWidth="1.5"
    />

    {planet.id === 'mercury' && (
      <g opacity="0.4" fill="#334155">
        <circle cx="40" cy="42" r="4.5" />
        <circle cx="58" cy="56" r="5.5" />
        <circle cx="56" cy="37" r="3" />
      </g>
    )}

    {planet.id === 'venus' && (
      <g opacity="0.38" stroke="#fef3c7" strokeWidth="3" fill="none">
        <path d="M28,42 Q50,36 72,44" />
        <path d="M26,56 Q50,62 74,54" />
      </g>
    )}

    {planet.id === 'earth' && (
      <g opacity="0.78" fill="#10b981">
        <path d="M36,38 Q46,32 52,40 Q56,48 45,52 Q36,48 36,38 Z" />
        <path d="M55,54 Q66,50 68,62 Q60,68 54,60 Z" />
      </g>
    )}

    {planet.id === 'mars' && (
      <g opacity="0.45" fill="#7f1d1d">
        <circle cx="42" cy="48" r="5" />
        <circle cx="58" cy="40" r="3.5" />
        <path d="M36,62 Q50,58 64,62" stroke="#fca5a5" strokeWidth="1.5" fill="none" />
      </g>
    )}

    {planet.id === 'jupiter' && (
      <g opacity="0.45">
        <path d="M26,40 Q50,36 74,40" stroke="#7c2d12" strokeWidth="3" fill="none" />
        <path d="M24,52 Q50,56 76,52" stroke="#7c2d12" strokeWidth="3" fill="none" />
        <path d="M28,63 Q50,60 72,63" stroke="#9a3412" strokeWidth="2.5" fill="none" />
        <ellipse cx="58" cy="57" rx="6" ry="4" fill="#dc2626" opacity="0.75" />
      </g>
    )}

    {planet.id === 'neptune' && (
      <g opacity="0.48">
        <path d="M28,43 Q50,39 72,43" stroke="#93c5fd" strokeWidth="2.2" fill="none" />
        <path d="M26,57 Q50,61 74,57" stroke="#bfdbfe" strokeWidth="2" fill="none" />
        <ellipse cx="44" cy="52" rx="5.5" ry="3.5" fill="#1e3a8a" />
      </g>
    )}

    {planet.hasRings && planet.id === 'saturn' && (
      <path
        d="M8,59 A45,12 -18 0 0 92,41"
        fill="none"
        stroke="#fef08a"
        strokeWidth="4.5"
        opacity="0.9"
      />
    )}
  </svg>
);

export const SolarSystemMap: React.FC<SolarSystemMapProps> = ({
  exploredPlanetIds,
  unlockedPlanetIds,
  completedPlanetIds,
  selectedPlanetId,
  bestAltitude,
  isShipReady,
  onExplorePlanet,
  onSelectAndPlayPlanet
}) => {
  const [inspectId, setInspectId] = useState<string>(selectedPlanetId || 'mercury');
  const selectedPlanet =
    SOLAR_SYSTEM_PLANETS.find(p => p.id === inspectId) || SOLAR_SYSTEM_PLANETS[1];

  const isStar = Boolean(selectedPlanet.isStar);
  const isUnlocked = !isStar && unlockedPlanetIds.includes(selectedPlanet.id);
  const isCompleted = !isStar && completedPlanetIds.includes(selectedPlanet.id);
  const isCurrentlySelectedStage = !isStar && selectedPlanetId === selectedPlanet.id;
  const isSelectedExplored = exploredPlanetIds.includes(selectedPlanet.id);

  const stageIdx = PLANET_UNLOCK_ORDER.indexOf(selectedPlanet.id as any);
  const prevPlanetName =
    stageIdx > 0
      ? SOLAR_SYSTEM_PLANETS.find(p => p.id === PLANET_UNLOCK_ORDER[stageIdx - 1])?.name
      : null;

  const statusText = isStar
    ? 'Ngôi Sao Trung Tâm'
    : isCompleted
      ? 'Đã hoàn thành'
      : isCurrentlySelectedStage
        ? 'Đang chơi'
        : isUnlocked
          ? 'Đã mở khóa'
          : 'Chưa mở khóa';

  const statusColorClass = isStar
    ? 'text-amber-300'
    : isCompleted
      ? 'text-emerald-400'
      : isUnlocked
        ? 'text-cyan-300'
        : 'text-slate-400';

  return (
    <div className="w-full h-full flex flex-col lg:flex-row bg-slate-950 text-white overflow-hidden">
      {/* Main 2D Solar System Orbit Canvas */}
      <div className="flex-1 relative overflow-hidden flex flex-col justify-between p-4 sm:p-5 min-h-[290px]">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_15%_50%,rgba(251,191,36,0.14),rgba(30,58,138,0.16)_40%,rgba(2,6,23,1)_85%)] pointer-events-none" />
        <div className="absolute inset-0 bg-[radial-gradient(#334155_1px,transparent_1px)] [background-size:28px_28px] opacity-30 pointer-events-none" />

        {/* Header Strip */}
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-cyan-300 flex items-center gap-2">
              <Orbit className="w-5 h-5 text-indigo-400" />
              Bản Đồ Hệ Mặt Trời · 8 Hành Tinh &amp; 8 Boss
            </h2>
            <p className="text-xs text-slate-400">
              Đánh bại Boss của từng hành tinh theo thứ tự từ Sao Thủy đến Sao Hải Vương để mở khóa chặng tiếp theo.
            </p>
          </div>
          <div className="bg-slate-900/90 border border-indigo-500/40 rounded-xl px-3.5 py-2 text-xs font-mono tabular-nums flex flex-wrap items-center gap-3">
            <span className="text-emerald-300 font-semibold">
              Đã vượt: {completedPlanetIds.length}/8 Boss
            </span>
            <span className="text-slate-600" aria-hidden="true">·</span>
            <span className="text-cyan-300">
              Mở khóa: {unlockedPlanetIds.length}/8
            </span>
            <span className="text-slate-600 hidden sm:inline" aria-hidden="true">·</span>
            <span className="text-indigo-300 hidden sm:inline">
              Kỷ lục: {Math.round(bestAltitude).toLocaleString()} m
            </span>
          </div>
        </div>

        {/* Interactive 2D Orbital Plane (Sun + 8 Planets in Order) */}
        <div className="relative z-10 flex-1 flex items-center my-2 overflow-x-auto overflow-y-hidden pb-2">
          <div className="relative min-w-[820px] w-full max-w-5xl mx-auto h-[320px] sm:h-[370px] flex items-center">
            {/* Concentric Orbital Curves SVG Backdrop */}
            <svg
              className="absolute inset-0 w-full h-full pointer-events-none"
              viewBox="0 0 1000 370"
              preserveAspectRatio="none"
            >
              {SOLAR_SYSTEM_PLANETS.filter(p => !p.isStar).map((p) => {
                const cx = 64 + p.orbitIndex * 106;
                const isSelected = inspectId === p.id;
                const pUnlocked = unlockedPlanetIds.includes(p.id);
                return (
                  <ellipse
                    key={p.id}
                    cx="64"
                    cy="185"
                    rx={cx - 64}
                    ry={26 + p.orbitIndex * 20}
                    fill="none"
                    stroke={isSelected ? '#38bdf8' : pUnlocked ? '#475569' : '#1e293b'}
                    strokeOpacity={isSelected ? '0.8' : '0.55'}
                    strokeDasharray={isSelected ? '6 4' : '3 5'}
                    strokeWidth={isSelected ? '2.2' : '1.2'}
                  />
                );
              })}
            </svg>

            {/* Sun + 8 Clickable Planets Along Ecliptic */}
            <div className="relative w-full h-full flex items-center justify-between px-3 sm:px-5 gap-1">
              {SOLAR_SYSTEM_PLANETS.map((planet, index) => {
                const isSelected = planet.id === inspectId;
                const planetUnlocked = !planet.isStar && unlockedPlanetIds.includes(planet.id);
                const planetCompleted = !planet.isStar && completedPlanetIds.includes(planet.id);
                const isActiveStage = !planet.isStar && selectedPlanetId === planet.id;
                const isLocked = !planet.isStar && !planetUnlocked;
                const verticalJitter = index % 2 === 0 ? -16 : 18;

                const sizeCls = planet.isStar
                  ? 'w-16 h-16 sm:w-20 sm:h-20'
                  : planet.id === 'jupiter' || planet.id === 'saturn'
                    ? 'w-14 h-14 sm:w-16 sm:h-16'
                    : planet.id === 'uranus' || planet.id === 'neptune'
                      ? 'w-12 h-12 sm:w-13 sm:h-13'
                      : 'w-11 h-11 sm:w-12 sm:h-12';

                return (
                  <button
                    key={planet.id}
                    type="button"
                    onClick={() => setInspectId(planet.id)}
                    style={{ transform: `translateY(${planet.isStar ? 0 : verticalJitter}px)` }}
                    className={`group flex flex-col items-center gap-1.5 p-2 rounded-2xl transition-all cursor-pointer active:scale-95 shrink-0 ${
                      isSelected
                        ? 'bg-indigo-600/30 ring-2 ring-cyan-400 shadow-lg shadow-cyan-500/20'
                        : isActiveStage
                          ? 'bg-cyan-500/10 ring-1 ring-cyan-500/50'
                          : 'hover:bg-slate-900/75'
                    }`}
                  >
                    <div className="relative flex items-center justify-center">
                      {renderPlanetIllustration(planet, sizeCls, isLocked)}

                      {/* Completion Checkmark */}
                      {planetCompleted && (
                        <span
                          className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-emerald-500 border-2 border-slate-950 flex items-center justify-center shadow"
                          title="Đã đánh bại Boss"
                        >
                          <CheckCircle2 className="w-3 h-3 text-white" />
                        </span>
                      )}

                      {/* Locked Padlock Icon */}
                      {isLocked && (
                        <span
                          className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-slate-800 border border-slate-600 flex items-center justify-center shadow"
                          title="Chưa mở khóa"
                        >
                          <Lock className="w-2.5 h-2.5 text-amber-400" />
                        </span>
                      )}
                    </div>

                    <div className="text-center leading-tight">
                      <div
                        className={`text-xs font-bold whitespace-nowrap transition-colors ${
                          isSelected
                            ? 'text-cyan-300'
                            : isLocked
                              ? 'text-slate-500'
                              : 'text-slate-200 group-hover:text-white'
                        }`}
                      >
                        {planet.stageOrder ? `${planet.stageOrder}. ` : ''}{planet.name}
                      </div>
                      {!planet.isStar && (
                        <div className="text-[10px] text-slate-400 whitespace-nowrap">
                          {planet.englishName}
                        </div>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="relative z-10 text-[11px] text-slate-400 flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/80 pt-2.5">
          <span>
            Thứ tự mở khóa: Sao Thủy → Sao Kim → Trái Đất → Sao Hỏa → Sao Mộc → Sao Thổ → Sao Thiên Vương → Sao Hải Vương
          </span>
          <span className="text-cyan-400 font-medium">
            Khám phá: {exploredPlanetIds.length}/{SOLAR_SYSTEM_PLANETS.length} thiên thể
          </span>
        </div>
      </div>

      {/* Compact Non-Blocking Planet & Boss Details Panel */}
      <aside className="w-full lg:w-96 bg-slate-900/95 border-t lg:border-t-0 lg:border-l border-indigo-900/50 p-4 sm:p-5 flex flex-col gap-3.5 overflow-y-auto shrink-0 max-h-[48vh] lg:max-h-none">
        <div className="flex items-center gap-3.5 border-b border-slate-800 pb-3.5">
          <div className="w-18 h-18 rounded-2xl bg-slate-950 border border-indigo-500/30 flex items-center justify-center shrink-0">
            {renderPlanetIllustration(selectedPlanet, 'w-16 h-16', !isStar && !isUnlocked)}
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-[11px] font-semibold text-indigo-300 truncate">
              {selectedPlanet.typeLabel}
            </div>
            <h3 className="text-lg font-extrabold text-white truncate">
              {selectedPlanet.name}{' '}
              <span className="text-xs font-normal text-slate-400">({selectedPlanet.englishName})</span>
            </h3>
            <div className="mt-1 flex items-center gap-2 text-xs font-semibold">
              {!isStar && !isUnlocked && <Lock className="w-3.5 h-3.5 text-amber-400 shrink-0" />}
              {isCompleted && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />}
              <span className={statusColorClass}>{statusText}</span>
            </div>
          </div>
        </div>

        {/* Boss Mission Card for Playable Planets */}
        {!isStar && selectedPlanet.bossName && (
          <div className="bg-slate-950/90 border border-red-500/30 rounded-2xl p-3.5 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <Skull className="w-4 h-4 text-red-400 shrink-0" />
                <span className="text-xs font-bold text-white truncate">
                  Boss: {selectedPlanet.bossName}
                </span>
              </div>
              <span className="text-[11px] font-semibold text-amber-300 shrink-0">
                {selectedPlanet.bossDifficulty}
              </span>
            </div>
            <div className="text-[11px] text-slate-300 leading-relaxed">
              <strong className="text-cyan-300">Môi trường:</strong> {selectedPlanet.environmentDesc}
            </div>
            <div className="text-[11px] text-slate-300 leading-relaxed">
              <strong className="text-orange-300">Kỹ năng Boss:</strong> {selectedPlanet.bossSkills}
            </div>
          </div>
        )}

        <p className="text-xs text-slate-300 leading-relaxed bg-slate-950/60 border border-slate-800 rounded-2xl p-3">
          {selectedPlanet.summary}
        </p>

        {/* Compact Scientific Metrics Grid */}
        <div className="grid grid-cols-2 gap-2 text-xs">
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-2.5">
            <div className="text-[10px] text-slate-400 flex items-center gap-1">
              <Compass className="w-3 h-3 text-cyan-400" /> Khoảng cách
            </div>
            <div className="font-semibold text-white mt-0.5 truncate">{selectedPlanet.distanceAU}</div>
          </div>
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-2.5">
            <div className="text-[10px] text-slate-400 flex items-center gap-1">
              <Ruler className="w-3 h-3 text-indigo-400" /> Đường kính
            </div>
            <div className="font-semibold text-white mt-0.5 truncate">{selectedPlanet.diameterKm}</div>
          </div>
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-2.5">
            <div className="text-[10px] text-slate-400 flex items-center gap-1">
              <Thermometer className="w-3 h-3 text-orange-400" /> Nhiệt độ
            </div>
            <div className="font-semibold text-white mt-0.5 truncate">{selectedPlanet.temperature}</div>
          </div>
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-2.5">
            <div className="text-[10px] text-slate-400 flex items-center gap-1">
              <Clock className="w-3 h-3 text-emerald-400" /> Chu kỳ quay
            </div>
            <div className="font-semibold text-white mt-0.5 truncate">{selectedPlanet.orbitalPeriod}</div>
          </div>
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-2.5">
            <div className="text-[10px] text-slate-400 flex items-center gap-1">
              <ArrowDownUp className="w-3 h-3 text-purple-400" /> Trọng lực
            </div>
            <div className="font-semibold text-white mt-0.5 truncate">{selectedPlanet.gravity}</div>
          </div>
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-2.5">
            <div className="text-[10px] text-slate-400 flex items-center gap-1">
              <Globe2 className="w-3 h-3 text-amber-400" /> Vệ tinh
            </div>
            <div className="font-semibold text-white mt-0.5 truncate">{selectedPlanet.moons}</div>
          </div>
        </div>

        {/* Play Stage Button (Only enabled when planet is unlocked) + Science Explore Button */}
        <div className="flex flex-col gap-2 pt-1">
          {!isStar && (
            <button
              type="button"
              disabled={!isUnlocked}
              onClick={() => onSelectAndPlayPlanet(selectedPlanet.id)}
              className={`w-full py-3 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all active:scale-95 ${
                isUnlocked
                  ? 'bg-gradient-to-r from-cyan-600 via-blue-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 text-white shadow-lg shadow-blue-600/30 cursor-pointer'
                  : 'bg-slate-800 border border-slate-700 text-slate-400 cursor-not-allowed'
              }`}
            >
              {isUnlocked ? (
                <>
                  <Play className="w-4 h-4 fill-current" />
                  {isShipReady
                    ? `Vào Màn Chơi — ${selectedPlanet.name}`
                    : `Chọn ${selectedPlanet.name} (Lắp Đủ Tên Lửa Để Bay)`}
                </>
              ) : (
                <>
                  <Lock className="w-4 h-4 text-amber-400" />
                  {prevPlanetName
                    ? `Đánh bại Boss ${prevPlanetName} để mở khóa`
                    : 'Hành tinh chưa mở khóa'}
                </>
              )}
            </button>
          )}

          <button
            type="button"
            onClick={() => onExplorePlanet(selectedPlanet)}
            disabled={isSelectedExplored}
            className={`w-full py-2.5 rounded-xl font-semibold text-xs flex items-center justify-center gap-2 transition-all active:scale-95 ${
              isSelectedExplored
                ? 'bg-emerald-600/15 border border-emerald-500/40 text-emerald-300 cursor-default'
                : 'bg-slate-800 hover:bg-slate-700 border border-slate-700 text-amber-300 cursor-pointer'
            }`}
          >
            {isSelectedExplored ? (
              <>
                <CheckCircle2 className="w-3.5 h-3.5" />
                Đã Lưu Dữ Liệu Khám Phá
              </>
            ) : (
              <>
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                Ghi Nhận Khám Phá (+{selectedPlanet.exploreRewardGold.toLocaleString()} Vàng)
              </>
            )}
          </button>
        </div>
      </aside>
    </div>
  );
};
