import React, { useState } from 'react';
import { 
  Rocket, Wrench, Globe, Play, RotateCcw, ChevronUp, ChevronDown, 
  Sparkles, CheckCircle, Shield, Zap, Flame, Compass, Eye, FastForward, AlertTriangle, Trophy, Coins, X, Info
} from 'lucide-react';
import { RocketStage, FlightTelemetry, MissionObjective, PartType } from '../types';
import { PART_DEFINITIONS } from '../constants';

interface UIOverlayProps {
  activeTab: 'vab' | 'flight';
  setActiveTab: (tab: 'vab' | 'flight') => void;
  stages: RocketStage[];
  onAddPart: (partId: PartType) => void;
  onRemovePart: (stageNum: number, instanceId: string) => void;
  onAddStage: () => void;
  onLoadPreset: () => void;
  onLaunch: () => void;
  onReset: () => void;
  telemetry: FlightTelemetry;
  setTelemetry: React.Dispatch<React.SetStateAction<FlightTelemetry>>;
  isMapMode: boolean;
  setIsMapMode: (mapMode: boolean) => void;
  timeWarp: number;
  setTimeWarp: (warp: number) => void;
  missions: MissionObjective[];
  totalMass: number;
  totalTWR: number;
  totalDeltaV: number;
  totalCost: number;
  gold: number;
  setGold: React.Dispatch<React.SetStateAction<number>>;
  trophies: number;
  setStages: React.Dispatch<React.SetStateAction<RocketStage[]>>;
}

