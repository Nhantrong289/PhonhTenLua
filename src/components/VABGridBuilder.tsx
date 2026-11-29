import React, { useState } from 'react';
import {
  Rocket,
  Plane,
  Play,
  Trash2,
  Coins,
  Trophy,
  Lock,
  Shield,
  Zap,
  Bomb,
  ArrowUpCircle,
  Wrench
} from 'lucide-react';
import { GridPartItem, ShipUpgrades } from '../types';
import { GRID_PART_CATALOG, getUpgradeCost, computeShipStats } from '../partCatalog';

export type { GridPartItem };

interface VABGridBuilderProps {
  gridState: Record<string, GridPartItem | null>;
  setGridState: React.Dispatch<React.SetStateAction<Record<string, GridPartItem | null>>>;
  onLaunch: () => void;
  gold: number;
  setGold: React.Dispatch<React.SetStateAction<number>>;
  trophies: number;
  ownedPartIds: string[];
  setOwnedPartIds: React.Dispatch<React.SetStateAction<string[]>>;
  upgrades: ShipUpgrades;
  setUpgrades: React.Dispatch<React.SetStateAction<ShipUpgrades>>;
}

export const renderPartVectorSvg = (shapeType: string, color: string) => {
  switch (shapeType) {
    case 'nose':
      return (
        <svg className="w-7 h-7" viewBox="0 0 32 32">
          <polygon points="16,2 28,30 4,30" fill={color} stroke="#1e293b" strokeWidth="2" />
          <line x1="16" y1="8" x2="16" y2="24" stroke="#ffffff" strokeWidth="1.5" opacity="0.6" />
        </svg>
      );
    case 'nose_laser':
      return (
        <svg className="w-7 h-7" viewBox="0 0 32 32">
          <polygon points="16,1 29,30 3,30" fill={color} stroke="#78350f" strokeWidth="2" />
          <polygon points="16,7 22,25 10,25" fill="#fef08a" opacity="0.8" />
          <line x1="16" y1="1" x2="16" y2="28" stroke="#ffffff" strokeWidth="1.5" />
        </svg>
      );
    case 'cockpit':
      return (
        <svg className="w-7 h-7" viewBox="0 0 32 32">
          <rect x="6" y="4" width="20" height="24" rx="6" fill={color} stroke="#1e293b" strokeWidth="2" />
          <path d="M10,10 Q16,6 22,10 L20,18 Q16,14 12,18 Z" fill="#bae6fd" stroke="#0284c7" strokeWidth="1.5" />
        </svg>
      );
    case 'cockpit_plasma':
      return (
        <svg className="w-7 h-7" viewBox="0 0 32 32">
          <rect x="5" y="3" width="22" height="26" rx="7" fill={color} stroke="#3b0764" strokeWidth="2" />
          <circle cx="16" cy="14" r="6" fill="#e9d5ff" stroke="#7e22ce" strokeWidth="1.5" />
          <circle cx="16" cy="14" r="2.5" fill="#ffffff" />
        </svg>
      );
    case 'body':
      return (
        <svg className="w-7 h-7" viewBox="0 0 32 32">
          <rect x="6" y="2" width="20" height="28" rx="3" fill={color} stroke="#1e293b" strokeWidth="2" />
          <line x1="6" y1="16" x2="26" y2="16" stroke="#94a3b8" strokeWidth="1.5" />
          <line x1="12" y1="6" x2="20" y2="6" stroke="#cbd5e1" strokeWidth="1.5" />
        </svg>
      );
    case 'body_titan':
      return (
        <svg className="w-7 h-7" viewBox="0 0 32 32">
          <rect x="5" y="2" width="22" height="28" rx="3" fill={color} stroke="#0f172a" strokeWidth="2" />
          <polygon points="8,8 24,8 21,24 11,24" fill="#334155" stroke="#94a3b8" strokeWidth="1" />
          <line x1="16" y1="4" x2="16" y2="28" stroke="#cbd5e1" strokeWidth="1.5" />
        </svg>
      );
    case 'body_quantum':
      return (
        <svg className="w-7 h-7" viewBox="0 0 32 32">
          <rect x="5" y="2" width="22" height="28" rx="4" fill={color} stroke="#064e3b" strokeWidth="2" />
          <circle cx="16" cy="16" r="6" fill="#6ee7b7" />
          <circle cx="16" cy="16" r="3" fill="#ffffff" />
        </svg>
      );
    case 'wing_left':
      return (
        <svg className="w-7 h-7" viewBox="0 0 32 32">
          <polygon points="30,8 6,18 30,26" fill={color} stroke="#1e293b" strokeWidth="2" />
        </svg>
      );
    case 'wing_right':
      return (
        <svg className="w-7 h-7" viewBox="0 0 32 32">
          <polygon points="2,8 26,18 2,26" fill={color} stroke="#1e293b" strokeWidth="2" />
        </svg>
      );
    case 'wing_jet_left':
      return (
        <svg className="w-7 h-7" viewBox="0 0 32 32">
          <polygon points="30,4 3,20 14,28 30,26" fill={color} stroke="#831843" strokeWidth="2" />
          <line x1="28" y1="14" x2="10" y2="21" stroke="#fbcfe8" strokeWidth="1.5" />
        </svg>
      );
    case 'wing_jet_right':
      return (
        <svg className="w-7 h-7" viewBox="0 0 32 32">
          <polygon points="2,4 29,20 18,28 2,26" fill={color} stroke="#831843" strokeWidth="2" />
          <line x1="4" y1="14" x2="22" y2="21" stroke="#fbcfe8" strokeWidth="1.5" />
        </svg>
      );
    case 'engine':
      return (
        <svg className="w-7 h-7" viewBox="0 0 32 32">
          <polygon points="8,4 24,4 28,26 4,26" fill={color} stroke="#1e293b" strokeWidth="2" />
          <ellipse cx="16" cy="26" rx="10" ry="3" fill="#f97316" />
        </svg>
      );
    case 'engine_plasma':
      return (
        <svg className="w-7 h-7" viewBox="0 0 32 32">
          <polygon points="7,3 25,3 29,25 3,25" fill={color} stroke="#164e63" strokeWidth="2" />
          <ellipse cx="16" cy="26" rx="11" ry="3.5" fill="#38bdf8" />
          <ellipse cx="16" cy="26" rx="6" ry="2" fill="#ffffff" />
        </svg>
      );
    default:
      return <div className="w-6 h-6 rounded" style={{ backgroundColor: color }} />;
  }
};

