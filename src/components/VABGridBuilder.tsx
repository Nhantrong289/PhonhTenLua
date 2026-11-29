import React, { useMemo, useState } from 'react';
import { User } from 'firebase/auth';
import {
  Rocket,
  Plane,
  Play,
  Trash2,
  Coins,
  Trophy,
  Lock,
  Zap,
  Bomb,
  ArrowUpCircle,
  Wrench,
  UserCircle2,
  Cloud,
  CheckCircle2,
  AlertTriangle,
  Orbit,
  Flag,
  Undo2,
  RotateCcw,
  Gauge,
  Fuel,
  Scale,
  Compass
} from 'lucide-react';
import {
  GridPartCategory,
  GridPartItem,
  PlanetInfo,
  GameMission,
  MissionProgressSnapshot,
  ShipUpgrades
} from '../types';
import { GRID_PART_CATALOG, getUpgradeCost, computeShipStats } from '../partCatalog';
import { SolarSystemMap } from './SolarSystemMap';
import { MissionsPanel } from './MissionsPanel';
import { GAME_MISSIONS, isMissionConditionMet, getPlanetById } from '../solarAndMissions';
import { LocalProfileData } from '../localAccounts';

export type { GridPartItem };

interface VABGridBuilderProps {
  gridState: Record<string, GridPartItem | null>;
  setGridState: React.Dispatch<React.SetStateAction<Record<string, GridPartItem | null>>>;
  onLaunch: (overridePlanetId?: string) => void;
  gold: number;
  setGold: React.Dispatch<React.SetStateAction<number>>;
  trophies: number;
  ownedPartIds: string[];
  setOwnedPartIds: React.Dispatch<React.SetStateAction<string[]>>;
  upgrades: ShipUpgrades;
  setUpgrades: React.Dispatch<React.SetStateAction<ShipUpgrades>>;
  user: User | null;
  localAccount?: LocalProfileData | null;
  pilotName: string;
  onOpenAccount: () => void;
  exploredPlanetIds: string[];
  onExplorePlanet: (planet: PlanetInfo) => void;
  claimedMissionIds: string[];
  onClaimMission: (mission: GameMission) => void;
  missionSnapshot: MissionProgressSnapshot;
  unlockedPlanetIds: string[];
  completedPlanetIds: string[];
  selectedPlanetId: string;
  onSelectPlanetStage: (planetId: string) => void;
}

