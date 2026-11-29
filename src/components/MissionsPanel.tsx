import React from 'react';
import { GameMission, MissionProgressSnapshot } from '../types';
import {
  GAME_MISSIONS,
  getMissionCurrentValue,
  isMissionConditionMet
} from '../solarAndMissions';
import { GRID_PART_CATALOG } from '../partCatalog';
import {
  Trophy,
  Coins,
  CheckCircle2,
  Gift,
  Rocket,
  Compass,
  Gauge,
  ArrowUp,
  Flag
} from 'lucide-react';

interface MissionsPanelProps {
  snapshot: MissionProgressSnapshot;
  claimedMissionIds: string[];
  onClaimMission: (mission: GameMission) => void;
}

const getCategoryIcon = (cat: GameMission['category']) => {
  switch (cat) {
    case 'launch':
      return <Rocket className="w-4 h-4 text-cyan-400" />;
    case 'altitude':
      return <ArrowUp className="w-4 h-4 text-emerald-400" />;
    case 'thrust':
      return <Gauge className="w-4 h-4 text-orange-400" />;
    case 'flight':
      return <Flag className="w-4 h-4 text-purple-400" />;
    case 'explore':
      return <Compass className="w-4 h-4 text-indigo-400" />;
  }
};

export const MissionsPanel: React.FC<MissionsPanelProps> = ({
  snapshot,
  claimedMissionIds,
  onClaimMission
}) => {
  const claimedCount = claimedMissionIds.length;
  const claimableCount = GAME_MISSIONS.filter(
    m => !claimedMissionIds.includes(m.id) && isMissionConditionMet(m, snapshot)
  ).length;

  return (
    <div className="w-full h-full bg-slate-950 text-white overflow-y-auto p-4 sm:p-6">
      <div className="max-w-5xl mx-auto flex flex-col gap-5">
        {/* Summary Banner */}
        <div className="bg-gradient-to-r from-slate-900 via-indigo-950/70 to-slate-900 border border-indigo-500/30 rounded-3xl p-5 flex flex-wrap items-center justify-between gap-4 shadow-xl">
          <div>
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <Trophy className="w-5 h-5 text-amber-400" />
              Trung Tâm Nhiệm Vụ Không Gian
            </h2>
            <p className="text-xs text-slate-300 mt-1">
              Hoàn thành các mục tiêu phóng, độ cao, lực đẩy, chuyến bay và khám phá Hệ Mặt Trời để nhận điểm thưởng & mở khóa linh kiện!
            </p>
          </div>
          <div className="flex items-center gap-3 font-mono tabular-nums text-xs">
            <div className="bg-slate-950/90 border border-slate-800 px-3.5 py-2 rounded-xl text-cyan-300">
              Hoàn thành: <strong>{claimedCount}/{GAME_MISSIONS.length}</strong>
            </div>
            {claimableCount > 0 && (
              <div className="bg-amber-500/20 border border-amber-400/50 px-3.5 py-2 rounded-xl text-amber-300 font-bold">
                {claimableCount} phần thưởng sẵn sàng!
              </div>
            )}
          </div>
        </div>

        {/* Current Telemetry Summary */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-3.5">
            <div className="text-slate-400">Độ cao kỷ lục</div>
            <div className="text-base font-bold font-mono tabular-nums text-emerald-400 mt-1">
              {Math.round(snapshot.bestAltitude).toLocaleString()} m
            </div>
          </div>
          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-3.5">
            <div className="text-slate-400">Lực đẩy cao nhất</div>
            <div className="text-base font-bold font-mono tabular-nums text-orange-400 mt-1">
              {Math.round(snapshot.bestThrust).toLocaleString()} kN
            </div>
          </div>
          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-3.5">
            <div className="text-slate-400">Chuyến bay hoàn tất</div>
            <div className="text-base font-bold font-mono tabular-nums text-purple-400 mt-1">
              {snapshot.flightsCompleted} chuyến
            </div>
          </div>
          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-3.5">
            <div className="text-slate-400">Hành tinh khám phá</div>
            <div className="text-base font-bold font-mono tabular-nums text-cyan-400 mt-1">
              {snapshot.exploredPlanetCount}/7 thiên thể
            </div>
          </div>
        </div>

        {/* Missions List */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {GAME_MISSIONS.map(mission => {
            const current = getMissionCurrentValue(mission, snapshot);
            const ratio = Math.min(1, current / mission.targetValue);
            const met = isMissionConditionMet(mission, snapshot);
            const claimed = claimedMissionIds.includes(mission.id);
            const rewardPart = mission.rewardPartId
              ? GRID_PART_CATALOG.find(p => p.id === mission.rewardPartId)
              : null;

            return (
              <div
                key={mission.id}
                className={`rounded-2xl border p-4 flex flex-col justify-between gap-3 transition-all ${
                  claimed
                    ? 'bg-slate-900/40 border-emerald-500/30'
                    : met
                    ? 'bg-indigo-950/40 border-amber-400/60 shadow-lg shadow-amber-500/10'
                    : 'bg-slate-900/85 border-slate-800'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-center shrink-0 mt-0.5">
                      {getCategoryIcon(mission.category)}
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-white">{mission.title}</h3>
                      <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">
                        {mission.description}
                      </p>
                    </div>
                  </div>

                  {claimed && (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-400 shrink-0">
                      <CheckCircle2 className="w-4 h-4" /> Đã nhận
                    </span>
                  )}
                </div>

                {/* Progress Bar */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[11px] font-mono tabular-nums text-slate-300">
                    <span>Tiến độ</span>
                    <span>
                      {Math.min(current, mission.targetValue).toLocaleString()} / {mission.targetValue.toLocaleString()} {mission.unit}
                    </span>
                  </div>
                  <div className="w-full h-2 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
                    <div
                      className={`h-full transition-all duration-300 ${
                        claimed || met
                          ? 'bg-gradient-to-r from-emerald-500 to-cyan-400'
                          : 'bg-gradient-to-r from-blue-600 to-indigo-500'
                      }`}
                      style={{ width: `${Math.round(ratio * 100)}%` }}
                    />
                  </div>
                </div>

                {/* Rewards & Action */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-800/80">
                  <div className="flex flex-wrap items-center gap-2 text-xs font-mono tabular-nums">
                    <span className="text-amber-400 flex items-center gap-1 font-semibold">
                      <Coins className="w-3.5 h-3.5" /> +{mission.rewardGold.toLocaleString()}
                    </span>
                    <span className="text-amber-300 flex items-center gap-1 font-semibold">
                      <Trophy className="w-3.5 h-3.5" /> +{mission.rewardTrophies}
                    </span>
                    {rewardPart && (
                      <span className="text-cyan-300 font-sans font-semibold flex items-center gap-1">
                        <Gift className="w-3.5 h-3.5" /> Mở khóa: {rewardPart.name}
                      </span>
                    )}
                  </div>

                  {!claimed && (
                    <button
                      type="button"
                      disabled={!met}
                      onClick={() => onClaimMission(mission)}
                      className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all active:scale-95 cursor-pointer ${
                        met
                          ? 'bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 shadow-md shadow-amber-500/25'
                          : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                      }`}
                    >
                      {met ? 'Nhận Thưởng' : 'Chưa Đạt'}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