export const VABGridBuilder: React.FC<VABGridBuilderProps> = ({
  gridState,
  setGridState,
  onLaunch,
  gold,
  setGold,
  trophies,
  ownedPartIds,
  setOwnedPartIds,
  upgrades,
  setUpgrades
}) => {
  const [sidebarMode, setSidebarMode] = useState<'parts' | 'upgrades'>('parts');
  const [selectedPart, setSelectedPart] = useState<GridPartItem>(GRID_PART_CATALOG[0]);
  const [activeCategory, setActiveCategory] = useState<'cockpit' | 'body' | 'wing' | 'engine'>('cockpit');
  const [dragData, setDragData] = useState<{ part: GridPartItem; fromKey?: string } | null>(null);
  const [hoverCell, setHoverCell] = useState<string | null>(null);

  const ROWS = 11;
  const COLS = 9;

  const stats = computeShipStats(gridState, upgrades);

  const handleBuyPart = (part: GridPartItem) => {
    if (ownedPartIds.includes(part.id)) {
      setSelectedPart(part);
      return;
    }
    if (gold < part.price) return;
    setGold(g => g - part.price);
    setOwnedPartIds(prev => [...prev, part.id]);
    setSelectedPart(part);
  };

  const handleBuyUpgrade = (key: keyof ShipUpgrades, baseCost: number) => {
    const currentLv = upgrades[key];
    const cost = getUpgradeCost(currentLv, baseCost);
    if (gold < cost || currentLv >= 8) return;
    setGold(g => g - cost);
    setUpgrades(prev => ({ ...prev, [key]: prev[key] + 1 }));
  };

  const handleCellClick = (r: number, c: number) => {
    const key = `${r}-${c}`;
    const newGrid = { ...gridState };
    if (newGrid[key]) {
      newGrid[key] = null;
    } else if (ownedPartIds.includes(selectedPart.id)) {
      newGrid[key] = selectedPart;
    }
    setGridState(newGrid);
  };

  const handleCellContextMenu = (e: React.MouseEvent, r: number, c: number) => {
    e.preventDefault();
    const key = `${r}-${c}`;
    if (gridState[key]) {
      setGridState(prev => ({ ...prev, [key]: null }));
    }
  };

  const handleDropOnCell = (e: React.DragEvent, r: number, c: number) => {
    e.preventDefault();
    e.stopPropagation();
    setHoverCell(null);
    if (!dragData) return;
    if (!ownedPartIds.includes(dragData.part.id)) {
      setDragData(null);
      return;
    }

    const targetKey = `${r}-${c}`;
    const newGrid = { ...gridState };
    if (dragData.fromKey && dragData.fromKey !== targetKey) {
      newGrid[dragData.fromKey] = null;
    }
    newGrid[targetKey] = dragData.part;
    setGridState(newGrid);
    setDragData(null);
  };

  const handleDropOutsideGrid = (e: React.DragEvent) => {
    e.preventDefault();
    setHoverCell(null);
    if (dragData?.fromKey) {
      const fromKey = dragData.fromKey;
      setGridState(prev => ({ ...prev, [fromKey]: null }));
    }
    setDragData(null);
  };

  const handleClearGrid = () => {
    const empty: Record<string, GridPartItem | null> = {};
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        empty[`${r}-${c}`] = null;
      }
    }
    setGridState(empty);
  };

  const findOwnedOrDefault = (id: string) =>
    GRID_PART_CATALOG.find(p => p.id === id) || GRID_PART_CATALOG[0];

  const handleLoadRocketPreset = () => {
    const newGrid: Record<string, GridPartItem | null> = {};
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        newGrid[`${r}-${c}`] = null;
      }
    }
    newGrid['2-4'] = findOwnedOrDefault(ownedPartIds.includes('nose_laser') ? 'nose_laser' : 'nose_sharp');
    newGrid['3-4'] = findOwnedOrDefault(ownedPartIds.includes('cockpit_plasma') ? 'cockpit_plasma' : 'cockpit_glass');
    newGrid['4-4'] = findOwnedOrDefault(ownedPartIds.includes('body_quantum') ? 'body_quantum' : 'body_fuel');
    newGrid['5-4'] = findOwnedOrDefault(ownedPartIds.includes('body_titan') ? 'body_titan' : 'body_standard');
    newGrid['6-4'] = findOwnedOrDefault(ownedPartIds.includes('engine_plasma') ? 'engine_plasma' : 'engine_twin');
    newGrid['5-3'] = findOwnedOrDefault(ownedPartIds.includes('wing_jet_left') ? 'wing_jet_left' : 'wing_left');
    newGrid['5-5'] = findOwnedOrDefault(ownedPartIds.includes('wing_jet_right') ? 'wing_jet_right' : 'wing_right');
    setGridState(newGrid);
  };

  const handleLoadJetPreset = () => {
    const newGrid: Record<string, GridPartItem | null> = {};
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        newGrid[`${r}-${c}`] = null;
      }
    }
    newGrid['4-4'] = findOwnedOrDefault(ownedPartIds.includes('nose_laser') ? 'nose_laser' : 'nose_sharp');
    newGrid['5-4'] = findOwnedOrDefault(ownedPartIds.includes('cockpit_plasma') ? 'cockpit_plasma' : 'cockpit_glass');
    newGrid['5-3'] = findOwnedOrDefault(ownedPartIds.includes('wing_jet_left') ? 'wing_jet_left' : 'wing_left');
    newGrid['5-5'] = findOwnedOrDefault(ownedPartIds.includes('wing_jet_right') ? 'wing_jet_right' : 'wing_right');
    newGrid['6-4'] = findOwnedOrDefault(ownedPartIds.includes('engine_plasma') ? 'engine_plasma' : 'engine_single');
    setGridState(newGrid);
  };

  const upgradeItems: {
    key: keyof ShipUpgrades;
    title: string;
    desc: string;
    baseCost: number;
    icon: React.ReactNode;
    bonusLabel: (lv: number) => string;
  }[] = [
    {
      key: 'armorLevel',
      title: 'Giáp Thân Tàu',
      desc: 'Tăng số lần chịu sát thương từ thiên thạch & đạn Boss.',
      baseCost: 1200,
      icon: <Shield className="w-4 h-4 text-cyan-400" />,
      bonusLabel: (lv) => `+${lv - 1} Máu tối đa`
    },
    {
      key: 'engineLevel',
      title: 'Động Cơ Phản Lực',
      desc: 'Tăng tốc độ né tránh thiên thạch và tia laser Boss.',
      baseCost: 1000,
      icon: <Zap className="w-4 h-4 text-amber-400" />,
      bonusLabel: (lv) => `+${(lv - 1) * 140} Tốc độ`
    },
    {
      key: 'bombLevel',
      title: 'Hỏa Lực Bom',
      desc: 'Tăng sát thương mỗi quả bom ném trúng Boss UFO.',
      baseCost: 1500,
      icon: <Bomb className="w-4 h-4 text-red-400" />,
      bonusLabel: (lv) => `+${(lv - 1) * 90} Sát thương`
    },
    {
      key: 'goldLevel',
      title: 'Bộ Thu Vàng',
      desc: 'Tăng lượng vàng nhận được khi nhặt xu và mở rương.',
      baseCost: 1400,
      icon: <Coins className="w-4 h-4 text-yellow-400" />,
      bonusLabel: (lv) => `+${(lv - 1) * 25}% Vàng`
    }
  ];

  return (
    <div
      className="w-full h-full flex flex-col bg-slate-950 font-sans text-white select-none"
      onDragOver={(e) => e.preventDefault()}
      onDrop={handleDropOutsideGrid}
    >
      {/* Top Header */}
      <header className="flex items-center justify-between gap-6 px-6 py-3.5 border-b border-slate-800 bg-slate-900/95 shrink-0">
        <div className="flex items-center gap-3 shrink-0">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-cyan-600 to-blue-500 flex items-center justify-center shadow-lg shadow-cyan-500/20">
            <Rocket className="w-5 h-5 text-white" />
          </div>
          <span className="text-lg font-bold tracking-tight text-white whitespace-nowrap">
            CosmoCraft 3D
          </span>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            onClick={handleLoadRocketPreset}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-slate-700 rounded-xl text-xs font-semibold transition-colors flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Rocket className="w-3.5 h-3.5" />
            Mẫu Tên Lửa Vũ Trụ
          </button>
          <button
            onClick={handleLoadJetPreset}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-slate-700 rounded-xl text-xs font-semibold transition-colors flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plane className="w-3.5 h-3.5" />
            Mẫu Phi Thuyền / Máy Bay
          </button>
        </div>

        <div className="flex items-center gap-5 shrink-0">
          <div className="flex items-center gap-3 font-mono tabular-nums text-xs text-slate-300 whitespace-nowrap">
            <span className="text-amber-400 flex items-center gap-1.5 font-semibold">
              <Coins className="w-4 h-4" />
              {gold.toLocaleString()}
            </span>
            <span className="text-slate-600" aria-hidden="true">·</span>
            <span className="text-amber-300 flex items-center gap-1.5 font-semibold">
              <Trophy className="w-4 h-4" />
              {trophies}
            </span>
          </div>
          <button
            onClick={onLaunch}
            disabled={stats.partCount === 0}
            className="px-5 py-2.5 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold text-xs rounded-xl shadow-lg shadow-cyan-600/25 flex items-center gap-2 transition-all whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Play className="w-4 h-4 fill-current" />
            Phóng / Xuất Kích
          </button>
        </div>
      </header>

      {/* Main Grid & Catalog Workspace */}
      <div className="flex-1 flex min-h-0 overflow-hidden">
        {/* Left: Parts Shop & Upgrades */}
        <aside className="w-84 bg-slate-900/90 border-r border-slate-800 p-4 flex flex-col gap-3.5 shrink-0">
          {/* Primary Sidebar Mode Toggle */}
          <div className="grid grid-cols-2 gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs font-semibold">
            <button
              onClick={() => setSidebarMode('parts')}
              className={`py-2 rounded-lg transition-colors flex items-center justify-center gap-1.5 cursor-pointer ${
                sidebarMode === 'parts'
                  ? 'bg-cyan-600 text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Wrench className="w-3.5 h-3.5" />
              Linh Kiện
            </button>
            <button
              onClick={() => setSidebarMode('upgrades')}
              className={`py-2 rounded-lg transition-colors flex items-center justify-center gap-1.5 cursor-pointer ${
                sidebarMode === 'upgrades'
                  ? 'bg-amber-600 text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <ArrowUpCircle className="w-3.5 h-3.5" />
              Nâng Cấp
            </button>
          </div>

          {sidebarMode === 'parts' ? (
            <>
              <div className="flex items-center justify-between">
                <h2 className="text-xs font-bold text-slate-200">Kho & Cửa Hàng Linh Kiện</h2>
                <button
                  onClick={handleClearGrid}
                  className="text-xs text-red-400 hover:text-red-300 flex items-center gap-1 cursor-pointer whitespace-nowrap"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Xóa Lưới
                </button>
              </div>

              <div className="grid grid-cols-4 gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800 text-[11px] font-semibold">
                {(['cockpit', 'body', 'wing', 'engine'] as const).map(cat => (
                  <button
                    key={cat}
                    onClick={() => setActiveCategory(cat)}
                    className={`py-1.5 rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                      activeCategory === cat
                        ? 'bg-cyan-600 text-white'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {cat === 'cockpit' ? 'Đầu' : cat === 'body' ? 'Thân' : cat === 'wing' ? 'Cánh' : 'Động Cơ'}
                  </button>
                ))}
              </div>

              <div className="flex-1 overflow-y-auto space-y-2.5 pr-1">
                {GRID_PART_CATALOG.filter(p => p.category === activeCategory).map(part => {
                  const isOwned = ownedPartIds.includes(part.id);
                  const isSelected = isOwned && selectedPart.id === part.id;
                  const canAfford = gold >= part.price;

                  return (
                    <div
                      key={part.id}
                      draggable={isOwned}
                      onDragStart={() => {
                        if (!isOwned) return;
                        setSelectedPart(part);
                        setDragData({ part });
                      }}
                      onDragEnd={() => {
                        setDragData(null);
                        setHoverCell(null);
                      }}
                      onClick={() => {
                        if (isOwned) setSelectedPart(part);
                      }}
                      className={`p-3 rounded-2xl border transition-all flex flex-col gap-2 ${
                        isSelected
                          ? 'bg-cyan-600/20 border-cyan-400 shadow-lg shadow-cyan-500/10 ring-1 ring-cyan-400 cursor-grab'
                          : isOwned
                          ? 'bg-slate-950/70 border-slate-800 hover:border-slate-700 cursor-grab'
                          : 'bg-slate-950/40 border-slate-800/80'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-slate-900 border border-slate-700 flex items-center justify-center shrink-0 relative">
                          {renderPartVectorSvg(part.shapeType, part.color)}
                          {!isOwned && (
                            <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-slate-800 border border-slate-600 flex items-center justify-center">
                              <Lock className="w-2.5 h-2.5 text-amber-400" />
                            </span>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="text-xs font-bold text-white truncate">{part.name}</div>
                          <div className="text-[11px] text-slate-400 truncate">{part.description}</div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between text-[11px] font-mono tabular-nums pt-1 border-t border-slate-800/80">
                        <div className="flex items-center gap-2 text-slate-300">
                          {part.hpBonus > 0 && <span className="text-emerald-400">+{part.hpBonus} Giáp</span>}
                          {part.speedBonus > 0 && <span className="text-cyan-400">+{part.speedBonus} Tốc</span>}
                          {part.bombDamageBonus > 0 && <span className="text-orange-400">+{part.bombDamageBonus} Bom</span>}
                          {part.hpBonus === 0 && part.speedBonus === 0 && part.bombDamageBonus === 0 && (
                            <span className="text-slate-400">Cơ bản</span>
                          )}
                        </div>

                        {!isOwned ? (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleBuyPart(part);
                            }}
                            disabled={!canAfford}
                            className="px-2.5 py-1 rounded-lg bg-amber-600 hover:bg-amber-500 disabled:bg-slate-800 disabled:text-slate-500 text-white font-bold text-[11px] flex items-center gap-1 transition-colors cursor-pointer"
                          >
                            <Coins className="w-3 h-3" />
                            {part.price.toLocaleString()}
                          </button>
                        ) : (
                          <span className="text-cyan-400 font-semibold">Đã sở hữu</span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          ) : (
            <div className="flex-1 overflow-y-auto space-y-2.5 pr-1">
              <div className="text-xs font-bold text-slate-200 mb-1">Nâng Cấp Sức Mạnh Tên Lửa</div>
              {upgradeItems.map(item => {
                const lv = upgrades[item.key];
                const isMax = lv >= 8;
                const cost = getUpgradeCost(lv, item.baseCost);
                const canAfford = gold >= cost;

                return (
                  <div
                    key={item.key}
                    className="p-3.5 rounded-2xl bg-slate-950/70 border border-slate-800 flex flex-col gap-2.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-xl bg-slate-900 border border-slate-700 flex items-center justify-center shrink-0">
                          {item.icon}
                        </div>
                        <div>
                          <div className="text-xs font-bold text-white">{item.title}</div>
                          <div className="text-[11px] font-mono text-cyan-400">
                            Cấp {lv}/8 · {item.bonusLabel(lv)}
                          </div>
                        </div>
                      </div>
                    </div>

                    <p className="text-[11px] text-slate-400 leading-relaxed">{item.desc}</p>

                    <button
                      onClick={() => handleBuyUpgrade(item.key, item.baseCost)}
                      disabled={isMax || !canAfford}
                      className="w-full py-2 rounded-xl bg-amber-600 hover:bg-amber-500 disabled:bg-slate-800 disabled:text-slate-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                    >
                      {isMax ? (
                        'Đạt Cấp Tối Đa'
                      ) : (
                        <>
                          <Coins className="w-3.5 h-3.5" />
                          Nâng Cấp ({cost.toLocaleString()} Vàng)
                        </>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {/* Ship Combat & Flight Summary */}
          <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 text-[11px] space-y-1.5">
            <div className="flex items-center justify-between text-slate-300 font-mono tabular-nums">
              <span className="flex items-center gap-1 text-emerald-400">
                <Shield className="w-3.5 h-3.5" /> Máu: {stats.maxHp}
              </span>
              <span className="flex items-center gap-1 text-cyan-400">
                <Zap className="w-3.5 h-3.5" /> Tốc: {stats.maneuverSpeed}
              </span>
              <span className="flex items-center gap-1 text-orange-400">
                <Bomb className="w-3.5 h-3.5" /> Bom: {stats.bombDamage}
              </span>
            </div>
            <div className="text-slate-400 pt-1 border-t border-slate-800/80">
              Đang chọn: <strong className="text-cyan-400">{selectedPart.name}</strong>
            </div>
          </div>
        </aside>

        {/* Center: 9x11 Interactive Grid Canvas */}
        <main className="flex-1 flex items-center justify-center bg-slate-950 relative overflow-hidden p-4">
          <div className="absolute inset-0 bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:24px_24px] opacity-40 pointer-events-none" />

          <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-4 xl:p-5 shadow-2xl flex flex-col items-center gap-3 relative z-10 max-h-full">
            <div className="flex items-center justify-between w-full px-1">
              <span className="text-xs font-semibold text-cyan-400 tracking-wide">
                Bảng Lưới Lắp Ráp 9×11
              </span>
              <span className="text-[11px] font-mono tabular-nums text-slate-400">
                {stats.partCount > 0 ? `${stats.partCount} linh kiện đã lắp` : 'Chưa có linh kiện'}
              </span>
            </div>

            <div className="grid grid-cols-9 gap-1 xl:gap-1.5 bg-slate-950 p-2.5 xl:p-3 rounded-2xl border border-slate-800 shadow-inner">
              {Array.from({ length: ROWS }).map((_, r) =>
                Array.from({ length: COLS }).map((_, c) => {
                  const key = `${r}-${c}`;
                  const part = gridState[key];
                  const isCenterCol = c === 4;
                  const isHovered = hoverCell === key;
                  return (
                    <div
                      key={key}
                      draggable={!!part}
                      onDragStart={() => {
                        if (part) setDragData({ part, fromKey: key });
                      }}
                      onDragEnd={() => {
                        setDragData(null);
                        setHoverCell(null);
                      }}
                      onDragOver={(e) => {
                        e.preventDefault();
                        if (hoverCell !== key) setHoverCell(key);
                      }}
                      onDragLeave={() => {
                        if (hoverCell === key) setHoverCell(null);
                      }}
                      onDrop={(e) => handleDropOnCell(e, r, c)}
                      onClick={() => handleCellClick(r, c)}
                      onContextMenu={(e) => handleCellContextMenu(e, r, c)}
                      className={`w-9 h-9 sm:w-10 sm:h-10 xl:w-11 xl:h-11 rounded-lg xl:rounded-xl border transition-colors cursor-pointer flex items-center justify-center relative group ${
                        isHovered
                          ? 'bg-cyan-500/20 border-cyan-400'
                          : part
                          ? 'bg-slate-800 border-cyan-400 shadow-md shadow-cyan-500/10'
                          : isCenterCol
                          ? 'bg-slate-900/80 border-slate-800 hover:border-slate-600'
                          : 'bg-slate-950/80 border-slate-800/80 hover:border-slate-700'
                      }`}
                      style={!isHovered && part ? { borderColor: part.color } : undefined}
                    >
                      {part ? (
                        renderPartVectorSvg(part.shapeType, part.color)
                      ) : (
                        <span
                          className={`w-1.5 h-1.5 rounded-full transition-colors ${
                            isCenterCol
                              ? 'bg-cyan-900 group-hover:bg-cyan-500'
                              : 'bg-slate-800 group-hover:bg-slate-600'
                          }`}
                        />
                      )}
                    </div>
                  );
                })
              )}
            </div>

            <div className="text-[11px] text-slate-400 text-center">
              Kéo thả hoặc bấm vào ô để lắp ghép. Đánh bại Boss UFO cuối màn để mở rương nhận vàng hoặc linh kiện hiếm!
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};