export const renderPartVectorSvg = (shapeType: string, color: string) => {
  switch (shapeType) {
    case 'nose':
      return (
        <svg className="w-8 h-8" viewBox="0 0 32 32">
          <polygon points="16,2 27,29 5,29" fill={color} stroke="#1e293b" strokeWidth="1.5" />
          <polygon points="16,2 16,29 9,29" fill="#ffffff" opacity="0.25" />
          <rect x="4" y="27" width="24" height="3" rx="1" fill="#94a3b8" />
        </svg>
      );
    case 'nose_laser':
      return (
        <svg className="w-8 h-8" viewBox="0 0 32 32">
          <polygon points="16,1 28,29 4,29" fill={color} stroke="#78350f" strokeWidth="1.5" />
          <polygon points="16,6 21,25 11,25" fill="#fef08a" opacity="0.85" />
          <circle cx="16" cy="4" r="1.8" fill="#ffffff" />
          <rect x="4" y="27" width="24" height="3" rx="1" fill="#fbbf24" />
        </svg>
      );
    case 'nose_stealth':
      return (
        <svg className="w-8 h-8" viewBox="0 0 32 32">
          <polygon points="16,1 28,29 16,25 4,29" fill={color} stroke="#0f172a" strokeWidth="1.5" />
          <polygon points="16,1 16,25 7,28" fill="#64748b" opacity="0.45" />
          <line x1="16" y1="3" x2="16" y2="24" stroke="#38bdf8" strokeWidth="1.2" />
        </svg>
      );
    case 'nose_solar':
      return (
        <svg className="w-8 h-8" viewBox="0 0 32 32">
          <polygon points="16,2 27,29 5,29" fill={color} stroke="#713f12" strokeWidth="1.5" />
          <circle cx="16" cy="18" r="4.5" fill="#fef9c3" stroke="#ca8a04" strokeWidth="1.2" />
          <rect x="5" y="27" width="22" height="3" fill="#eab308" />
        </svg>
      );
    case 'nose_antimatter':
      return (
        <svg className="w-8 h-8" viewBox="0 0 32 32">
          <polygon points="16,1 29,29 3,29" fill={color} stroke="#881337" strokeWidth="1.5" />
          <polygon points="16,7 22,26 10,26" fill="#fda4af" opacity="0.7" />
          <circle cx="16" cy="17" r="3.5" fill="#ffffff" />
        </svg>
      );
    case 'cockpit':
      return (
        <svg className="w-8 h-8" viewBox="0 0 32 32">
          <rect x="5" y="2" width="22" height="28" rx="4" fill={color} stroke="#0f172a" strokeWidth="1.5" />
          <rect x="5" y="2" width="6" height="28" fill="#ffffff" opacity="0.22" />
          <path d="M9,9 Q16,4 23,9 L21,21 Q16,18 11,21 Z" fill="#0c4a6e" stroke="#e0f2fe" strokeWidth="1.4" />
          <path d="M11,10 L15,8 L13,17 L11,17 Z" fill="#e0f2fe" opacity="0.6" />
        </svg>
      );
    case 'cockpit_plasma':
      return (
        <svg className="w-8 h-8" viewBox="0 0 32 32">
          <rect x="4" y="2" width="24" height="28" rx="5" fill={color} stroke="#3b0764" strokeWidth="1.5" />
          <rect x="4" y="2" width="7" height="28" rx="2" fill="#ffffff" opacity="0.2" />
          <circle cx="16" cy="14" r="6.5" fill="#1e1b4b" stroke="#e9d5ff" strokeWidth="1.5" />
          <circle cx="16" cy="14" r="3.5" fill="#c084fc" />
        </svg>
      );
    case 'cockpit_commander':
      return (
        <svg className="w-8 h-8" viewBox="0 0 32 32">
          <rect x="4" y="2" width="24" height="28" rx="3" fill={color} stroke="#1e3a8a" strokeWidth="1.5" />
          <polygon points="8,8 24,8 22,19 10,19" fill="#0f172a" stroke="#93c5fd" strokeWidth="1.4" />
          <line x1="16" y1="8" x2="16" y2="19" stroke="#93c5fd" strokeWidth="1" />
          <rect x="6" y="23" width="20" height="3" fill="#fbbf24" />
        </svg>
      );
    case 'cockpit_cyber':
      return (
        <svg className="w-8 h-8" viewBox="0 0 32 32">
          <rect x="4" y="2" width="24" height="28" rx="4" fill={color} stroke="#164e63" strokeWidth="1.5" />
          <rect x="8" y="9" width="16" height="10" rx="2" fill="#0f172a" stroke="#67e8f9" strokeWidth="1.5" />
          <line x1="10" y1="14" x2="22" y2="14" stroke="#22d3ee" strokeWidth="2" />
        </svg>
      );
    case 'fuel_compact':
      return (
        <svg className="w-8 h-8" viewBox="0 0 32 32">
          <rect x="7" y="2" width="18" height="28" rx="6" fill={color} stroke="#0c4a6e" strokeWidth="1.5" />
          <rect x="7" y="10" width="18" height="12" fill="#0369a1" opacity="0.6" />
          <line x1="11" y1="6" x2="11" y2="26" stroke="#e0f2fe" strokeWidth="1.5" opacity="0.7" />
          <circle cx="16" cy="16" r="3.5" fill="#bae6fd" />
        </svg>
      );
    case 'body':
    case 'body_alloy':
      return (
        <svg className="w-8 h-8" viewBox="0 0 32 32">
          <rect x="5" y="2" width="22" height="28" rx="2" fill={color} stroke="#334155" strokeWidth="1.5" />
          <rect x="5" y="2" width="6" height="28" fill="#ffffff" opacity="0.3" />
          <rect x="5" y="13" width="22" height="4" fill={shapeType === 'body_alloy' ? '#0284c7' : '#f97316'} opacity="0.85" />
        </svg>
      );
    case 'body_titan':
    case 'body_obsidian':
      return (
        <svg className="w-8 h-8" viewBox="0 0 32 32">
          <rect x="4" y="2" width="24" height="28" rx="2" fill={color} stroke="#0f172a" strokeWidth="1.5" />
          <rect x="4" y="2" width="6" height="28" fill="#94a3b8" opacity="0.25" />
          <polygon points="8,7 24,7 21,25 11,25" fill="#0f172a" stroke={shapeType === 'body_obsidian' ? '#f43f5e' : '#cbd5e1'} strokeWidth="1.2" />
          <line x1="16" y1="3" x2="16" y2="29" stroke={shapeType === 'body_obsidian' ? '#fb7185' : '#38bdf8'} strokeWidth="1.2" />
        </svg>
      );
    case 'body_quantum':
    case 'body_cryo':
    case 'body_reactor':
    case 'body_starforge': {
      const innerColor =
        shapeType === 'body_cryo'
          ? '#bae6fd'
          : shapeType === 'body_reactor'
          ? '#fed7aa'
          : shapeType === 'body_starforge'
          ? '#fef08a'
          : '#6ee7b7';
      return (
        <svg className="w-8 h-8" viewBox="0 0 32 32">
          <rect x="4" y="2" width="24" height="28" rx="3" fill={color} stroke="#0f172a" strokeWidth="1.5" />
          <rect x="4" y="2" width="6" height="28" fill="#ffffff" opacity="0.22" />
          <circle cx="16" cy="16" r="7" fill="#0f172a" stroke={innerColor} strokeWidth="1.5" />
          <circle cx="16" cy="16" r="3.5" fill={innerColor} />
        </svg>
      );
    }
    case 'wing_left':
    case 'wing_stealth_left':
    case 'wing_solar_left':
    case 'wing_jet_left': {
      const trim =
        shapeType === 'wing_jet_left'
          ? '#fbcfe8'
          : shapeType === 'wing_stealth_left'
          ? '#38bdf8'
          : '#7dd3fc';
      return (
        <svg className="w-8 h-8" viewBox="0 0 32 32">
          <polygon points="30,4 3,20 11,27 30,27" fill={color} stroke="#0f172a" strokeWidth="1.5" />
          <line x1="29" y1="7" x2="5" y2="20" stroke={trim} strokeWidth="1.5" />
          <circle cx="5" cy="21" r="2" fill={shapeType === 'wing_jet_left' ? '#38bdf8' : '#ef4444'} />
        </svg>
      );
    }
    case 'wing_right':
    case 'wing_stealth_right':
    case 'wing_solar_right':
    case 'wing_jet_right': {
      const trim =
        shapeType === 'wing_jet_right'
          ? '#fbcfe8'
          : shapeType === 'wing_stealth_right'
          ? '#38bdf8'
          : '#7dd3fc';
      return (
        <svg className="w-8 h-8" viewBox="0 0 32 32">
          <polygon points="2,4 29,20 21,27 2,27" fill={color} stroke="#0f172a" strokeWidth="1.5" />
          <line x1="3" y1="7" x2="27" y2="20" stroke={trim} strokeWidth="1.5" />
          <circle cx="27" cy="21" r="2" fill={shapeType === 'wing_jet_right' ? '#38bdf8' : '#22c55e'} />
        </svg>
      );
    }
    case 'wing_canard':
      return (
        <svg className="w-8 h-8" viewBox="0 0 32 32">
          <polygon points="16,4 30,22 16,18 2,22" fill={color} stroke="#881337" strokeWidth="1.5" />
          <rect x="12" y="4" width="8" height="24" rx="2" fill="#e2e8f0" stroke="#334155" strokeWidth="1.2" />
        </svg>
      );
    case 'engine':
    case 'engine_afterburner':
    case 'engine_nuclear':
      return (
        <svg className="w-8 h-8" viewBox="0 0 32 32">
          <rect x="8" y="2" width="16" height="5" rx="1" fill="#475569" />
          <polygon points="9,7 23,7 28,24 4,24" fill={color} stroke="#0f172a" strokeWidth="1.5" />
          <line x1="7" y1="15" x2="25" y2="15" stroke="#94a3b8" strokeWidth="1.5" />
          <ellipse cx="16" cy="25" rx="9" ry="3.5" fill="#f97316" />
          <ellipse cx="16" cy="25" rx="5" ry="2" fill="#fef08a" />
        </svg>
      );
    case 'engine_plasma':
    case 'engine_cryo':
    case 'engine_warp':
    case 'engine_singularity': {
      const exhaust =
        shapeType === 'engine_warp'
          ? '#e879f9'
          : shapeType === 'engine_singularity'
          ? '#a855f7'
          : '#38bdf8';
      return (
        <svg className="w-8 h-8" viewBox="0 0 32 32">
          <rect x="7" y="2" width="18" height="5" rx="1" fill="#1e293b" />
          <polygon points="8,7 24,7 29,24 3,24" fill={color} stroke="#0f172a" strokeWidth="1.5" />
          <ellipse cx="16" cy="25" rx="10" ry="3.5" fill={exhaust} />
          <ellipse cx="16" cy="25" rx="5.5" ry="2" fill="#ffffff" />
        </svg>
      );
    }
    default:
      return <div className="w-6 h-6 rounded" style={{ backgroundColor: color }} />;
  }
};