export const UIOverlay: React.FC<UIOverlayProps> = ({
  activeTab,
  setActiveTab,
  stages,
  onAddPart,
  onRemovePart,
  onAddStage,
  onLoadPreset,
  onLaunch,
  onReset,
  telemetry,
  setTelemetry,
  isMapMode,
  setIsMapMode,
  timeWarp,
  setTimeWarp,
  missions,
  totalMass,
  totalTWR,
  totalDeltaV,
  totalCost,
  gold,
  setGold,
  trophies,
  setStages
}) => {
  const [selectedCategory, setSelectedCategory] = useState<'nose' | 'tank' | 'engine' | 'fuel_pod' | 'fins'>('nose');
  
  // Selection states for the right-side VAB panel
  const [selectedNose, setSelectedNose] = useState<string>('nose_standard');
  const [selectedBody, setSelectedBody] = useState<string>('tank_large');
  const [selectedEngine, setSelectedEngine] = useState<string>('engine_booster');
  const [selectedFuel, setSelectedFuel] = useState<string>('tank_small');
  const [selectedFin, setSelectedFin] = useState<string>('fins');

  if ((activeTab as string) === 'flight') {
    return null;
  }

  const handleUpdateBuild = (partId: PartType) => {
    onAddPart(partId);
  };

  const handleCompleteBuild = () => {
    onLaunch();
  };

  const handleResetBuild = () => {
    onLoadPreset();
  };

  return (
    <div className="absolute inset-0 pointer-events-none flex justify-between p-6 z-20 font-sans">
      
      {/* Left side info / spacer */}
      <div className="flex flex-col gap-4 pointer-events-auto">
        <div className="flex items-center gap-3 bg-slate-900/90 border border-slate-800 px-4 py-3 rounded-2xl shadow-xl backdrop-blur-md">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-cyan-600 to-blue-500 flex items-center justify-center text-white shadow-lg">
            <Rocket className="w-5 h-5" />
          </div>
          <div>
            <span className="text-base font-bold text-white">CosmoCraft 3D</span>
            <div className="text-[11px] text-slate-400 font-mono">Xưởng Lắp Ráp VAB</div>
          </div>
        </div>

        <div className="bg-slate-900/80 border border-slate-800 p-4 rounded-2xl shadow-xl backdrop-blur-md text-xs text-slate-300 w-72 space-y-2">
          <div className="font-bold text-cyan-400">Hướng Dẫn Xưởng 3D:</div>
          <p>• Dùng chuột trái/phải để xoay góc nhìn 3D quanh tên lửa.</p>
          <p>• Cuộn chuột để phóng to / thu nhỏ.</p>
          <p>• Chọn linh kiện bên phải để lắp vào tên lửa theo thời gian thực.</p>
        </div>
      </div>

      {/* Right side Assembly Panel (Width 380px, max 35% screen) */}
      <div className="pointer-events-auto w-[380px] max-w-[35vw] bg-slate-900/95 border border-slate-800 rounded-3xl shadow-2xl backdrop-blur-xl flex flex-col h-[calc(100vh-3rem)] overflow-hidden">
        
        {/* Panel Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-950/60">
          <div className="flex items-center gap-2">
            <Wrench className="w-4 h-4 text-cyan-400" />
            <h2 className="text-sm font-bold text-white uppercase tracking-wider">Lắp Ráp Tên Lửa (VAB)</h2>
          </div>
          <div className="flex items-center gap-2 font-mono text-xs text-amber-400">
            <span>🪙 {gold}</span>
          </div>
        </div>

        {/* Category Tabs */}
        <div className="grid grid-cols-5 gap-1 p-2 bg-slate-950/40 border-b border-slate-800 text-[11px] font-semibold">
          {[
            { id: 'nose', label: '1. Đầu' },
            { id: 'tank', label: '2. Thân' },
            { id: 'engine', label: '3. Động Cơ' },
            { id: 'fuel_pod', label: '4. Nhiên Liệu' },
            { id: 'fins', label: '5. Cánh' }
          ].map(cat => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id as any)}
              className={`py-2 px-1 rounded-xl transition-all truncate ${selectedCategory === cat.id ? 'bg-cyan-600 text-white shadow-md' : 'text-slate-400 hover:text-white'}`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Parts List with independent scrollbar */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {selectedCategory === 'nose' && (
            <>
              {[
                { id: 'nose_standard', name: 'Đầu Tên Lửa Tiêu Chuẩn', desc: 'Chóp nón khí động học chuẩn.' },
                { id: 'nose_aerodynamic', name: 'Đầu Tên Lửa Siêu Thanh', desc: 'Thuôn nhọn giảm lực cản tối đa.' },
                { id: 'nose_heavy', name: 'Khoang Chỉ Huy Chịu Nhiệt', desc: 'Chịu nhiệt cực tốt khi hồi quyển.' }
              ].map(item => (
                <div 
                  key={item.id}
                  onClick={() => { setSelectedNose(item.id); handleUpdateBuild(item.id as PartType); }}
                  className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex flex-col gap-1.5 ${selectedNose === item.id ? 'bg-cyan-600/20 border-cyan-400 shadow-lg shadow-cyan-500/10 ring-1 ring-cyan-400' : 'bg-slate-950/60 border-slate-800 hover:border-slate-700'}`}
                >
                  <div className="flex justify-between items-center text-xs font-bold text-white">
                    <span>{item.name}</span>
                    <span className="text-emerald-400 font-mono">$1,500</span>
                  </div>
                  <p className="text-[11px] text-slate-400">{item.desc}</p>
                </div>
              ))}
            </>
          )}

          {selectedCategory === 'tank' && (
            <>
              {[
                { id: 'tank_small', name: 'Thân Hợp Kim Nhỏ', desc: 'Thân trụ trắng tiêu chuẩn.' },
                { id: 'tank_large', name: 'Thân Trụ Cao Cấp', desc: 'Dung tích lớn chịu lực cao.' },
                { id: 'tank_heavy', name: 'Thân Bọc Thép Đen', desc: 'Chuyên dụng liên hành tinh.' }
              ].map(item => (
                <div 
                  key={item.id}
                  onClick={() => { setSelectedBody(item.id); handleUpdateBuild(item.id as PartType); }}
                  className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex flex-col gap-1.5 ${selectedBody === item.id ? 'bg-cyan-600/20 border-cyan-400 shadow-lg shadow-cyan-500/10 ring-1 ring-cyan-400' : 'bg-slate-950/60 border-slate-800 hover:border-slate-700'}`}
                >
                  <div className="flex justify-between items-center text-xs font-bold text-white">
                    <span>{item.name}</span>
                    <span className="text-emerald-400 font-mono">$2,800</span>
                  </div>
                  <p className="text-[11px] text-slate-400">{item.desc}</p>
                </div>
              ))}
            </>
          )}

          {selectedCategory === 'engine' && (
            <>
              {[
                { id: 'engine_booster', name: 'Động Cơ Cất Cánh', desc: 'Động cơ phản lực cất cánh cực mạnh.' },
                { id: 'engine_vacuum', name: 'Động Cơ Chân Không', desc: 'Tối ưu hóa ngoài không gian.' },
                { id: 'engine_ion', name: 'Động Cơ Ion Xanh', desc: 'Xung lực cao bay sâu.' }
              ].map(item => (
                <div 
                  key={item.id}
                  onClick={() => { setSelectedEngine(item.id); handleUpdateBuild(item.id as PartType); }}
                  className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex flex-col gap-1.5 ${selectedEngine === item.id ? 'bg-cyan-600/20 border-cyan-400 shadow-lg shadow-cyan-500/10 ring-1 ring-cyan-400' : 'bg-slate-950/60 border-slate-800 hover:border-slate-700'}`}
                >
                  <div className="flex justify-between items-center text-xs font-bold text-white">
                    <span>{item.name}</span>
                    <span className="text-emerald-400 font-mono">$4,500</span>
                  </div>
                  <p className="text-[11px] text-slate-400">{item.desc}</p>
                </div>
              ))}
            </>
          )}

          {selectedCategory === 'fuel_pod' && (
            <>
              {[
                { id: 'fuel_pod_1', name: 'Bình Phụ Nhôm', desc: 'Bình phụ trữ nhiên liệu.' },
                { id: 'fuel_pod_2', name: 'Bình Phụ Titan', desc: 'Áp suất cao chịu lực.' },
                { id: 'fuel_pod_3', name: 'Khối Trữ Xenos', desc: 'Năng lượng thế hệ mới.' }
              ].map(item => (
                <div 
                  key={item.id}
                  onClick={() => { setSelectedFuel(item.id); handleUpdateBuild(item.id as PartType); }}
                  className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex flex-col gap-1.5 ${selectedFuel === item.id ? 'bg-cyan-600/20 border-cyan-400 shadow-lg shadow-cyan-500/10 ring-1 ring-cyan-400' : 'bg-slate-950/60 border-slate-800 hover:border-slate-700'}`}
                >
                  <div className="flex justify-between items-center text-xs font-bold text-white">
                    <span>{item.name}</span>
                    <span className="text-emerald-400 font-mono">$800</span>
                  </div>
                  <p className="text-[11px] text-slate-400">{item.desc}</p>
                </div>
              ))}
            </>
          )}

          {selectedCategory === 'fins' && (
            <>
              {[
                { id: 'fins', name: 'Cánh Vây Tiêu Chuẩn', desc: 'Cân bằng khí động học.' },
                { id: 'fins_delta', name: 'Cánh Vây Delta Lớn', desc: 'Điều hướng linh hoạt.' },
                { id: 'fins_grid', name: 'Cánh Vây Lưới Siêu Thanh', desc: 'Hiệu suất cao ở tốc độ Mach lớn.' }
              ].map(item => (
                <div 
                  key={item.id}
                  onClick={() => { setSelectedFin(item.id); handleUpdateBuild(item.id as PartType); }}
                  className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex flex-col gap-1.5 ${selectedFin === item.id ? 'bg-cyan-600/20 border-cyan-400 shadow-lg shadow-cyan-500/10 ring-1 ring-cyan-400' : 'bg-slate-950/60 border-slate-800 hover:border-slate-700'}`}
                >
                  <div className="flex justify-between items-center text-xs font-bold text-white">
                    <span>{item.name}</span>
                    <span className="text-emerald-400 font-mono">$300</span>
                  </div>
                  <p className="text-[11px] text-slate-400">{item.desc}</p>
                </div>
              ))}
            </>
          )}
        </div>

        {/* Panel Footer: Total mass, cost, and action buttons */}
        <div className="p-4 border-t border-slate-800 bg-slate-950/80 flex flex-col gap-3 font-mono text-xs">
          <div className="flex justify-between text-slate-400">
            <span>Tổng Khối Lượng: <strong className="text-white">{totalMass.toFixed(1)}t</strong></span>
            <span>Tổng Chi Phí: <strong className="text-amber-400">${totalCost.toLocaleString()}</strong></span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleResetBuild}
              className="flex-1 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold rounded-xl text-xs transition-all"
            >
              Làm Lại
            </button>
            <button
              onClick={handleCompleteBuild}
              className="flex-1 py-2.5 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-semibold rounded-xl text-xs shadow-lg shadow-cyan-600/30 transition-all flex items-center justify-center gap-1.5"
            >
              <CheckCircle className="w-4 h-4" />
              Hoàn Thành
            </button>
          </div>
        </div>

      </div>

    </div>
  );
};