const CATEGORY_TABS: { key: GridPartCategory; label: string }[] = [
  { key: 'cockpit', label: 'Đầu' },
  { key: 'body', label: 'Thân' },
  { key: 'fuel', label: 'Nhiên Liệu' },
  { key: 'engine', label: 'Động Cơ' },
  { key: 'wing', label: 'Cánh' }
];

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
  setUpgrades,
  user,
  localAccount = null,
  pilotName,
  onOpenAccount,
  exploredPlanetIds,
  onExplorePlanet,
  claimedMissionIds,
  onClaimMission,
  missionSnapshot,
  unlockedPlanetIds,
  completedPlanetIds,
  selectedPlanetId,
  onSelectPlanetStage
}) => {
  const [workspaceView, setWorkspaceView] = useState<'vab' | 'map' | 'missions'>('vab');
  const [sidebarMode, setSidebarMode] = useState<'parts' | 'upgrades'>('parts');
  const [selectedPart, setSelectedPart] = useState<GridPartItem>(GRID_PART_CATALOG[0]);
  const [activeCategory, setActiveCategory] = useState<GridPartCategory>('cockpit');
  const [dragData, setDragData] = useState<{ part: GridPartItem; fromKey?: string } | null>(null);
  const [hoverCell, setHoverCell] = useState<string | null>(null);
  const [placedOrder, setPlacedOrder] = useState<string[]>([]);
  const [launchWarning, setLaunchWarning] = useState<string | null>(null);

  const ROWS = 11;
  const COLS = 9;

  const stats = computeShipStats(gridState, upgrades);

  const claimableMissionsCount = useMemo(
    () =>
      GAME_MISSIONS.filter(
        m => !claimedMissionIds.includes(m.id) && isMissionConditionMet(m, missionSnapshot)
      ).length,
    [claimedMissionIds, missionSnapshot]
  );

  // Bounding box of placed parts for crisp 2D Assembled Rocket Preview
  const assembledPreviewCells = useMemo(() => {
    const entries: { r: number; c: number; part: GridPartItem }[] = [];
    Object.entries(gridState).forEach(([key, part]) => {
      if (!part) return;
      const [rStr, cStr] = key.split('-');
      entries.push({ r: parseInt(rStr, 10), c: parseInt(cStr, 10), part });
    });
    return entries;
  }, [gridState]);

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
    setLaunchWarning(null);
    if (newGrid[key]) {
      newGrid[key] = null;
      setPlacedOrder(prev => prev.filter(k => k !== key));
    } else if (ownedPartIds.includes(selectedPart.id)) {
      newGrid[key] = selectedPart;
      setPlacedOrder(prev => [...prev.filter(k => k !== key), key]);
    }
    setGridState(newGrid);
  };

  const handleCellContextMenu = (e: React.MouseEvent, r: number, c: number) => {
    e.preventDefault();
    const key = `${r}-${c}`;
    if (gridState[key]) {
      setLaunchWarning(null);
      setGridState(prev => ({ ...prev, [key]: null }));
      setPlacedOrder(prev => prev.filter(k => k !== key));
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
    setLaunchWarning(null);
    setGridState(newGrid);
    setPlacedOrder(prev => [
      ...prev.filter(k => k !== dragData.fromKey && k !== targetKey),
      targetKey
    ]);
    setDragData(null);
  };

  const handleDropOutsideGrid = (e: React.DragEvent) => {
    e.preventDefault();
    setHoverCell(null);
    if (dragData?.fromKey) {
      const fromKey = dragData.fromKey;
      setGridState(prev => ({ ...prev, [fromKey]: null }));
      setPlacedOrder(prev => prev.filter(k => k !== fromKey));
    }
    setDragData(null);
  };

  const handleUndoRemoveLast = () => {
    setLaunchWarning(null);
    const ordered = [...placedOrder];
    while (ordered.length > 0) {
      const lastKey = ordered.pop()!;
      if (gridState[lastKey]) {
        setGridState(prev => ({ ...prev, [lastKey]: null }));
        setPlacedOrder(ordered);
        return;
      }
    }
    // Fallback: remove last occupied cell if order history was hydrated
    const keys = Object.keys(gridState).filter(k => Boolean(gridState[k]));
    if (keys.length > 0) {
      const last = keys[keys.length - 1];
      setGridState(prev => ({ ...prev, [last]: null }));
    }
  };

  const handleClearGrid = () => {
    setLaunchWarning(null);
    const empty: Record<string, GridPartItem | null> = {};
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        empty[`${r}-${c}`] = null;
      }
    }
    setGridState(empty);
    setPlacedOrder([]);
  };

  const findOwnedOrDefault = (id: string) =>
    GRID_PART_CATALOG.find(p => p.id === id) || GRID_PART_CATALOG[0];

  const handleLoadRocketPreset = () => {
    setLaunchWarning(null);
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
    setPlacedOrder(['2-4', '3-4', '4-4', '5-4', '6-4', '5-3', '5-5']);
  };

  const handleLoadJetPreset = () => {
    setLaunchWarning(null);
    const newGrid: Record<string, GridPartItem | null> = {};
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        newGrid[`${r}-${c}`] = null;
      }
    }
    newGrid['3-4'] = findOwnedOrDefault(ownedPartIds.includes('nose_laser') ? 'nose_laser' : 'nose_sharp');
    newGrid['4-4'] = findOwnedOrDefault(ownedPartIds.includes('cockpit_plasma') ? 'cockpit_plasma' : 'cockpit_glass');
    newGrid['5-4'] = findOwnedOrDefault('body_standard');
    newGrid['6-4'] = findOwnedOrDefault('fuel_compact');
    newGrid['6-3'] = findOwnedOrDefault(ownedPartIds.includes('wing_jet_left') ? 'wing_jet_left' : 'wing_left');
    newGrid['6-5'] = findOwnedOrDefault(ownedPartIds.includes('wing_jet_right') ? 'wing_jet_right' : 'wing_right');
    newGrid['7-4'] = findOwnedOrDefault(ownedPartIds.includes('engine_plasma') ? 'engine_plasma' : 'engine_single');
    setGridState(newGrid);
    setPlacedOrder(['3-4', '4-4', '5-4', '6-4', '6-3', '6-5', '7-4']);
  };

  const activePlanet = getPlanetById(selectedPlanetId);

  const handleTryLaunch = (overridePlanetId?: string) => {
    const targetId = overridePlanetId || selectedPlanetId;
    if (!unlockedPlanetIds.includes(targetId)) return;
    if (overridePlanetId) {
      onSelectPlanetStage(overridePlanetId);
    }
    if (!stats.readiness.isReadyToLaunch) {
      setLaunchWarning(
        `Chưa đủ điều kiện phóng! Cần bổ sung: ${stats.readiness.missingRequired.join(', ')}.`
      );
      setWorkspaceView('vab');
      return;
    }
    setLaunchWarning(null);
    onLaunch(targetId);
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
      key: 'engineLevel',
      title: 'Động Cơ Phản Lực',
      desc: 'Tăng lực đẩy kN và tốc độ né tránh trên quỹ đạo.',
      baseCost: 1000,
      icon: <Zap className="w-4 h-4 text-amber-400" />,
      bonusLabel: (lv) => `+${(lv - 1) * 14}% Lực đẩy`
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

  const categoryLabel =
    selectedPart.category === 'cockpit'
      ? 'Đầu tên lửa'
      : selectedPart.category === 'body'
      ? 'Thân tên lửa'
      : selectedPart.category === 'fuel'
      ? 'Bình nhiên liệu'
      : selectedPart.category === 'wing'
      ? 'Cánh ổn định'
      : 'Động cơ';

  return (
    <div
      className="w-full h-full flex flex-col bg-slate-950 font-sans text-white select-none overflow-hidden"
      onDragOver={(e) => e.preventDefault()}
      onDrop={handleDropOutsideGrid}
    >
      {/* Compact Single-Row Navigation Header */}
      <header className="flex flex-wrap items-center justify-between gap-2 px-4 py-2 border-b border-indigo-900/60 bg-slate-950/95 shrink-0">
        <div className="flex items-center gap-2.5 shrink-0">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-blue-600 via-indigo-600 to-cyan-500 flex items-center justify-center shadow-md shadow-blue-500/20">
            <Rocket className="w-4 h-4 text-white" />
          </div>
          <span className="text-base font-extrabold tracking-tight text-white whitespace-nowrap">
            CosmoCraft 2D
          </span>
        </div>

        {/* Workspace Navigation Tabs */}
        <nav className="flex items-center gap-1 bg-slate-900 p-1 rounded-xl border border-slate-800 text-xs font-semibold">
          <button
            type="button"
            onClick={() => setWorkspaceView('vab')}
            className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-all active:scale-95 cursor-pointer whitespace-nowrap shrink-0 ${
              workspaceView === 'vab'
                ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <Wrench className="w-3.5 h-3.5" />
            <span>Xưởng Lắp Ráp</span>
          </button>

          <button
            type="button"
            onClick={() => setWorkspaceView('map')}
            className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-all active:scale-95 cursor-pointer whitespace-nowrap shrink-0 ${
              workspaceView === 'map'
                ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <Orbit className="w-3.5 h-3.5" />
            <span>Bản Đồ Vũ Trụ</span>
          </button>

          <button
            type="button"
            onClick={() => setWorkspaceView('missions')}
            className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-all active:scale-95 cursor-pointer whitespace-nowrap shrink-0 relative ${
              workspaceView === 'missions'
                ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <Flag className="w-3.5 h-3.5" />
            <span>Nhiệm Vụ</span>
            {claimableMissionsCount > 0 && (
              <span className="w-4 h-4 rounded-full bg-amber-400 text-slate-950 text-[10px] font-extrabold flex items-center justify-center">
                {claimableMissionsCount}
              </span>
            )}
          </button>
        </nav>

        {/* Economy, Account & Launch */}
        <div className="flex items-center gap-2 shrink-0 ml-auto lg:ml-0">
          <div className="flex items-center gap-2 font-mono tabular-nums text-xs text-slate-300 whitespace-nowrap bg-slate-900 border border-slate-800 px-2.5 py-1.5 rounded-lg">
            <span className="text-amber-400 flex items-center gap-1 font-semibold">
              <Coins className="w-3.5 h-3.5" />
              {gold.toLocaleString()}
            </span>
            <span className="text-slate-600" aria-hidden="true">·</span>
            <span className="text-amber-300 flex items-center gap-1 font-semibold">
              <Trophy className="w-3.5 h-3.5" />
              {trophies}
            </span>
          </div>

          <button
            type="button"
            onClick={onOpenAccount}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-all active:scale-95 flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
              user || localAccount
                ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300 hover:bg-emerald-500/25'
                : 'bg-cyan-500/15 border-cyan-500/40 text-cyan-200 hover:bg-cyan-500/25'
            }`}
          >
            {user ? <Cloud className="w-3.5 h-3.5" /> : <UserCircle2 className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline max-w-[110px] truncate">
              {user || localAccount
                ? pilotName || user?.email || localAccount?.username || 'Tài Khoản'
                : 'Tài Khoản'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => handleTryLaunch()}
            className={`px-3.5 py-1.5 font-bold text-xs rounded-lg shadow-md flex items-center gap-1.5 transition-all active:scale-95 whitespace-nowrap shrink-0 cursor-pointer ${
              stats.readiness.isReadyToLaunch
                ? 'bg-gradient-to-r from-cyan-600 via-blue-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 text-white shadow-blue-600/25'
                : 'bg-slate-800 border border-amber-500/40 text-amber-300 hover:bg-slate-700'
            }`}
            title={`Xuất kích đến ${activePlanet.name}`}
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>Phóng · {activePlanet.name}</span>
          </button>
        </div>
      </header>

      {/* Main Content Switcher */}
      <div className="flex-1 min-h-0 overflow-hidden transition-opacity duration-200">
        {workspaceView === 'map' ? (
          <SolarSystemMap
            exploredPlanetIds={exploredPlanetIds}
            unlockedPlanetIds={unlockedPlanetIds}
            completedPlanetIds={completedPlanetIds}
            selectedPlanetId={selectedPlanetId}
            bestAltitude={missionSnapshot.bestAltitude}
            isShipReady={stats.readiness.isReadyToLaunch}
            onExplorePlanet={onExplorePlanet}
            onSelectAndPlayPlanet={(planetId) => handleTryLaunch(planetId)}
          />
        ) : workspaceView === 'missions' ? (
          <MissionsPanel
            snapshot={missionSnapshot}
            claimedMissionIds={claimedMissionIds}
            onClaimMission={onClaimMission}
          />
        ) : (
          /* VAB ASSEMBLY WORKSPACE — Compact Side Panels & Wide Observation Area */
          <div className="w-full h-full flex flex-col lg:flex-row overflow-y-auto lg:overflow-hidden">
            {/* Left Sidebar: Compact Parts & Upgrades Rail */}
            <aside className="w-full lg:w-[272px] xl:w-[292px] bg-slate-900/90 border-b lg:border-b-0 lg:border-r border-indigo-900/40 p-2.5 flex flex-col gap-2 shrink-0 lg:h-full max-h-[44vh] lg:max-h-none">
              <div className="grid grid-cols-2 gap-1 bg-slate-950 p-1 rounded-lg border border-slate-800 text-[11px] font-semibold shrink-0">
                <button
                  type="button"
                  onClick={() => setSidebarMode('parts')}
                  className={`py-1.5 rounded-md transition-all active:scale-95 flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap ${
                    sidebarMode === 'parts'
                      ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Wrench className="w-3 h-3" />
                  Linh Kiện
                </button>
                <button
                  type="button"
                  onClick={() => setSidebarMode('upgrades')}
                  className={`py-1.5 rounded-md transition-all active:scale-95 flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap ${
                    sidebarMode === 'upgrades'
                      ? 'bg-gradient-to-r from-amber-600 to-orange-600 text-white'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <ArrowUpCircle className="w-3 h-3" />
                  Nâng Cấp
                </button>
              </div>

              {sidebarMode === 'parts' ? (
                <>
                  {/* 5 Explicit Categories */}
                  <div className="grid grid-cols-5 gap-1 bg-slate-950 p-1 rounded-lg border border-slate-800 text-[10px] font-bold shrink-0">
                    {CATEGORY_TABS.map(tab => (
                      <button
                        type="button"
                        key={tab.key}
                        onClick={() => setActiveCategory(tab.key)}
                        className={`py-1 px-0.5 rounded-md transition-all active:scale-95 whitespace-nowrap cursor-pointer ${
                          activeCategory === tab.key
                            ? 'bg-blue-600 text-white shadow'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>

                  {/* Compact Parts List */}
                  <div className="flex-1 overflow-y-auto space-y-1.5 pr-1 min-h-0">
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
                          onClick={() => setSelectedPart(part)}
                          className={`p-2 rounded-xl border transition-all flex flex-col gap-1 ${
                            isSelected
                              ? 'bg-blue-600/20 border-cyan-400 ring-1 ring-cyan-400/70 cursor-grab'
                              : isOwned
                              ? 'bg-slate-950/75 border-slate-800 hover:border-indigo-500/60 cursor-pointer'
                              : 'bg-slate-950/40 border-slate-800/80 cursor-pointer'
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-lg bg-slate-900 border border-slate-700 flex items-center justify-center shrink-0 relative">
                              {renderPartVectorSvg(part.shapeType, part.color)}
                              {!isOwned && (
                                <span className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-slate-800 border border-slate-600 flex items-center justify-center">
                                  <Lock className="w-2 h-2 text-amber-400" />
                                </span>
                              )}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="text-[11px] font-bold text-white truncate">{part.name}</div>
                              <div className="flex items-center justify-between text-[10px] font-mono tabular-nums mt-0.5">
                                <span className="text-slate-300 truncate">
                                  {part.mass}t
                                  {part.thrustBonus > 0 ? ` · ${part.thrustBonus}kN` : ''}
                                  {part.fuelCapacity > 0 ? ` · ${part.fuelCapacity}t NL` : ''}
                                  {part.stabilityBonus > 0 ? ` · +${part.stabilityBonus} ỔĐ` : ''}
                                </span>
                              </div>
                            </div>
                            {!isOwned ? (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleBuyPart(part);
                                }}
                                disabled={!canAfford}
                                className="px-2 py-1 rounded-lg bg-amber-600 hover:bg-amber-500 disabled:bg-slate-800 disabled:text-slate-500 text-white font-bold text-[10px] flex items-center gap-1 transition-all active:scale-95 cursor-pointer shrink-0"
                              >
                                <Coins className="w-2.5 h-2.5" />
                                {part.price.toLocaleString()}
                              </button>
                            ) : (
                              <span className="text-[10px] text-cyan-400 font-semibold shrink-0">Sẵn sàng</span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Compact Selected Part Strip */}
                  <div className="bg-slate-950 border border-indigo-500/30 rounded-xl p-2 text-[11px] space-y-1 shrink-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-cyan-300 truncate">{selectedPart.name}</span>
                      <span className="text-[10px] text-indigo-300 font-semibold shrink-0">{categoryLabel}</span>
                    </div>
                    <p className="text-[10px] text-slate-400 leading-snug line-clamp-2">{selectedPart.description}</p>
                    <div className="grid grid-cols-4 gap-1 pt-0.5 text-[10px] font-mono tabular-nums text-center">
                      <div className="bg-slate-900 rounded py-0.5">
                        <span className="text-slate-500 block text-[9px]">Khối</span>
                        <span className="text-white font-bold">{selectedPart.mass}t</span>
                      </div>
                      <div className="bg-slate-900 rounded py-0.5">
                        <span className="text-slate-500 block text-[9px]">Đẩy</span>
                        <span className="text-orange-400 font-bold">{selectedPart.thrustBonus}kN</span>
                      </div>
                      <div className="bg-slate-900 rounded py-0.5">
                        <span className="text-slate-500 block text-[9px]">N.Liệu</span>
                        <span className="text-cyan-400 font-bold">{selectedPart.fuelCapacity}t</span>
                      </div>
                      <div className="bg-slate-900 rounded py-0.5">
                        <span className="text-slate-500 block text-[9px]">Ổn định</span>
                        <span className="text-indigo-300 font-bold">+{selectedPart.stabilityBonus}</span>
                      </div>
                    </div>
                  </div>
                </>
              ) : (
                <div className="flex-1 overflow-y-auto space-y-2 pr-1">
                  <div className="text-xs font-bold text-slate-200">Nâng Cấp Sức Mạnh Tên Lửa</div>
                  {upgradeItems.map(item => {
                    const lv = upgrades[item.key];
                    const isMax = lv >= 8;
                    const cost = getUpgradeCost(lv, item.baseCost);
                    const canAfford = gold >= cost;

                    return (
                      <div
                        key={item.key}
                        className="p-2.5 rounded-xl bg-slate-950/75 border border-slate-800 flex flex-col gap-1.5"
                      >
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-lg bg-slate-900 border border-slate-700 flex items-center justify-center shrink-0">
                            {item.icon}
                          </div>
                          <div>
                            <div className="text-xs font-bold text-white">{item.title}</div>
                            <div className="text-[10px] font-mono text-cyan-400">
                              Cấp {lv}/8 · {item.bonusLabel(lv)}
                            </div>
                          </div>
                        </div>
                        <p className="text-[10px] text-slate-400 leading-snug">{item.desc}</p>
                        <button
                          type="button"
                          onClick={() => handleBuyUpgrade(item.key, item.baseCost)}
                          disabled={isMax || !canAfford}
                          className="w-full py-1.5 rounded-lg bg-amber-600 hover:bg-amber-500 disabled:bg-slate-800 disabled:text-slate-500 text-white font-bold text-[11px] flex items-center justify-center gap-1.5 transition-all active:scale-95 cursor-pointer"
                        >
                          {isMax ? (
                            'Đạt Cấp Tối Đa'
                          ) : (
                            <>
                              <Coins className="w-3 h-3" />
                              Nâng Cấp ({cost.toLocaleString()})
                            </>
                          )}
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </aside>

            {/* Center: Spacious 9x11 Assembly Hangar & Observation Zone */}
            <main className="flex-1 min-w-0 flex flex-col items-center justify-center bg-slate-950 relative overflow-y-auto p-3 sm:p-4">
              <div className="absolute inset-0 bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:24px_24px] opacity-35 pointer-events-none" />

              <div className="bg-slate-900/85 border border-indigo-900/50 rounded-2xl p-2.5 sm:p-3 shadow-2xl flex flex-col items-center gap-2 relative z-10 w-full max-w-[420px]">
                {/* Streamlined Single-Row Toolbar */}
                <div className="flex flex-wrap items-center justify-between gap-1.5 w-full">
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={handleLoadRocketPreset}
                      className="px-2 py-1 bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-slate-700 rounded-lg text-[11px] font-semibold flex items-center gap-1 transition-all active:scale-95 cursor-pointer whitespace-nowrap"
                    >
                      <Rocket className="w-3 h-3" />
                      Mẫu Chuẩn
                    </button>
                    <button
                      type="button"
                      onClick={handleLoadJetPreset}
                      className="px-2 py-1 bg-slate-800 hover:bg-slate-700 text-indigo-300 border border-slate-700 rounded-lg text-[11px] font-semibold flex items-center gap-1 transition-all active:scale-95 cursor-pointer whitespace-nowrap"
                    >
                      <Plane className="w-3 h-3" />
                      Phi Thuyền
                    </button>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={handleUndoRemoveLast}
                      disabled={stats.partCount === 0}
                      className="px-2 py-1 bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-amber-300 border border-slate-700 rounded-lg text-[11px] font-semibold flex items-center gap-1 transition-all active:scale-95 cursor-pointer whitespace-nowrap"
                      title="Tháo linh kiện lắp gần nhất"
                    >
                      <Undo2 className="w-3 h-3" />
                      Tháo
                    </button>
                    <button
                      type="button"
                      onClick={handleLoadRocketPreset}
                      className="px-2 py-1 bg-slate-800 hover:bg-slate-700 text-emerald-300 border border-slate-700 rounded-lg text-[11px] font-semibold flex items-center gap-1 transition-all active:scale-95 cursor-pointer whitespace-nowrap"
                      title="Lắp lại cấu hình chuẩn"
                    >
                      <RotateCcw className="w-3 h-3" />
                      Lắp Lại
                    </button>
                    <button
                      type="button"
                      onClick={handleClearGrid}
                      className="px-2 py-1 bg-red-600/20 hover:bg-red-600/30 text-red-300 border border-red-500/30 rounded-lg text-[11px] font-semibold flex items-center gap-1 transition-all active:scale-95 cursor-pointer whitespace-nowrap"
                      title="Tháo toàn bộ linh kiện"
                    >
                      <Trash2 className="w-3 h-3" />
                      Xóa
                    </button>
                  </div>
                </div>

                {launchWarning && (
                  <div className="w-full bg-amber-500/15 border border-amber-500/40 text-amber-200 text-[11px] px-2.5 py-1.5 rounded-lg flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                    <span>{launchWarning}</span>
                  </div>
                )}

                <div className="grid grid-cols-9 gap-1 bg-slate-950 p-1.5 rounded-xl border border-slate-800 shadow-inner">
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
                          className={`w-7 h-7 sm:w-8 sm:h-8 xl:w-[34px] xl:h-[34px] rounded-md border transition-colors cursor-pointer flex items-center justify-center relative group ${
                            isHovered
                              ? 'bg-cyan-500/20 border-cyan-400'
                              : part
                              ? 'bg-slate-800 border-cyan-400 shadow-sm shadow-cyan-500/10'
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

                <div className="text-[10px] text-slate-400 text-center">
                  Nhấp ô trống để lắp <strong className="text-cyan-300">{selectedPart.name}</strong> · Nhấp lại hoặc chuột phải để tháo.
                </div>
              </div>
            </main>

            {/* Right Panel: Compact 2D Preview + Telemetry + Pre-Launch Checklist */}
            <aside className="w-full lg:w-[264px] xl:w-[280px] bg-slate-900/90 border-t lg:border-t-0 lg:border-l border-indigo-900/40 p-2.5 flex flex-col gap-2 shrink-0 lg:h-full overflow-y-auto">
              {/* 2D Assembled Rocket Preview */}
              <div className="bg-slate-950 border border-indigo-500/30 rounded-xl p-2 flex flex-col gap-1.5 shrink-0">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-bold text-cyan-300">Xem Trước Tên Lửa 2D</span>
                  <span className="font-mono text-[10px] text-slate-400">{stats.partCount} khối</span>
                </div>

                <div className="h-32 rounded-lg bg-[radial-gradient(circle_at_center,rgba(30,58,138,0.35),rgba(2,6,23,1))] border border-slate-800 flex items-center justify-center overflow-hidden relative">
                  {assembledPreviewCells.length === 0 ? (
                    <div className="text-[11px] text-slate-500">Chưa lắp linh kiện</div>
                  ) : (
                    <svg className="w-full h-full p-1.5" viewBox="-6 -6 228 276">
                      {assembledPreviewCells.map(({ r, c, part }) => (
                        <g key={`${r}-${c}`} transform={`translate(${c * 24 - 4}, ${r * 24 - 4})`}>
                          <svg width="32" height="32" viewBox="0 0 32 32">
                            {renderPartVectorSvg(part.shapeType, part.color).props.children}
                          </svg>
                        </g>
                      ))}
                    </svg>
                  )}
                </div>
              </div>

              {/* Dynamic Engineering Telemetry */}
              <div className="bg-slate-950 border border-slate-800 rounded-xl p-2.5 space-y-2 text-xs shrink-0">
                <div className="font-bold text-white flex items-center justify-between text-[11px]">
                  <span>Thông Số Tên Lửa</span>
                  <span className="font-mono text-[10px] text-indigo-300">TWR {stats.twr}</span>
                </div>

                <div className="grid grid-cols-2 gap-1.5 font-mono tabular-nums">
                  <div className="bg-slate-900/80 border border-slate-800 rounded-lg px-2 py-1.5">
                    <div className="text-[10px] font-sans text-slate-400 flex items-center gap-1">
                      <Scale className="w-3 h-3 text-slate-300" /> Khối lượng
                    </div>
                    <div className="text-xs font-bold text-white mt-0.5">{stats.totalMass} tấn</div>
                  </div>
                  <div className="bg-slate-900/80 border border-slate-800 rounded-lg px-2 py-1.5">
                    <div className="text-[10px] font-sans text-slate-400 flex items-center gap-1">
                      <Gauge className="w-3 h-3 text-orange-400" /> Lực đẩy
                    </div>
                    <div className="text-xs font-bold text-orange-400 mt-0.5">{stats.totalThrust.toLocaleString()} kN</div>
                  </div>
                  <div className="bg-slate-900/80 border border-slate-800 rounded-lg px-2 py-1.5">
                    <div className="text-[10px] font-sans text-slate-400 flex items-center gap-1">
                      <Fuel className="w-3 h-3 text-cyan-400" /> Nhiên liệu
                    </div>
                    <div className="text-xs font-bold text-cyan-400 mt-0.5">{stats.totalFuel} tấn</div>
                  </div>
                  <div className="bg-slate-900/80 border border-slate-800 rounded-lg px-2 py-1.5">
                    <div className="text-[10px] font-sans text-slate-400 flex items-center gap-1">
                      <Compass className="w-3 h-3 text-indigo-400" /> Độ ổn định
                    </div>
                    <div className="text-xs font-bold text-indigo-300 mt-0.5">{stats.stability}%</div>
                  </div>
                </div>

                {/* Flyability Meter */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-[10px]">
                    <span className="text-slate-400">Khả năng bay:</span>
                    <span
                      className={`font-bold ${
                        stats.readiness.isReadyToLaunch ? 'text-emerald-400' : 'text-amber-300'
                      }`}
                    >
                      {stats.flyabilityLabel}
                    </span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-900 rounded-full overflow-hidden border border-slate-800">
                    <div
                      className={`h-full transition-all duration-300 ${
                        stats.readiness.isReadyToLaunch
                          ? 'bg-gradient-to-r from-blue-500 via-cyan-400 to-emerald-400'
                          : 'bg-amber-500'
                      }`}
                      style={{ width: `${stats.flyabilityScore}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Pre-Launch Part Validation Checklist */}
              <div className="bg-slate-950 border border-slate-800 rounded-xl p-2.5 space-y-1.5 text-xs shrink-0">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-bold text-white">Điều Kiện Phóng</span>
                  <span
                    className={`font-semibold text-[10px] ${
                      stats.readiness.isReadyToLaunch ? 'text-emerald-400' : 'text-amber-400'
                    }`}
                  >
                    {stats.readiness.isReadyToLaunch ? 'Sẵn sàng' : 'Chưa đủ'}
                  </span>
                </div>

                <div className="space-y-1 text-[10px]">
                  {[
                    { label: 'Đầu tên lửa', ok: stats.readiness.hasCockpit, required: true },
                    { label: 'Thân tên lửa', ok: stats.readiness.hasBody, required: true },
                    { label: 'Bình nhiên liệu', ok: stats.readiness.hasFuel, required: true },
                    { label: 'Động cơ đẩy', ok: stats.readiness.hasEngine, required: true },
                    { label: 'Cánh ổn định (khuyên dùng)', ok: stats.readiness.hasWing, required: false }
                  ].map(item => (
                    <div
                      key={item.label}
                      className="flex items-center justify-between px-2 py-1 rounded-md bg-slate-900/70"
                    >
                      <span className={item.ok ? 'text-slate-200' : 'text-slate-400'}>{item.label}</span>
                      {item.ok ? (
                        <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                      ) : (
                        <span className={item.required ? 'text-amber-400 font-semibold' : 'text-slate-500'}>
                          {item.required ? 'Thiếu' : 'Tùy chọn'}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
};
