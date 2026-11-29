import React, { useEffect, useRef, useState } from 'react';
import {
  FlightTelemetry,
  RocketStage,
  GridPartItem,
  ShipUpgrades,
  RocketSubsystem,
  PartHealthMap,
  PlanetStageId
} from '../types';
import { GRID_PART_CATALOG, computeShipStats } from '../partCatalog';
import { getPlanetById, getNextPlanetId } from '../solarAndMissions';
import {
  findExactRocketBlockHit,
  getRocketLocalBounds,
  getRocketWorldBlocks,
  renderPlanetBackdrop,
  renderPlanetBossSprite
} from './flightVisualsAndHitbox';
import { renderPartVectorSvg } from './VABGridBuilder';
import {
  Trophy,
  Coins,
  ShieldAlert,
  Heart,
  RefreshCcw,
  Home,
  Rocket,
  LogOut,
  Skull,
  Package,
  Sparkles,
  Pause,
  Play,
  Fuel,
  Gauge,
  ChevronUp,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  AlertTriangle,
  Wrench,
  Unlock,
  Snowflake,
  Wind
} from 'lucide-react';

interface FlightGame2DProps {
  telemetry: FlightTelemetry;
  setTelemetry: React.Dispatch<React.SetStateAction<FlightTelemetry>>;
  stages: RocketStage[];
  gridState: Record<string, GridPartItem | null>;
  totalThrust: number;
  dryMass: number;
  gold: number;
  setGold: React.Dispatch<React.SetStateAction<number>>;
  trophies: number;
  setTrophies: React.Dispatch<React.SetStateAction<number>>;
  ownedPartIds: string[];
  setOwnedPartIds: React.Dispatch<React.SetStateAction<string[]>>;
  upgrades: ShipUpgrades;
  initialPlanetId: string;
  onSelectPlanetStage: (planetId: string) => void;
  onCompletePlanetStage: (planetId: string) => void;
  onReturnToVAB: () => void;
  onUpdateFlightMetrics: (altitude: number, thrustUsed: number, completedBoss: boolean) => void;
}

interface Meteor {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  warningTimer: number;
  rotation: number;
  rotSpeed: number;
  vertices: number[];
  craters: { angle: number; dist: number; r: number }[];
  isMagma: boolean;
}

interface Coin {
  x: number;
  y: number;
  radius: number;
  value: number;
  vy: number;
  pulse: number;
}

interface BombPickup {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  pulse: number;
}

interface ActiveBomb {
  x: number;
  y: number;
  vx: number;
  vy: number;
  damage: number;
  trail: { x: number; y: number }[];
}

interface BossProjectile {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
  waveAmp?: number;
  wavePhase?: number;
  age?: number;
  kind?: 'orb' | 'toxic_cloud' | 'frost_wave' | 'ice_shard' | 'stone';
}

interface HeatZone {
  x: number;
  y: number;
  radius: number;
  warningTimer: number;
  activeTimer: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
  isSmoke?: boolean;
}

interface FloatingText {
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
}

interface DebrisPiece {
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  angVel: number;
  life: number;
  maxLife: number;
  part: GridPartItem;
}

interface ShockwaveRing {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  life: number;
  maxLife: number;
}

const SUBSYSTEM_ORDER: { key: RocketSubsystem; label: string }[] = [
  { key: 'body', label: 'Thân' },
  { key: 'engine', label: 'Động cơ' },
  { key: 'fuel', label: 'Bình nhiên liệu' },
  { key: 'wing', label: 'Cánh ổn định' },
  { key: 'cockpit', label: 'Đầu tên lửa' }
];

const SUBSYSTEM_FULL_NAME: Record<RocketSubsystem, string> = {
  body: 'Thân tên lửa',
  engine: 'Động cơ',
  fuel: 'Bình nhiên liệu',
  wing: 'Cánh ổn định',
  cockpit: 'Đầu tên lửa'
};

const createInitialPartHealth = (): PartHealthMap => ({
  body: 100,
  engine: 100,
  fuel: 100,
  wing: 100,
  cockpit: 100
});

const getPartStatusStyle = (pct: number) => {
  if (pct >= 75) {
    return {
      barClass: 'bg-emerald-500',
      textClass: 'text-emerald-400',
      label: 'Tốt'
    };
  }
  if (pct >= 45) {
    return {
      barClass: 'bg-amber-400',
      textClass: 'text-amber-300',
      label: 'Hư hỏng nhẹ'
    };
  }
  if (pct >= 20) {
    return {
      barClass: 'bg-orange-500',
      textClass: 'text-orange-400',
      label: 'Hư hỏng nghiêm trọng'
    };
  }
  return {
    barClass: 'bg-red-500',
    textClass: 'text-red-400',
    label: 'Gần như hỏng'
  };
};

const formatFlightDuration = (seconds: number) => {
  const total = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return mins > 0 ? `${mins}p ${secs.toString().padStart(2, '0')}s` : `${secs} giây`;
};

type BossArchetype = PlanetStageId;

interface BossState {
  active: boolean;
  archetype: BossArchetype;
  name: string;
  skillLabel: string;
  x: number;
  y: number;
  targetY: number;
  vx: number;
  hp: number;
  maxHp: number;
  radius: number;
  phaseTimer: number;
  attackCooldown: number;
  restTimer: number;
  attackBurstCount: number;
  laserState: 'idle' | 'warning' | 'firing';
  laserX: number;
  laserTimer: number;
  dashState: 'idle' | 'telegraph' | 'dashing' | 'returning';
  dashTimer: number;
  dashDirX: number;
  shieldActive: boolean;
  shieldTimer: number;
  shieldCooldown: number;
  spiralAngle: number;
  hitFlash: number;
  defeated: boolean;
  defeatTimer: number;
}

interface ChestReward {
  type: 'gold' | 'part';
  goldAmount?: number;
  part?: GridPartItem;
}

const getBossConfig = (planetId: string): {
  archetype: BossArchetype;
  name: string;
  skillLabel: string;
  maxHp: number;
  radius: number;
  speed: number;
} => {
  const planet = getPlanetById(planetId);
  const stage = planet.stageOrder || 1;
  return {
    archetype: planet.id as BossArchetype,
    name: `${planet.bossName || 'Boss Vũ Trụ'} · ${planet.name}`,
    skillLabel: `Kỹ năng: ${planet.bossSkills || 'Tấn công đa hướng'}`,
    maxHp: planet.bossMaxHp || 900 + (stage - 1) * 350,
    radius: stage >= 5 ? 64 : 58,
    speed: planet.id === 'venus' ? 300 : planet.id === 'earth' ? 265 : 175 + stage * 24
  };
};

const createMeteor = (x: number, y: number, vx: number, vy: number, radius: number): Meteor => {
  const numPts = 10;
  const vertices: number[] = [];
  for (let i = 0; i < numPts; i++) {
    vertices.push(0.74 + Math.random() * 0.36);
  }
  const craters: { angle: number; dist: number; r: number }[] = [];
  const craterCount = 2 + Math.floor(Math.random() * 3);
  for (let i = 0; i < craterCount; i++) {
    craters.push({
      angle: Math.random() * Math.PI * 2,
      dist: radius * (0.15 + Math.random() * 0.4),
      r: radius * (0.12 + Math.random() * 0.14)
    });
  }
  return {
    x,
    y,
    vx,
    vy,
    radius,
    warningTimer: 0.75,
    rotation: Math.random() * Math.PI * 2,
    rotSpeed: (Math.random() - 0.5) * 2.4,
    vertices,
    craters,
    isMagma: Math.random() < 0.45
  };
};

export const FlightGame2D: React.FC<FlightGame2DProps> = ({
  telemetry,
  setTelemetry,
  gridState,
  gold,
  setGold,
  trophies,
  setTrophies,
  ownedPartIds,
  setOwnedPartIds,
  upgrades,
  initialPlanetId,
  onSelectPlanetStage,
  onCompletePlanetStage,
  onReturnToVAB,
  onUpdateFlightMetrics
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const shipStats = computeShipStats(gridState, upgrades);
  const startPlanet = getPlanetById(initialPlanetId);

  const [currentPlanetId, setCurrentPlanetId] = useState<string>(startPlanet.id);
  const activePlanet = getPlanetById(currentPlanetId);
  const currentLevel = activePlanet.stageOrder || 1;
  const levelDistanceGoal = activePlanet.stageGoalAltitude || 22000;

  const [partHealthHud, setPartHealthHud] = useState<PartHealthMap>(createInitialPartHealth);
  const [statusPanelCollapsed, setStatusPanelCollapsed] = useState<boolean>(false);
  const [collisionCountHud, setCollisionCountHud] = useState<number>(0);
  const [flightTimeHud, setFlightTimeHud] = useState<number>(0);
  const [impactNotice, setImpactNotice] = useState<{ text: string; severity: 'warn' | 'crit' } | null>(null);
  const [flightWarningBanner, setFlightWarningBanner] = useState<string | null>(null);
  const [frostActiveHud, setFrostActiveHud] = useState<boolean>(false);
  const [windActiveHud, setWindActiveHud] = useState<number>(0);
  const [damagedPartsSummary, setDamagedPartsSummary] = useState<{ key: RocketSubsystem; label: string; hp: number }[]>([]);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [countdownDisplay, setCountdownDisplay] = useState<number | 'PHÓNG!' | null>(3);
  const [totalAltitudeHud, setTotalAltitudeHud] = useState<number>(0);
  const [speedHud, setSpeedHud] = useState<number>(0);
  const [maxSpeedReached, setMaxSpeedReached] = useState<number>(0);
  const [fuelHudPct, setFuelHudPct] = useState<number>(100);
  const [gameOver, setGameOver] = useState<boolean>(false);
  const [gameOverReason, setGameOverReason] = useState<string>('');
  const [chestModalOpen, setChestModalOpen] = useState<boolean>(false);
  const [chestOpened, setChestOpened] = useState<boolean>(false);
  const [chestReward, setChestReward] = useState<ChestReward | null>(null);
  const [unlockedNextPlanetName, setUnlockedNextPlanetName] = useState<string | null>(null);
  const [finalStageCleared, setFinalStageCleared] = useState<boolean>(false);

  const planetIdRef = useRef(currentPlanetId);
  const levelRef = useRef(currentLevel);
  const goalRef = useRef(levelDistanceGoal);
  const gridRef = useRef(gridState);
  const statsRef = useRef(shipStats);
  const ownedRef = useRef(ownedPartIds);
  const pausedRef = useRef(isPaused);
  const metricsCallbackRef = useRef(onUpdateFlightMetrics);
  const completePlanetCallbackRef = useRef(onCompletePlanetStage);
  const returnToVabRef = useRef(onReturnToVAB);
  const noticeTimeoutRef = useRef<number | null>(null);
  const countdownTimeoutRef = useRef<number | null>(null);

  planetIdRef.current = currentPlanetId;
  levelRef.current = currentLevel;
  goalRef.current = levelDistanceGoal;
  gridRef.current = gridState;
  statsRef.current = shipStats;
  ownedRef.current = ownedPartIds;
  pausedRef.current = isPaused;
  metricsCallbackRef.current = onUpdateFlightMetrics;
  completePlanetCallbackRef.current = onCompletePlanetStage;
  returnToVabRef.current = onReturnToVAB;

  const [bossHud, setBossHud] = useState<{
    active: boolean;
    name: string;
    skillLabel: string;
    hp: number;
    maxHp: number;
    archetype: BossArchetype;
    shieldActive: boolean;
  } | null>(null);

  const initialFuel = Math.max(8, shipStats.totalFuel || telemetry.maxFuelTons || 20);

  const stateRef = useRef({
    altitude: 0,
    cumulativeAltitudeBase: 0,
    speed: 0,
    maxSpeed: 0,
    flightTime: 0,
    fuel: initialFuel,
    maxFuel: initialFuel,
    partHealth: createInitialPartHealth(),
    partHitCooldowns: {
      body: 0,
      engine: 0,
      fuel: 0,
      wing: 0,
      cockpit: 0
    } as Record<RocketSubsystem, number>,
    partFlashTimers: {} as Record<string, number>,
    collisionCount: 0,
    damagedPartsEver: new Set<RocketSubsystem>(),
    explodedParts: new Set<RocketSubsystem>(),
    shipX: 480,
    shipY: 500,
    initializedPos: false,
    velX: 0,
    velY: 0,
    tilt: 0,
    wingDriftPhase: 0,
    shakeTimer: 0,
    shakeIntensity: 0,
    shipImpactFlash: 0,
    isFalling: false,
    fallTimer: 0,
    fallReason: '',
    isExploding: false,
    explosionTimer: 0,
    explosionReason: '',
    explosionFlash: 0,
    debris: [] as DebrisPiece[],
    shockwaves: [] as ShockwaveRing[],
    launchPhase: 'countdown' as 'countdown' | 'flying',
    countdownTimer: 3.0,
    liftoffTimer: 0,
    smokeSpawnAcc: 0,
    leakSpawnAcc: 0,
    meteors: [] as Meteor[],
    coins: [] as Coin[],
    bombPickups: [] as BombPickup[],
    activeBombs: [] as ActiveBomb[],
    bossProjectiles: [] as BossProjectile[],
    heatZones: [] as HeatZone[],
    windForce: 0,
    windTimer: 0,
    dustStormTimer: 0,
    frostDebuffTimer: 0,
    vortexPullTimer: 0,
    particles: [] as Particle[],
    floatingTexts: [] as FloatingText[],
    bombSpawnTimer: 1.5,
    boss: null as BossState | null,
    keys: {
      w: false, s: false, a: false, d: false,
      W: false, S: false, A: false, D: false,
      ArrowUp: false, ArrowDown: false, ArrowLeft: false, ArrowRight: false
    },
    isDead: false,
    levelWon: false
  });

  const resetKeys = () => {
    stateRef.current.keys = {
      w: false, s: false, a: false, d: false,
      W: false, S: false, A: false, D: false,
      ArrowUp: false, ArrowDown: false, ArrowLeft: false, ArrowRight: false
    };
  };

  const clearTimers = () => {
    if (noticeTimeoutRef.current !== null) {
      window.clearTimeout(noticeTimeoutRef.current);
      noticeTimeoutRef.current = null;
    }
    if (countdownTimeoutRef.current !== null) {
      window.clearTimeout(countdownTimeoutRef.current);
      countdownTimeoutRef.current = null;
    }
  };

  useEffect(() => {
    if (isPaused) {
      resetKeys();
    }
  }, [isPaused]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        returnToVabRef.current();
        return;
      }
      if (e.key === 'p' || e.key === 'P') {
        if (!stateRef.current.isDead && !stateRef.current.levelWon) {
          setIsPaused(prev => !prev);
        }
        return;
      }
      const k = stateRef.current.keys;
      if (e.key in k) {
        (k as Record<string, boolean>)[e.key] = true;
      }
    };
    const handleKeyUp = (e: KeyboardEvent) => {
      const k = stateRef.current.keys;
      if (e.key in k) {
        (k as Record<string, boolean>)[e.key] = false;
      }
    };
    const handleWindowBlur = () => {
      resetKeys();
    };
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('blur', handleWindowBlur);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('blur', handleWindowBlur);
      clearTimers();
    };
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const updateSize = () => {
      const rect = container.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        canvas.width = Math.floor(rect.width);
        canvas.height = Math.floor(rect.height);
        const s = stateRef.current;
        if (!s.initializedPos) {
          s.shipX = canvas.width / 2;
          s.shipY = canvas.height * 0.78;
          s.initializedPos = true;
        } else {
          const bounds = getRocketLocalBounds(gridRef.current, s.explodedParts);
          const minX = Math.max(40, 16 - bounds.minX);
          const maxX = Math.max(minX + 20, canvas.width - 16 - bounds.maxX);
          const minY = (s.boss?.active ? 150 : 64) - bounds.minY;
          const maxY = Math.max(minY + 40, canvas.height - 60 - bounds.maxY);
          s.shipX = Math.max(minX, Math.min(maxX, s.shipX));
          s.shipY = Math.max(minY, Math.min(maxY, s.shipY));
        }
      }
    };

    updateSize();
    const observer = new ResizeObserver(updateSize);
    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  const resetArenaEntities = () => {
    const canvas = canvasRef.current;
    const s = stateRef.current;
    const bounds = getRocketLocalBounds(gridRef.current, new Set<RocketSubsystem>());
    const cw = canvas ? canvas.width : 960;
    const ch = canvas ? canvas.height : 640;
    const minY = 64 - bounds.minY;
    const maxY = Math.max(minY + 40, ch - 60 - bounds.maxY);
    s.shipX = cw / 2;
    s.shipY = Math.max(minY, Math.min(maxY, ch * 0.78));
    s.velX = 0;
    s.velY = 0;
    s.tilt = 0;
    s.wingDriftPhase = 0;
    s.shakeTimer = 0;
    s.shakeIntensity = 0;
    s.shipImpactFlash = 0;
    s.smokeSpawnAcc = 0;
    s.leakSpawnAcc = 0;
    s.isFalling = false;
    s.fallTimer = 0;
    s.fallReason = '';
    s.isExploding = false;
    s.explosionTimer = 0;
    s.explosionReason = '';
    s.explosionFlash = 0;
    s.debris = [];
    s.shockwaves = [];
    s.partFlashTimers = {};
    s.partHitCooldowns = { body: 0, engine: 0, fuel: 0, wing: 0, cockpit: 0 };
    s.explodedParts = new Set<RocketSubsystem>();
    s.meteors = [];
    s.coins = [];
    s.bombPickups = [];
    s.activeBombs = [];
    s.bossProjectiles = [];
    s.heatZones = [];
    s.windForce = 0;
    s.windTimer = 0;
    s.dustStormTimer = 0;
    s.frostDebuffTimer = 0;
    s.vortexPullTimer = 0;
    s.particles = [];
    s.floatingTexts = [];
    s.bombSpawnTimer = 1.2;
  };

  const syncTelemetryReset = (freshFuel: number) => {
    setTelemetry(prev => ({
      ...prev,
      altitude: 0,
      speed: 0,
      verticalSpeed: 0,
      fuelRemaining: 100,
      totalFuelTons: freshFuel,
      maxFuelTons: freshFuel,
      apoapsis: 0,
      status: 'launching'
    }));
  };

  const handleSkipCountdown = () => {
    const s = stateRef.current;
    if (s.launchPhase !== 'countdown') return;
    s.launchPhase = 'flying';
    s.countdownTimer = 0;
    s.liftoffTimer = 0.01;
    setCountdownDisplay('PHÓNG!');
    if (countdownTimeoutRef.current !== null) {
      window.clearTimeout(countdownTimeoutRef.current);
    }
    countdownTimeoutRef.current = window.setTimeout(() => {
      setCountdownDisplay(prev => (prev === 'PHÓNG!' ? null : prev));
      countdownTimeoutRef.current = null;
    }, 700);
  };

  const handleRestartGame = () => {
    clearTimers();
    resetKeys();
    const s = stateRef.current;
    const freshFuel = Math.max(8, statsRef.current.totalFuel || 18);
    s.altitude = 0;
    s.cumulativeAltitudeBase = 0;
    s.speed = 0;
    s.maxSpeed = 0;
    s.flightTime = 0;
    s.partHealth = createInitialPartHealth();
    s.collisionCount = 0;
    s.damagedPartsEver = new Set<RocketSubsystem>();
    s.maxFuel = freshFuel;
    s.fuel = freshFuel;
    s.boss = null;
    s.isDead = false;
    s.levelWon = false;
    s.launchPhase = 'countdown';
    s.countdownTimer = 3.0;
    s.liftoffTimer = 0;
    resetArenaEntities();
    syncTelemetryReset(freshFuel);
    setIsPaused(false);
    setCountdownDisplay(3);
    setTotalAltitudeHud(0);
    setSpeedHud(0);
    setMaxSpeedReached(0);
    setFuelHudPct(100);
    setFlightTimeHud(0);
    setCollisionCountHud(0);
    setFrostActiveHud(false);
    setWindActiveHud(0);
    setPartHealthHud(createInitialPartHealth());
    setImpactNotice(null);
    setFlightWarningBanner(null);
    setDamagedPartsSummary([]);
    setBossHud(null);
    setGameOver(false);
    setGameOverReason('');
    setChestModalOpen(false);
    setChestOpened(false);
    setChestReward(null);
    setUnlockedNextPlanetName(null);
    setFinalStageCleared(false);
  };

  const handleReviveGame = () => {
    clearTimers();
    resetKeys();
    const s = stateRef.current;
    s.partHealth = {
      body: Math.max(80, s.partHealth.body),
      engine: Math.max(80, s.partHealth.engine),
      fuel: Math.max(80, s.partHealth.fuel),
      wing: Math.max(80, s.partHealth.wing),
      cockpit: Math.max(80, s.partHealth.cockpit)
    };
    s.fuel = Math.max(s.fuel, s.maxFuel * 0.65);
    s.isDead = false;
    s.isExploding = false;
    s.explosionTimer = 0;
    s.explosionReason = '';
    s.explosionFlash = 0;
    s.isFalling = false;
    s.fallTimer = 0;
    s.fallReason = '';
    s.windForce = 0;
    s.windTimer = 0;
    s.dustStormTimer = 0;
    s.frostDebuffTimer = 0;
    s.vortexPullTimer = 0;
    s.shakeTimer = 0;
    s.shakeIntensity = 0;
    s.shipImpactFlash = 0;
    s.smokeSpawnAcc = 0;
    s.leakSpawnAcc = 0;
    s.partHitCooldowns = { body: 0, engine: 0, fuel: 0, wing: 0, cockpit: 0 };
    s.partFlashTimers = {};
    s.explodedParts = new Set<RocketSubsystem>();
    s.debris = [];
    s.shockwaves = [];
    s.meteors = [];
    s.bossProjectiles = [];
    s.heatZones = [];
    s.activeBombs = [];
    s.bombPickups = [];
    s.particles = [];
    s.floatingTexts = [];
    s.bombSpawnTimer = 0.85;
    s.launchPhase = 'flying';
    s.countdownTimer = 0;
    if (s.boss) {
      s.boss.laserState = 'idle';
      s.boss.laserTimer = 0;
      s.boss.dashState = 'idle';
      s.boss.dashTimer = 0;
      s.boss.restTimer = 0;
      s.boss.attackBurstCount = 0;
      s.boss.attackCooldown = 1.35;
      s.boss.y = s.boss.targetY;
    }
    const canvas = canvasRef.current;
    const cw = canvas ? canvas.width : 960;
    const ch = canvas ? canvas.height : 640;
    const bounds = getRocketLocalBounds(gridRef.current, s.explodedParts);
    const minY = (s.boss?.active ? 150 : 64) - bounds.minY;
    const maxY = Math.max(minY + 40, ch - 60 - bounds.maxY);
    s.shipX = cw / 2;
    s.shipY = Math.max(minY, Math.min(maxY, ch * 0.74));
    s.velX = 0;
    s.velY = 0;
    s.tilt = 0;
    const revivedFuelPct = Math.round((s.fuel / Math.max(1, s.maxFuel)) * 100);
    setTelemetry(prev => ({
      ...prev,
      fuelRemaining: revivedFuelPct,
      totalFuelTons: s.fuel,
      status: 'launching'
    }));
    setIsPaused(false);
    setCountdownDisplay(null);
    setFrostActiveHud(false);
    setWindActiveHud(0);
    setPartHealthHud({ ...s.partHealth });
    setFuelHudPct(revivedFuelPct);
    setImpactNotice(null);
    setDamagedPartsSummary([]);
    setFlightWarningBanner(null);
    setGameOver(false);
    setGameOverReason('');
  };

  const handleOpenChest = () => {
    if (chestOpened) return;
    const lockedParts = GRID_PART_CATALOG.filter(p => !ownedRef.current.includes(p.id));
    const level = levelRef.current;
    const mult = statsRef.current.goldMultiplier;

    let reward: ChestReward;
    if (lockedParts.length > 0 && Math.random() < 0.6) {
      const picked = lockedParts[Math.floor(Math.random() * lockedParts.length)];
      setOwnedPartIds(prev => (prev.includes(picked.id) ? prev : [...prev, picked.id]));
      reward = { type: 'part', part: picked };
    } else {
      const goldAmount = Math.round((2200 + level * 900) * mult);
      setGold(g => g + goldAmount);
      reward = { type: 'gold', goldAmount };
    }

    setChestReward(reward);
    setChestOpened(true);
  };

  const handleNextLevel = () => {
    clearTimers();
    resetKeys();
    const s = stateRef.current;
    const nextId = getNextPlanetId(currentPlanetId);
    if (!nextId) {
      onReturnToVAB();
      return;
    }
    const freshFuel = Math.max(8, statsRef.current.totalFuel || 18);
    s.cumulativeAltitudeBase = 0;
    onSelectPlanetStage(nextId);
    setCurrentPlanetId(nextId);
    setChestModalOpen(false);
    setChestOpened(false);
    setChestReward(null);
    setUnlockedNextPlanetName(null);
    setFinalStageCleared(false);
    setBossHud(null);
    s.altitude = 0;
    s.speed = 0;
    s.maxSpeed = 0;
    s.flightTime = 0;
    s.partHealth = createInitialPartHealth();
    s.collisionCount = 0;
    s.damagedPartsEver = new Set<RocketSubsystem>();
    s.maxFuel = freshFuel;
    s.fuel = freshFuel;
    s.boss = null;
    s.isDead = false;
    s.levelWon = false;
    s.launchPhase = 'countdown';
    s.countdownTimer = 2.5;
    s.liftoffTimer = 0;
    resetArenaEntities();
    syncTelemetryReset(freshFuel);
    setIsPaused(false);
    setCountdownDisplay(3);
    setTotalAltitudeHud(0);
    setSpeedHud(0);
    setMaxSpeedReached(0);
    setFlightTimeHud(0);
    setPartHealthHud(createInitialPartHealth());
    setFuelHudPct(100);
    setCollisionCountHud(0);
    setFrostActiveHud(false);
    setWindActiveHud(0);
    setImpactNotice(null);
    setDamagedPartsSummary([]);
    setFlightWarningBanner(null);
    setGameOver(false);
    setGameOverReason('');
  };

  const setTouchKey = (key: 'w' | 'a' | 's' | 'd', pressed: boolean) => {
    stateRef.current.keys[key] = pressed;
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationId: number;
    let lastTime = performance.now();
    let hudSyncTimer = 0;

    const spawnBurst = (x: number, y: number, color: string, count: number, speed = 220) => {
      const s = stateRef.current;
      for (let i = 0; i < count; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 40 + Math.random() * speed;
        s.particles.push({
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          life: 0.45 + Math.random() * 0.4,
          maxLife: 0.85,
          color,
          size: 2.5 + Math.random() * 4
        });
      }
    };

    const spawnSmoke = (x: number, y: number, spreadX = 90, vy = 85, size = 12, color?: string) => {
      const s = stateRef.current;
      s.particles.push({
        x: x + (Math.random() - 0.5) * 14,
        y,
        vx: (Math.random() - 0.5) * spreadX,
        vy: vy + Math.random() * 65,
        life: 0.75 + Math.random() * 0.45,
        maxLife: 1.2,
        color: color || (Math.random() < 0.6 ? '#cbd5e1' : '#94a3b8'),
        size: size + Math.random() * 8,
        isSmoke: true
      });
    };

    const triggerRocketExplosion = (reason: string) => {
      const s = stateRef.current;
      if (s.isExploding || s.isDead || s.levelWon) return;

      resetKeys();
      s.isExploding = true;
      s.explosionTimer = 1.45;
      s.explosionReason = reason;
      s.explosionFlash = 0.32;
      s.shakeTimer = 0.45;
      s.shakeIntensity = 9;

      const cellSize = 24;
      const centerR = 5;
      const centerC = 4;
      const cosT = Math.cos(s.tilt);
      const sinT = Math.sin(s.tilt);

      const debrisPieces: DebrisPiece[] = [];
      Object.entries(gridRef.current).forEach(([key, part]) => {
        if (!part || s.explodedParts.has(part.category)) return;
        const [rStr, cStr] = key.split('-');
        const r = parseInt(rStr, 10);
        const c = parseInt(cStr, 10);
        const lx = (c - centerC) * cellSize;
        const ly = (r - centerR) * cellSize;
        const wx = s.shipX + lx * cosT - ly * sinT;
        const wy = s.shipY + lx * sinT + ly * cosT;

        const outwardAng = Math.atan2(ly || (Math.random() - 0.5), lx || (Math.random() - 0.5)) + (Math.random() - 0.5) * 0.9;
        const speed = 130 + Math.random() * 210;
        debrisPieces.push({
          x: wx,
          y: wy,
          vx: Math.cos(outwardAng) * speed + s.velX * 0.2,
          vy: Math.sin(outwardAng) * speed - 40,
          angle: s.tilt,
          angVel: (Math.random() - 0.5) * 11,
          life: 1.35,
          maxLife: 1.35,
          part
        });
      });

      s.debris = debrisPieces;
      s.shockwaves.push({
        x: s.shipX,
        y: s.shipY,
        radius: 12,
        maxRadius: 135,
        life: 0.55,
        maxLife: 0.55
      });

      spawnBurst(s.shipX, s.shipY, '#fef08a', 26, 320);
      spawnBurst(s.shipX, s.shipY, '#fb923c', 32, 280);
      spawnBurst(s.shipX, s.shipY, '#ef4444', 24, 240);
      for (let k = 0; k < 10; k++) {
        spawnSmoke(
          s.shipX + (Math.random() - 0.5) * 40,
          s.shipY + (Math.random() - 0.5) * 40,
          220,
          -40 + Math.random() * 80,
          16,
          k % 2 === 0 ? '#64748b' : '#475569'
        );
      }

      const summary = SUBSYSTEM_ORDER.filter(
        item => s.damagedPartsEver.has(item.key) || s.partHealth[item.key] < 100
      ).map(item => ({
        key: item.key,
        label: SUBSYSTEM_FULL_NAME[item.key],
        hp: Math.round(s.partHealth[item.key])
      }));
      setDamagedPartsSummary(summary);
      setFlightTimeHud(s.flightTime);
      setCollisionCountHud(s.collisionCount);
      setPartHealthHud({ ...s.partHealth });
    };

    const showNotice = (text: string, severity: 'warn' | 'crit') => {
      setImpactNotice({ text, severity });
      if (noticeTimeoutRef.current !== null) {
        window.clearTimeout(noticeTimeoutRef.current);
      }
      noticeTimeoutRef.current = window.setTimeout(() => {
        setImpactNotice(null);
      }, 2400);
    };

    const applyPartImpact = (
      category: RocketSubsystem,
      damage: number,
      impactX: number,
      impactY: number,
      blockKey: string | null,
      cooldownSec = 0
    ) => {
      const s = stateRef.current;
      if (s.isExploding || s.isDead || s.levelWon || s.launchPhase === 'countdown') return;
      if (cooldownSec > 0 && s.partHitCooldowns[category] > 0) return;

      if (cooldownSec > 0) {
        s.partHitCooldowns[category] = cooldownSec;
      }
      const prevVal = s.partHealth[category];
      const nextVal = Math.max(0, Math.round(prevVal - damage));
      const actualDrop = Math.max(1, prevVal - nextVal);
      s.partHealth[category] = nextVal;
      s.collisionCount += 1;
      s.damagedPartsEver.add(category);

      if (blockKey) {
        s.partFlashTimers[blockKey] = 0.28;
      }
      s.shipImpactFlash = 0.16;
      s.shakeTimer = 0.22;
      s.shakeIntensity = Math.min(7, 3 + actualDrop * 0.1);

      spawnBurst(impactX, impactY, '#fef08a', 10, 180);
      spawnBurst(impactX, impactY, '#fb923c', 12, 220);

      const partShort = SUBSYSTEM_FULL_NAME[category];
      const alertText =
        category === 'fuel'
          ? `Bình nhiên liệu bị rò rỉ! (-${actualDrop}%)`
          : category === 'engine'
          ? `Động cơ bị hư hỏng! (-${actualDrop}%)`
          : category === 'wing'
          ? `Cánh ổn định bị lệch! (-${actualDrop}%)`
          : category === 'cockpit'
          ? `Đầu tên lửa hư hỏng! (-${actualDrop}%)`
          : `Thân tên lửa hư hỏng! (-${actualDrop}%)`;

      s.floatingTexts.push({
        x: impactX,
        y: impactY - 14,
        text: `${partShort} -${actualDrop}%`,
        color: nextVal < 25 ? '#f87171' : '#fbbf24',
        life: 1.0
      });

      showNotice(alertText, nextVal < 30 ? 'crit' : 'warn');

      // Installed subsystems on this rocket
      const installedSubs = new Set<RocketSubsystem>();
      Object.values(gridRef.current).forEach(part => {
        if (part) installedSubs.add(part.category);
      });

      // When any subsystem reaches 0%, that subsystem explodes & splashes minor collateral damage to others
      if (nextVal <= 0 && !s.explodedParts.has(category)) {
        const pendingExplosions: RocketSubsystem[] = [category];
        const cellSize = 24;
        const centerR = 5;
        const centerC = 4;
        const cosT = Math.cos(s.tilt);
        const sinT = Math.sin(s.tilt);

        while (pendingExplosions.length > 0) {
          const targetSub = pendingExplosions.shift()!;
          if (s.explodedParts.has(targetSub)) continue;

          if (targetSub === 'body') {
            setPartHealthHud({ ...s.partHealth });
            setCollisionCountHud(s.collisionCount);
            triggerRocketExplosion('Thân tên lửa phát nổ hoàn toàn khiến toàn bộ tàu vỡ vụn.');
            return;
          }

          s.explodedParts.add(targetSub);

          let sumX = 0;
          let sumY = 0;
          let countBlocks = 0;
          Object.entries(gridRef.current).forEach(([key, part]) => {
            if (!part || part.category !== targetSub) return;
            const [rStr, cStr] = key.split('-');
            const lx = (parseInt(cStr, 10) - centerC) * cellSize;
            const ly = (parseInt(rStr, 10) - centerR) * cellSize;
            const wx = s.shipX + lx * cosT - ly * sinT;
            const wy = s.shipY + lx * sinT + ly * cosT;
            sumX += wx;
            sumY += wy;
            countBlocks += 1;

            const outwardAng =
              Math.atan2(ly || (Math.random() - 0.5), lx || (Math.random() - 0.5)) +
              (Math.random() - 0.5) * 0.85;
            const spd = 120 + Math.random() * 190;
            s.debris.push({
              x: wx,
              y: wy,
              vx: Math.cos(outwardAng) * spd + s.velX * 0.25,
              vy: Math.sin(outwardAng) * spd - 35,
              angle: s.tilt,
              angVel: (Math.random() - 0.5) * 12,
              life: 1.15,
              maxLife: 1.15,
              part
            });
            spawnBurst(wx, wy, '#fef08a', 12, 230);
            spawnBurst(wx, wy, '#f97316', 14, 210);
            spawnSmoke(wx, wy, 120, -20, 14, '#64748b');
          });

          const ex = countBlocks > 0 ? sumX / countBlocks : impactX;
          const ey = countBlocks > 0 ? sumY / countBlocks : impactY;
          s.shockwaves.push({
            x: ex,
            y: ey,
            radius: 10,
            maxRadius: 76,
            life: 0.45,
            maxLife: 0.45
          });

          if (targetSub === 'fuel') {
            s.fuel = Math.max(0, s.fuel * 0.45);
          }

          s.shakeTimer = Math.max(s.shakeTimer, 0.36);
          s.shakeIntensity = Math.max(s.shakeIntensity, 8.5);
          s.floatingTexts.push({
            x: ex,
            y: ey - 24,
            text: `NỔ ${SUBSYSTEM_FULL_NAME[targetSub].toUpperCase()}!`,
            color: '#ef4444',
            life: 1.35
          });
          showNotice(
            `${SUBSYSTEM_FULL_NAME[targetSub]} đã phát nổ (0%)! Ảnh hưởng nhẹ đến các bộ phận khác!`,
            'crit'
          );

          // Collateral splash damage (~9-12%) to other surviving subsystems
          installedSubs.forEach(otherSub => {
            if (otherSub === targetSub || s.explodedParts.has(otherSub)) return;
            if (s.partHealth[otherSub] <= 0) return;
            const splashDmg = otherSub === 'body' ? 12 : 9;
            const newHp = Math.max(0, Math.round(s.partHealth[otherSub] - splashDmg));
            s.partHealth[otherSub] = newHp;
            s.damagedPartsEver.add(otherSub);
            if (newHp <= 0) {
              pendingExplosions.push(otherSub);
            }
          });
        }
      }

      setPartHealthHud({ ...s.partHealth });
      setCollisionCountHud(s.collisionCount);

      // Average health over actually installed subsystems on the rocket grid
      const keysToAverage: RocketSubsystem[] =
        installedSubs.size > 0
          ? Array.from(installedSubs)
          : ['body', 'engine', 'fuel', 'cockpit'];
      const totalAvg =
        keysToAverage.reduce((sum, sub) => sum + s.partHealth[sub], 0) / keysToAverage.length;

      if (totalAvg <= 0 || s.explodedParts.has('body') || s.partHealth.body <= 0) {
        triggerRocketExplosion(
          s.partHealth.body <= 0 || s.explodedParts.has('body')
            ? 'Thân tên lửa bị phá hủy hoàn toàn sau nhiều va chạm.'
            : 'Tình trạng tổng thể tên lửa đã về 0%.'
        );
      } else if ((s.partHealth.engine <= 15 || s.explodedParts.has('engine')) && !s.isFalling) {
        s.isFalling = true;
        s.fallReason = s.explodedParts.has('engine')
          ? 'Động cơ đã phát nổ và ngừng hoạt động.'
          : 'Động cơ bị hư hỏng nghiêm trọng và ngừng hoạt động.';
      }
    };

    const gameLoop = (currentTime: number) => {
      const dt = Math.min(0.05, (currentTime - lastTime) / 1000);
      lastTime = currentTime;

      const s = stateRef.current;
      const keys = s.keys;
      const level = levelRef.current;
      const goal = goalRef.current;
      const currentGrid = gridRef.current;
      const stats = statsRef.current;

      if (!pausedRef.current && !s.isDead && !s.levelWon) {
        // Tick subsystem hit cooldowns, block flash timers, shake, and shockwaves
        (['body', 'engine', 'fuel', 'wing', 'cockpit'] as RocketSubsystem[]).forEach(sub => {
          if (s.partHitCooldowns[sub] > 0) {
            s.partHitCooldowns[sub] = Math.max(0, s.partHitCooldowns[sub] - dt);
          }
        });
        Object.keys(s.partFlashTimers).forEach(k => {
          s.partFlashTimers[k] -= dt;
          if (s.partFlashTimers[k] <= 0) delete s.partFlashTimers[k];
        });
        if (s.shakeTimer > 0) s.shakeTimer = Math.max(0, s.shakeTimer - dt);
        if (s.shipImpactFlash > 0) s.shipImpactFlash = Math.max(0, s.shipImpactFlash - dt);
        if (s.explosionFlash > 0) s.explosionFlash = Math.max(0, s.explosionFlash - dt);

        // If rocket is exploding: animate debris, shockwaves & particles, then open failure modal
        if (s.isExploding) {
          s.explosionTimer -= dt;
          for (let i = s.debris.length - 1; i >= 0; i--) {
            const d = s.debris[i];
            d.x += d.vx * dt;
            d.y += d.vy * dt;
            d.vy += 120 * dt;
            d.vx *= 1 - 0.6 * dt;
            d.angle += d.angVel * dt;
            d.life -= dt;
            if (d.life <= 0) s.debris.splice(i, 1);
          }
          for (let i = s.shockwaves.length - 1; i >= 0; i--) {
            const sw = s.shockwaves[i];
            sw.life -= dt;
            const prog = 1 - Math.max(0, sw.life / sw.maxLife);
            sw.radius = 12 + (sw.maxRadius - 12) * prog;
            if (sw.life <= 0) s.shockwaves.splice(i, 1);
          }
          for (let i = s.particles.length - 1; i >= 0; i--) {
            const pt = s.particles[i];
            pt.x += pt.vx * dt;
            pt.y += pt.vy * dt;
            if (pt.isSmoke) pt.size += 12 * dt;
            pt.life -= dt;
            if (pt.life <= 0) s.particles.splice(i, 1);
          }
          if (s.explosionTimer <= 0) {
            s.isExploding = false;
            s.isDead = true;
            metricsCallbackRef.current(
              s.cumulativeAltitudeBase + s.altitude,
              statsRef.current.totalThrust,
              false
            );
            setGameOver(true);
            setGameOverReason(s.explosionReason);
          }
        } else if (s.launchPhase === 'countdown') {
          // Handle Pre-Launch Countdown Sequence with 2D Ignition Fire & Smoke
          const prevSec = Math.ceil(s.countdownTimer);
          s.countdownTimer = Math.max(0, s.countdownTimer - dt);
          const nextSec = Math.ceil(s.countdownTimer);
          if (nextSec !== prevSec) {
            setCountdownDisplay(nextSec > 0 ? nextSec : 'PHÓNG!');
          }

          if (s.countdownTimer < 1.85) {
            s.smokeSpawnAcc += dt;
            if (s.smokeSpawnAcc >= 0.04) {
              s.smokeSpawnAcc = 0;
              spawnSmoke(s.shipX, s.shipY + 46, 220, 45, 13);
              spawnSmoke(s.shipX, s.shipY + 46, 180, 25, 11);
              if (s.countdownTimer < 1.1) {
                s.particles.push({
                  x: s.shipX + (Math.random() - 0.5) * 16,
                  y: s.shipY + 46,
                  vx: (Math.random() - 0.5) * 140,
                  vy: 80 + Math.random() * 80,
                  life: 0.35,
                  maxLife: 0.35,
                  color: Math.random() < 0.5 ? '#fb923c' : '#fde047',
                  size: 3 + Math.random() * 3
                });
              }
            }
          }

          for (let i = s.particles.length - 1; i >= 0; i--) {
            const pt = s.particles[i];
            pt.x += pt.vx * dt;
            pt.y += pt.vy * dt;
            if (pt.isSmoke) pt.size += 12 * dt;
            pt.life -= dt;
            if (pt.life <= 0) s.particles.splice(i, 1);
          }

          if (s.countdownTimer <= 0) {
            s.launchPhase = 'flying';
            s.liftoffTimer = 0.01;
            setCountdownDisplay('PHÓNG!');
            if (countdownTimeoutRef.current !== null) {
              window.clearTimeout(countdownTimeoutRef.current);
            }
            countdownTimeoutRef.current = window.setTimeout(() => {
              setCountdownDisplay(prev => (prev === 'PHÓNG!' ? null : prev));
              countdownTimeoutRef.current = null;
            }, 750);
          }
        } else {
          s.flightTime += dt;
          if (s.liftoffTimer > 0 && s.liftoffTimer < 3.0) {
            const prevLiftoff = s.liftoffTimer;
            s.liftoffTimer += dt;
            if (prevLiftoff < 0.75 && s.liftoffTimer >= 0.75) {
              setCountdownDisplay(prev => (prev === 'PHÓNG!' ? null : prev));
            }
          }

          // Compute live part performance modifiers
          const bodyHealth = s.partHealth.body;
          const engineHealth = s.partHealth.engine;
          const fuelHealth = s.partHealth.fuel;
          const wingHealth = stats.readiness.hasWing ? s.partHealth.wing : 60;
          const cockpitHealth = s.partHealth.cockpit;

          const isOutOfFuel = s.fuel <= 0;
          const engineStalled = engineHealth <= 15;
          const canMaintainThrust = !isOutOfFuel && !engineStalled;
          const thrustFactor = canMaintainThrust ? Math.max(0.25, engineHealth / 100) : 0;

          // Environmental & Boss debuff timers (wind, dust storm, frost chill, vortex pull)
          if (s.windTimer > 0) {
            s.windTimer = Math.max(0, s.windTimer - dt);
            if (s.windTimer <= 0) s.windForce = 0;
          }
          if (s.dustStormTimer > 0) s.dustStormTimer = Math.max(0, s.dustStormTimer - dt);
          if (s.frostDebuffTimer > 0) s.frostDebuffTimer = Math.max(0, s.frostDebuffTimer - dt);
          if (s.vortexPullTimer > 0) s.vortexPullTimer = Math.max(0, s.vortexPullTimer - dt);

          // Body, cockpit, wing & frost control authority
          const frostPenalty = s.frostDebuffTimer > 0 ? 0.62 : 1.0;
          const controlAuthority =
            (0.45 + 0.55 * (bodyHealth / 100)) *
            (0.45 + 0.55 * (cockpitHealth / 100)) *
            (0.5 + 0.5 * (wingHealth / 100)) *
            frostPenalty;

          const accel = stats.maneuverSpeed * controlAuthority * (canMaintainThrust ? (0.45 + 0.55 * thrustFactor) : 0.28);
          let targetVelX = 0;
          let targetVelY = 0;

          if (keys.a || keys.A || keys.ArrowLeft) targetVelX -= accel;
          if (keys.d || keys.D || keys.ArrowRight) targetVelX += accel;
          if (canMaintainThrust) {
            if (keys.w || keys.W || keys.ArrowUp) targetVelY -= accel;
            if (keys.s || keys.S || keys.ArrowDown) targetVelY += accel;
          }

          // Automatic upward liftoff surge right after 3-2-1 PHÓNG!
          if (canMaintainThrust && s.liftoffTimer > 0 && s.liftoffTimer < 0.85 && targetVelY === 0) {
            targetVelY = -180;
          }

          // Wing & Body instability drift + environmental wind push
          s.wingDriftPhase += dt * (2.2 + ((100 - wingHealth) / 100) * 3.5);
          const wingDamageRatio = (100 - wingHealth) / 100;
          const bodyDamageRatio = (100 - bodyHealth) / 100;
          const cockpitDamageRatio = (100 - cockpitHealth) / 100;

          const driftForceX =
            wingDamageRatio * 240 * Math.sin(s.wingDriftPhase) +
            cockpitDamageRatio * 90 * Math.cos(s.wingDriftPhase * 1.4) +
            s.windForce;

          if (!canMaintainThrust) {
            s.isFalling = true;
            s.fallReason = isOutOfFuel
              ? 'Hết nhiên liệu — động cơ ngừng tạo lực đẩy và tên lửa rơi xuống.'
              : 'Động cơ bị hư hỏng nghiêm trọng — ngừng hoạt động và rơi xuống.';
          }

          if (s.isFalling) {
            s.fallTimer += dt;
            // Smooth downward pull when fuel is empty or engine stalled
            targetVelY = Math.min(340, 120 + s.fallTimer * 130);
            targetVelX += driftForceX * 0.7;
          } else {
            targetVelX += driftForceX;
          }

          const responseRate = Math.max(3.5, 11 * controlAuthority);
          s.velX += (targetVelX - s.velX) * responseRate * dt;
          s.velY += (targetVelY - s.velY) * responseRate * dt;

          s.shipX += s.velX * dt;
          s.shipY += s.velY * dt;

          // Tight screen bounds computed from active (non-exploded) rocket geometry
          const rocketBounds = getRocketLocalBounds(currentGrid, s.explodedParts);
          const pad = 16;
          const minShipX = Math.max(40, pad - rocketBounds.minX);
          const maxShipX = Math.max(minShipX + 20, canvas.width - pad - rocketBounds.maxX);
          const minShipY = (s.boss?.active ? 165 : 70) - rocketBounds.minY;
          const maxShipY = Math.max(minShipY + 40, canvas.height - 64 - rocketBounds.maxY);

          if (s.shipX < minShipX) { s.shipX = minShipX; s.velX = 0; }
          if (s.shipX > maxShipX) { s.shipX = maxShipX; s.velX = 0; }
          if (s.shipY < minShipY) { s.shipY = minShipY; s.velY = 0; }

          if (s.isFalling && (s.shipY >= maxShipY + 20 || s.fallTimer >= 2.6)) {
            s.shipY = Math.min(maxShipY + 20, s.shipY);
            triggerRocketExplosion(s.fallReason || 'Tên lửa mất khả năng duy trì chuyến bay và rơi xuống.');
          } else if (s.shipY > maxShipY) {
            s.shipY = maxShipY;
            s.velY = 0;
          }

          const wobbleTilt =
            (bodyDamageRatio * 0.14 + wingDamageRatio * 0.18) *
            Math.sin(s.wingDriftPhase * 1.9);
          s.tilt = s.velX * 0.00028 + wobbleTilt;

          // Real-Time Fuel Consumption + Leak from Damaged Fuel Tank
          const isBoosting = canMaintainThrust && (keys.w || keys.W || keys.ArrowUp);
          const isBraking = canMaintainThrust && (keys.s || keys.S || keys.ArrowDown);
          if (s.fuel > 0) {
            const baseBurn = canMaintainThrust ? (isBoosting ? 0.38 : 0.16) : 0;
            const fuelDamageRatio = (100 - fuelHealth) / 100;
            const leakDrain = fuelDamageRatio * 1.4;
            s.fuel = Math.max(0, s.fuel - (baseBurn + leakDrain) * dt);
          }

          // Visual Fuel Leak Particles when fuel tank is damaged & fuel remains
          if (fuelHealth < 95 && s.fuel > 0) {
            s.leakSpawnAcc += dt;
            const leakInterval = Math.max(0.035, 0.16 - ((100 - fuelHealth) / 100) * 0.12);
            if (s.leakSpawnAcc >= leakInterval) {
              s.leakSpawnAcc = 0;
              const fuelBlocks = Object.entries(currentGrid).filter(
                ([, p]) => p && p.category === 'fuel'
              );
              if (fuelBlocks.length > 0) {
                const [fKey] = fuelBlocks[Math.floor(Math.random() * fuelBlocks.length)];
                const [rStr, cStr] = fKey.split('-');
                const lx = (parseInt(cStr, 10) - 4) * 24;
                const ly = (parseInt(rStr, 10) - 5) * 24;
                const cosT = Math.cos(s.tilt);
                const sinT = Math.sin(s.tilt);
                const fx = s.shipX + lx * cosT - ly * sinT;
                const fy = s.shipY + lx * sinT + ly * cosT;
                const side = Math.random() < 0.5 ? -1 : 1;
                s.particles.push({
                  x: fx + side * 8,
                  y: fy,
                  vx: side * (35 + Math.random() * 55),
                  vy: 95 + Math.random() * 90,
                  life: 0.42,
                  maxLife: 0.42,
                  color: Math.random() < 0.5 ? '#22d3ee' : '#38bdf8',
                  size: 2.2 + Math.random() * 2.2
                });
              }
            }
          }

          // Spawn 2D exhaust smoke & sparks only while engine has thrust
          if (canMaintainThrust) {
            s.smokeSpawnAcc += dt;
            const smokeInterval = s.liftoffTimer < 2.2 ? 0.035 : 0.065;
            if (s.smokeSpawnAcc >= smokeInterval) {
              s.smokeSpawnAcc = 0;
              const damagedSmoke = engineHealth < 60 ? '#475569' : undefined;
              spawnSmoke(
                s.shipX,
                s.shipY + 52,
                isBoosting ? 90 : 55,
                isBoosting ? 240 : 170,
                s.liftoffTimer < 1.8 ? 14 : 9,
                damagedSmoke
              );
              if (isBoosting || s.liftoffTimer < 1.8) {
                s.particles.push({
                  x: s.shipX + (Math.random() - 0.5) * 10,
                  y: s.shipY + 48,
                  vx: (Math.random() - 0.5) * 70,
                  vy: 180 + Math.random() * 140,
                  life: 0.25,
                  maxLife: 0.25,
                  color: Math.random() < 0.5 ? '#fb923c' : '#fef08a',
                  size: 2.5 + Math.random() * 2.5
                });
              }
            }
          }

          const twrBonus = Math.min(850, Math.max(120, stats.twr * 130));
          const forwardBoost = isBoosting ? 520 : isBraking ? -260 : 0;
          const rawClimbRate = s.boss?.active
            ? 560
            : Math.max(680, 920 + twrBonus + forwardBoost);
          const climbRate = canMaintainThrust
            ? Math.round(rawClimbRate * thrustFactor)
            : Math.round(-220 - s.fallTimer * 140);

          if (!s.boss?.active) {
            s.altitude = Math.max(0, Math.min(goal, s.altitude + climbRate * dt));
          }
          s.speed = canMaintainThrust
            ? Math.max(0, Math.round(climbRate + Math.hypot(s.velX, s.velY)))
            : Math.round(Math.hypot(s.velX, s.velY));
          if (s.speed > s.maxSpeed) {
            s.maxSpeed = s.speed;
          }

          // Sync critical warning banner state
          const nextWarning = isOutOfFuel
            ? 'HẾT NHIÊN LIỆU! Động cơ đã ngừng hoạt động!'
            : engineStalled
            ? 'ĐỘNG CƠ NGỪNG HOẠT ĐỘNG! Tên lửa đang rơi!'
            : s.frostDebuffTimer > 0
            ? 'Sóng băng Uranus: Giảm khả năng điều khiển tên lửa!'
            : fuelHealth < 60
            ? 'Cảnh báo: Bình nhiên liệu bị rò rỉ!'
            : null;
          setFlightWarningBanner(prev => (prev === nextWarning ? prev : nextWarning));

        // Precompute active world blocks for exact collision checks (excluding exploded parts)
        const worldBlocks = getRocketWorldBlocks(s.shipX, s.shipY, s.tilt, currentGrid, s.explodedParts);

        // Trigger Boss Encounter when reaching the Boss icon at the top of the map bar
        if (!s.boss && s.altitude >= goal) {
          const cfg = getBossConfig(planetIdRef.current);
          s.boss = {
            active: true,
            archetype: cfg.archetype,
            name: cfg.name,
            skillLabel: cfg.skillLabel,
            x: canvas.width / 2,
            y: -120,
            targetY: 132,
            vx: cfg.speed,
            hp: cfg.maxHp,
            maxHp: cfg.maxHp,
            radius: cfg.radius,
            phaseTimer: 0,
            attackCooldown: 1.5,
            restTimer: 0,
            attackBurstCount: 0,
            laserState: 'idle',
            laserX: canvas.width / 2,
            laserTimer: 0,
            dashState: 'idle',
            dashTimer: 0,
            dashDirX: 0,
            shieldActive: false,
            shieldTimer: 0,
            shieldCooldown: 3.5,
            spiralAngle: 0,
            hitFlash: 0,
            defeated: false,
            defeatTimer: 0
          };
          s.bombSpawnTimer = 0.7;
          setBossHud({
            active: true,
            name: cfg.name,
            skillLabel: cfg.skillLabel,
            hp: cfg.maxHp,
            maxHp: cfg.maxHp,
            archetype: cfg.archetype,
            shieldActive: false
          });
        }

        // Spawn Meteors (environment-appropriate frequency)
        const meteorRate = s.boss?.active ? 0.008 : (0.028 + level * 0.0035);
        if (Math.random() < meteorRate * (dt * 60)) {
          const mRadius = 17 + Math.random() * 14;
          const spawnX = Math.random() * Math.max(100, canvas.width - 140) + 70;
          const meteor = createMeteor(
            spawnX,
            -50,
            (Math.random() - 0.5) * (65 + level * 12),
            285 + level * 35 + Math.random() * 120,
            mRadius
          );
          if (planetIdRef.current === 'mercury') meteor.isMagma = true;
          if (planetIdRef.current === 'uranus' || planetIdRef.current === 'neptune') {
            meteor.isMagma = false;
          }
          s.meteors.push(meteor);
        }

        // Spawn Gold Coins
        if (Math.random() < 0.009 * (dt * 60)) {
          const coinX = Math.random() * Math.max(100, canvas.width - 140) + 70;
          s.coins.push({
            x: coinX,
            y: -30,
            radius: 13,
            value: Math.round((100 * level) * stats.goldMultiplier),
            vy: 200,
            pulse: Math.random() * Math.PI * 2
          });
        }

        // Update Mercury Heat Zones on flight lane
        for (let hi = s.heatZones.length - 1; hi >= 0; hi--) {
          const hz = s.heatZones[hi];
          if (hz.warningTimer > 0) {
            hz.warningTimer -= dt;
          } else {
            hz.activeTimer -= dt;
            const heatHit = findExactRocketBlockHit(
              s.shipX,
              s.shipY,
              s.tilt,
              currentGrid,
              rocketBounds,
              hz.x,
              hz.y,
              hz.radius * 0.85,
              s.explodedParts
            );
            if (heatHit) {
              applyPartImpact(
                heatHit.part.category,
                20,
                heatHit.contactX,
                heatHit.contactY,
                heatHit.key,
                0.42
              );
            }
            if (hz.activeTimer <= 0) {
              s.heatZones.splice(hi, 1);
            }
          }
        }

        // Boss Logic & 8 Planet-Unique Boss Skills (Attack + Rest Cycles)
        const boss = s.boss;
        if (boss && boss.active) {
          boss.phaseTimer += dt;
          if (boss.hitFlash > 0) boss.hitFlash = Math.max(0, boss.hitFlash - dt);

          if (boss.defeated) {
            boss.defeatTimer -= dt;
            if (Math.random() < 0.45) {
              spawnBurst(
                boss.x + (Math.random() - 0.5) * 90,
                boss.y + (Math.random() - 0.5) * 50,
                Math.random() < 0.5 ? '#fbbf24' : '#ef4444',
                6,
                250
              );
            }
            if (boss.defeatTimer <= 0) {
              s.levelWon = true;
              resetKeys();
              const defeatedId = planetIdRef.current;
              const nextPlanetId = getNextPlanetId(defeatedId);
              setTrophies(t => t + 1);
              metricsCallbackRef.current(
                s.cumulativeAltitudeBase + s.altitude,
                statsRef.current.totalThrust,
                true
              );
              completePlanetCallbackRef.current(defeatedId);
              setUnlockedNextPlanetName(nextPlanetId ? getPlanetById(nextPlanetId).name : null);
              setFinalStageCleared(!nextPlanetId);
              setChestModalOpen(true);
            }
          } else {
            // Entry slide
            if (boss.y < boss.targetY && boss.dashState === 'idle') {
              boss.y = Math.min(boss.targetY, boss.y + 180 * dt);
            }

            // Horizontal patrol when not firing beam or dashing
            if (boss.laserState === 'idle' && boss.dashState === 'idle') {
              boss.x += boss.vx * dt;
              const bossMargin = boss.radius + 55;
              if (boss.x < bossMargin) {
                boss.x = bossMargin;
                boss.vx = Math.abs(boss.vx);
              } else if (boss.x > canvas.width - bossMargin) {
                boss.x = canvas.width - bossMargin;
                boss.vx = -Math.abs(boss.vx);
              }
            }

            // Spawn Bomb Pickups so player can throw bombs at the Boss
            s.bombSpawnTimer -= dt;
            if (s.bombSpawnTimer <= 0 && s.bombPickups.length < 2) {
              s.bombSpawnTimer = 1.9 + Math.random() * 0.9;
              s.bombPickups.push({
                x: 80 + Math.random() * Math.max(120, canvas.width - 160),
                y: -30,
                vx: (Math.random() - 0.5) * 50,
                vy: 155,
                radius: 19,
                pulse: 0
              });
            }

            // Shield cycle for Earth Boss (Vệ thần hành tinh)
            if (boss.archetype === 'earth') {
              if (boss.shieldActive) {
                boss.shieldTimer -= dt;
                if (boss.shieldTimer <= 0) {
                  boss.shieldActive = false;
                  boss.shieldCooldown = 2.2;
                }
              } else {
                boss.shieldCooldown -= dt;
                if (boss.shieldCooldown <= 0) {
                  boss.shieldActive = true;
                  boss.shieldTimer = 3.6;
                }
              }
            }

            // Rest timer pause between attack waves
            if (boss.restTimer > 0) {
              boss.restTimer = Math.max(0, boss.restTimer - dt);
            } else {
              boss.attackCooldown -= dt;

              if (boss.archetype === 'mercury') {
                // 1. Sao Thủy: Quái vật dung nham — Fast 4-way Heat Orbs & Bigger Heat Zones
                if (boss.attackCooldown <= 0) {
                  boss.attackBurstCount += 1;
                  const aimAng = Math.atan2(s.shipY - boss.y, s.shipX - boss.x);
                  [-0.3, -0.1, 0.1, 0.3].forEach(off => {
                    s.bossProjectiles.push({
                      x: boss.x,
                      y: boss.y + 24,
                      vx: Math.cos(aimAng + off) * 335,
                      vy: Math.sin(aimAng + off) * 335,
                      radius: 8.5,
                      color: '#fb923c'
                    });
                  });
                  if (boss.attackBurstCount % 2 === 0 && s.heatZones.length < 3) {
                    s.heatZones.push({
                      x: Math.max(90, Math.min(canvas.width - 90, s.shipX + (Math.random() - 0.5) * 100)),
                      y: Math.max(240, Math.min(canvas.height - 130, s.shipY + (Math.random() - 0.5) * 50)),
                      radius: 62,
                      warningTimer: 0.75,
                      activeTimer: 2.8
                    });
                  }
                  if (boss.attackBurstCount >= 4) {
                    boss.attackBurstCount = 0;
                    boss.restTimer = 1.05;
                    boss.attackCooldown = 0.55;
                  } else {
                    boss.attackCooldown = 1.05;
                  }
                }
              } else if (boss.archetype === 'venus') {
                // 2. Sao Kim: Rồng bão Venus — Fierce Wind Gusts + 4 Fast Toxic Clouds
                if (boss.attackCooldown <= 0) {
                  boss.attackBurstCount += 1;
                  const dir = boss.attackBurstCount % 2 === 0 ? 1 : -1;
                  s.windForce = dir * 275;
                  s.windTimer = 2.5;

                  [-1.5, -0.5, 0.5, 1.5].forEach(k => {
                    s.bossProjectiles.push({
                      x: boss.x + k * 46,
                      y: boss.y + 24,
                      vx: k * 56 + dir * 45,
                      vy: 325,
                      radius: 14,
                      color: '#a3e635',
                      waveAmp: 72,
                      wavePhase: k * 1.3,
                      age: 0,
                      kind: 'toxic_cloud'
                    });
                  });
                  if (boss.attackBurstCount >= 4) {
                    boss.attackBurstCount = 0;
                    boss.restTimer = 0.85;
                    boss.attackCooldown = 0.45;
                  } else {
                    boss.attackCooldown = 0.85;
                  }
                }
              } else if (boss.archetype === 'earth') {
                // 3. Trái Đất: Vệ thần hành tinh — Reinforced Energy Shield + 5-way Bolts + Dual Meteor Summon
                if (boss.attackCooldown <= 0) {
                  boss.attackBurstCount += 1;
                  const aimAng = Math.atan2(s.shipY - boss.y, s.shipX - boss.x);
                  [-0.36, -0.18, 0, 0.18, 0.36].forEach(off => {
                    s.bossProjectiles.push({
                      x: boss.x,
                      y: boss.y + 20,
                      vx: Math.cos(aimAng + off) * 395,
                      vy: Math.sin(aimAng + off) * 395,
                      radius: 8,
                      color: '#38bdf8'
                    });
                  });
                  s.meteors.push(
                    createMeteor(
                      Math.max(80, Math.min(canvas.width - 80, s.shipX + (Math.random() - 0.5) * 85)),
                      -40,
                      (Math.random() - 0.5) * 65,
                      425,
                      22
                    )
                  );
                  s.meteors.push(
                    createMeteor(
                      Math.max(80, Math.min(canvas.width - 80, s.shipX + (Math.random() < 0.5 ? -125 : 125))),
                      -70,
                      (Math.random() - 0.5) * 85,
                      410,
                      20
                    )
                  );
                  if (boss.attackBurstCount >= 4) {
                    boss.attackBurstCount = 0;
                    boss.restTimer = 0.9;
                    boss.attackCooldown = 0.5;
                  } else {
                    boss.attackCooldown = 0.88;
                  }
                }
              } else if (boss.archetype === 'mars') {
                // 4. Sao Hỏa: Người máy sao Hỏa — Fast Tracking Energy Beam + 7-way Volley + Dust Storm
                if (boss.laserState === 'idle' && boss.attackCooldown <= 0) {
                  boss.attackBurstCount += 1;
                  if (boss.attackBurstCount % 2 === 1) {
                    boss.laserState = 'warning';
                    boss.laserX = boss.x;
                    boss.laserTimer = 0.72;
                  } else {
                    s.dustStormTimer = 2.6;
                    s.windForce = (Math.random() < 0.5 ? -1 : 1) * 185;
                    s.windTimer = 2.4;
                    for (let k = -3; k <= 3; k++) {
                      s.bossProjectiles.push({
                        x: boss.x + k * 24,
                        y: boss.y + 24,
                        vx: k * 58,
                        vy: 365,
                        radius: 8.5,
                        color: '#f87171'
                      });
                    }
                    boss.attackCooldown = 0.9;
                    if (boss.attackBurstCount >= 4) {
                      boss.attackBurstCount = 0;
                      boss.restTimer = 1.0;
                    }
                  }
                } else if (boss.laserState === 'warning') {
                  boss.laserTimer -= dt;
                  boss.laserX += (s.shipX - boss.laserX) * 3.0 * dt;
                  if (boss.laserTimer <= 0) {
                    boss.laserState = 'firing';
                    boss.laserTimer = 0.95;
                  }
                } else if (boss.laserState === 'firing') {
                  boss.laserTimer -= dt;
                  const laserHitBlock = worldBlocks.find(
                    b => Math.abs(b.bx - boss.laserX) < 27 && b.by > boss.y
                  );
                  if (laserHitBlock) {
                    applyPartImpact(
                      laserHitBlock.part.category,
                      22,
                      laserHitBlock.bx,
                      laserHitBlock.by,
                      laserHitBlock.key,
                      0.35
                    );
                  }
                  if (boss.laserTimer <= 0) {
                    boss.laserState = 'idle';
                    boss.attackCooldown = 0.95;
                  }
                }
              } else if (boss.archetype === 'jupiter') {
                // 5. Sao Mộc: Vua bão Jupiter — Strong Cyclone Vortex Pull + 8-way Spiral Jets
                if (s.vortexPullTimer > 0) {
                  const pullDx = boss.x - s.shipX;
                  const pullDy = boss.y - s.shipY;
                  const pullDist = Math.max(85, Math.hypot(pullDx, pullDy));
                  s.shipX = Math.max(minShipX, Math.min(maxShipX, s.shipX + (pullDx / pullDist) * 155 * dt));
                  s.shipY = Math.max(minShipY, Math.min(maxShipY, s.shipY + (pullDy / pullDist) * 95 * dt));
                }

                if (boss.attackCooldown <= 0) {
                  boss.attackBurstCount += 1;
                  boss.spiralAngle += 0.58;
                  if (boss.attackBurstCount >= 2) {
                    s.vortexPullTimer = 2.5;
                  }
                  for (let k = 0; k < 8; k++) {
                    const ang = boss.spiralAngle + (k * Math.PI * 2) / 8;
                    s.bossProjectiles.push({
                      x: boss.x,
                      y: boss.y,
                      vx: Math.cos(ang) * 310,
                      vy: Math.sin(ang) * 310,
                      radius: 8.5,
                      color: k % 2 === 0 ? '#fb923c' : '#fef08a'
                    });
                  }
                  if (boss.attackBurstCount >= 5) {
                    boss.attackBurstCount = 0;
                    boss.restTimer = 0.95;
                    boss.attackCooldown = 0.5;
                  } else {
                    boss.attackCooldown = 0.72;
                  }
                }
              } else if (boss.archetype === 'saturn') {
                // 6. Sao Thổ: Hộ vệ vành đai — 10-Stone Rings + 3-Meteor Rain
                if (boss.attackCooldown <= 0) {
                  boss.attackBurstCount += 1;
                  for (let k = 0; k < 10; k++) {
                    const ang = boss.phaseTimer + (k * Math.PI * 2) / 10;
                    s.bossProjectiles.push({
                      x: boss.x + Math.cos(ang) * 48,
                      y: boss.y + Math.sin(ang) * 20,
                      vx: Math.cos(ang) * 265,
                      vy: Math.max(150, Math.sin(ang) * 210 + 215),
                      radius: 9.5,
                      color: '#fde68a',
                      kind: 'stone'
                    });
                  }
                  if (boss.attackBurstCount % 2 === 0) {
                    for (let r = 0; r < 3; r++) {
                      s.meteors.push(
                        createMeteor(
                          70 + Math.random() * Math.max(120, canvas.width - 140),
                          -40 - r * 35,
                          (Math.random() - 0.5) * 60,
                          420,
                          22
                        )
                      );
                    }
                  }
                  if (boss.attackBurstCount >= 4) {
                    boss.attackBurstCount = 0;
                    boss.restTimer = 1.0;
                    boss.attackCooldown = 0.5;
                  } else {
                    boss.attackCooldown = 0.92;
                  }
                }
              } else if (boss.archetype === 'uranus') {
                // 7. Sao Thiên Vương: Băng thần Uranus — 5-way Frost Waves + Control Chill + Ice Meteors
                if (boss.attackCooldown <= 0) {
                  boss.attackBurstCount += 1;
                  const aimAng = Math.atan2(s.shipY - boss.y, s.shipX - boss.x);
                  [-0.42, -0.21, 0, 0.21, 0.42].forEach(off => {
                    s.bossProjectiles.push({
                      x: boss.x,
                      y: boss.y + 20,
                      vx: Math.cos(aimAng + off) * 385,
                      vy: Math.sin(aimAng + off) * 385,
                      radius: 9.5,
                      color: '#67e8f9',
                      kind: 'frost_wave'
                    });
                  });
                  if (boss.attackBurstCount % 2 === 0) {
                    const iceMeteor = createMeteor(
                      Math.max(80, Math.min(canvas.width - 80, s.shipX + (Math.random() - 0.5) * 110)),
                      -40,
                      (Math.random() - 0.5) * 55,
                      420,
                      21
                    );
                    iceMeteor.isMagma = false;
                    s.meteors.push(iceMeteor);
                  }
                  if (boss.attackBurstCount >= 4) {
                    boss.attackBurstCount = 0;
                    boss.restTimer = 0.95;
                    boss.attackCooldown = 0.5;
                  } else {
                    boss.attackCooldown = 0.85;
                  }
                }
              } else {
                // 8. Sao Hải Vương (Final Boss): Chúa tể đại dương không gian — Super Storm Wind + Fast Beam + 7 Ice Shards
                if (boss.laserState === 'idle' && boss.attackCooldown <= 0) {
                  boss.attackBurstCount += 1;
                  s.windForce = (boss.attackBurstCount % 2 === 0 ? 1 : -1) * 210;
                  s.windTimer = 2.2;

                  if (boss.attackBurstCount === 3) {
                    boss.laserState = 'warning';
                    boss.laserX = boss.x;
                    boss.laserTimer = 0.68;
                  } else {
                    boss.spiralAngle += 0.48;
                    for (let k = -3; k <= 3; k++) {
                      const aim = Math.atan2(s.shipY - boss.y, s.shipX - boss.x) + k * 0.16;
                      s.bossProjectiles.push({
                        x: boss.x,
                        y: boss.y + 22,
                        vx: Math.cos(aim) * 400,
                        vy: Math.sin(aim) * 400,
                        radius: 8.5,
                        color: k % 2 === 0 ? '#60a5fa' : '#a5f3fc',
                        kind: 'ice_shard'
                      });
                    }
                    if (boss.attackBurstCount >= 5) {
                      boss.attackBurstCount = 0;
                      boss.restTimer = 0.9;
                      boss.attackCooldown = 0.45;
                    } else {
                      boss.attackCooldown = 0.75;
                    }
                  }
                } else if (boss.laserState === 'warning') {
                  boss.laserTimer -= dt;
                  boss.laserX += (s.shipX - boss.laserX) * 3.2 * dt;
                  if (boss.laserTimer <= 0) {
                    boss.laserState = 'firing';
                    boss.laserTimer = 0.95;
                  }
                } else if (boss.laserState === 'firing') {
                  boss.laserTimer -= dt;
                  const laserHitBlock = worldBlocks.find(
                    b => Math.abs(b.bx - boss.laserX) < 28 && b.by > boss.y
                  );
                  if (laserHitBlock) {
                    applyPartImpact(
                      laserHitBlock.part.category,
                      24,
                      laserHitBlock.bx,
                      laserHitBlock.by,
                      laserHitBlock.key,
                      0.34
                    );
                  }
                  if (boss.laserTimer <= 0) {
                    boss.laserState = 'idle';
                    boss.attackBurstCount = 0;
                    boss.restTimer = 0.9;
                    boss.attackCooldown = 0.5;
                  }
                }
              }
            }
          }
        }

        // Update Bomb Pickups & Launch Bomb when collected (using exact rocket block hitboxes)
        for (let i = s.bombPickups.length - 1; i >= 0; i--) {
          const b = s.bombPickups[i];
          b.x += b.vx * dt;
          b.y += b.vy * dt;
          b.pulse += dt * 6;
          if (b.x < 50 || b.x > canvas.width - 50) b.vx *= -1;

          const pickupHit = findExactRocketBlockHit(
            s.shipX,
            s.shipY,
            s.tilt,
            currentGrid,
            rocketBounds,
            b.x,
            b.y,
            b.radius + 10,
            s.explodedParts
          );
          if (pickupHit) {
            s.bombPickups.splice(i, 1);
            s.activeBombs.push({
              x: s.shipX,
              y: s.shipY + rocketBounds.minY - 8,
              vx: 0,
              vy: -520,
              damage: stats.bombDamage,
              trail: []
            });
            s.floatingTexts.push({
              x: s.shipX,
              y: s.shipY + rocketBounds.minY - 16,
              text: 'Ném Bom!',
              color: '#fbbf24',
              life: 0.75
            });
          } else if (b.y > canvas.height + 50) {
            s.bombPickups.splice(i, 1);
          }
        }

        // Update Thrown Bombs flying into the Boss
        for (let i = s.activeBombs.length - 1; i >= 0; i--) {
          const ab = s.activeBombs[i];
          ab.trail.push({ x: ab.x, y: ab.y });
          if (ab.trail.length > 10) ab.trail.shift();

          if (boss && boss.active && !boss.defeated) {
            const dx = boss.x - ab.x;
            const dy = boss.y - ab.y;
            const dist = Math.max(1, Math.hypot(dx, dy));
            const speed = 780;
            ab.vx = (dx / dist) * speed;
            ab.vy = (dy / dist) * speed;
            ab.x += ab.vx * dt;
            ab.y += ab.vy * dt;

            if (dist < boss.radius + 16) {
              const effectiveDamage = boss.shieldActive
                ? Math.max(25, Math.round(ab.damage * 0.25))
                : ab.damage;
              boss.hp = Math.max(0, boss.hp - effectiveDamage);
              boss.hitFlash = 0.22;
              spawnBurst(ab.x, ab.y, boss.shieldActive ? '#38bdf8' : '#f97316', 22, 300);
              spawnBurst(ab.x, ab.y, '#fef08a', 10, 180);
              s.floatingTexts.push({
                x: boss.x + (Math.random() - 0.5) * 40,
                y: boss.y + 10,
                text: boss.shieldActive ? `-${effectiveDamage} (Lá Chắn)` : `-${effectiveDamage}`,
                color: boss.shieldActive ? '#38bdf8' : '#fb923c',
                life: 0.95
              });
              s.activeBombs.splice(i, 1);

              if (boss.hp <= 0) {
                boss.defeated = true;
                boss.defeatTimer = 1.1;
                boss.laserState = 'idle';
                boss.dashState = 'idle';
                boss.shieldActive = false;
                s.windForce = 0;
                s.windTimer = 0;
                s.vortexPullTimer = 0;
                s.heatZones = [];
                s.bossProjectiles = [];
                spawnBurst(boss.x, boss.y, '#fbbf24', 45, 360);
              }
            }
          } else {
            ab.y -= 600 * dt;
            if (ab.y < -50) s.activeBombs.splice(i, 1);
          }
        }

        // Update Boss Projectiles & Exact Block-Shape Collision
        for (let i = s.bossProjectiles.length - 1; i >= 0; i--) {
          const p = s.bossProjectiles[i];
          p.age = (p.age || 0) + dt;
          const waveVx = p.waveAmp ? Math.cos(p.age * 5 + (p.wavePhase || 0)) * p.waveAmp : 0;
          p.x += (p.vx + waveVx) * dt;
          p.y += p.vy * dt;

          const hitBlock = findExactRocketBlockHit(
            s.shipX,
            s.shipY,
            s.tilt,
            currentGrid,
            rocketBounds,
            p.x,
            p.y,
            p.radius * 0.88,
            s.explodedParts
          );
          if (hitBlock) {
            s.bossProjectiles.splice(i, 1);
            if (p.kind === 'frost_wave' || p.kind === 'ice_shard') {
              s.frostDebuffTimer = 3.0;
            }
            applyPartImpact(hitBlock.part.category, 21, hitBlock.contactX, hitBlock.contactY, hitBlock.key, 0);
            continue;
          }
          if (p.y > canvas.height + 40 || p.y < -40 || p.x < -40 || p.x > canvas.width + 40) {
            s.bossProjectiles.splice(i, 1);
          }
        }

        // Meteor Exact Block-Shape Collision (handles consecutive meteors without dropping hits)
        for (let mIdx = s.meteors.length - 1; mIdx >= 0; mIdx--) {
          const m = s.meteors[mIdx];
          const hitBlock = findExactRocketBlockHit(
            s.shipX,
            s.shipY,
            s.tilt,
            currentGrid,
            rocketBounds,
            m.x,
            m.y,
            m.radius * 0.85,
            s.explodedParts
          );
          if (hitBlock) {
            const meteorDamage = Math.round(22 + Math.max(0, m.radius - 16) * 0.85);
            s.meteors.splice(mIdx, 1);
            applyPartImpact(hitBlock.part.category, meteorDamage, hitBlock.contactX, hitBlock.contactY, hitBlock.key, 0);
            continue;
          }
        }

        for (let i = s.meteors.length - 1; i >= 0; i--) {
          const m = s.meteors[i];
          m.x += m.vx * dt;
          m.y += m.vy * dt;
          m.rotation += m.rotSpeed * dt;
          m.warningTimer -= dt;
          if (m.y > canvas.height + 60 || m.x < -80 || m.x > canvas.width + 80) {
            s.meteors.splice(i, 1);
          }
        }

        // Gold Coins Exact Block Pickup
        for (let i = s.coins.length - 1; i >= 0; i--) {
          const c = s.coins[i];
          c.y += c.vy * dt;
          c.pulse += dt * 4;

          const collected = Boolean(
            findExactRocketBlockHit(
              s.shipX,
              s.shipY,
              s.tilt,
              currentGrid,
              rocketBounds,
              c.x,
              c.y,
              c.radius + 6,
              s.explodedParts
            )
          );

          if (collected) {
            setGold(g => g + c.value);
            s.floatingTexts.push({
              x: c.x,
              y: c.y,
              text: `+${c.value}`,
              color: '#fbbf24',
              life: 0.7
            });
            s.coins.splice(i, 1);
          } else if (c.y > canvas.height + 50) {
            s.coins.splice(i, 1);
          }
        }

        // Localized Subsystem Explosion Debris, Shockwaves, Particles & Floating Texts
        for (let i = s.debris.length - 1; i >= 0; i--) {
          const d = s.debris[i];
          d.x += d.vx * dt;
          d.y += d.vy * dt;
          d.vy += 120 * dt;
          d.vx *= 1 - 0.6 * dt;
          d.angle += d.angVel * dt;
          d.life -= dt;
          if (d.life <= 0) s.debris.splice(i, 1);
        }
        for (let i = s.shockwaves.length - 1; i >= 0; i--) {
          const sw = s.shockwaves[i];
          sw.life -= dt;
          const prog = 1 - Math.max(0, sw.life / sw.maxLife);
          sw.radius = 10 + (sw.maxRadius - 10) * prog;
          if (sw.life <= 0) s.shockwaves.splice(i, 1);
        }
        for (let i = s.particles.length - 1; i >= 0; i--) {
          const pt = s.particles[i];
          pt.x += pt.vx * dt;
          pt.y += pt.vy * dt;
          if (pt.isSmoke) pt.size += 10 * dt;
          pt.life -= dt;
          if (pt.life <= 0) s.particles.splice(i, 1);
        }
        for (let i = s.floatingTexts.length - 1; i >= 0; i--) {
          const ft = s.floatingTexts[i];
          ft.y -= 45 * dt;
          ft.life -= dt;
          if (ft.life <= 0) s.floatingTexts.splice(i, 1);
        }

        hudSyncTimer += dt;
        if (hudSyncTimer >= 0.06 || s.isDead || s.levelWon) {
          hudSyncTimer = 0;
          const absAlt = s.cumulativeAltitudeBase + s.altitude;
          const fuelPct = Math.round((s.fuel / Math.max(1, s.maxFuel)) * 100);
          setTotalAltitudeHud(absAlt);
          setSpeedHud(Math.round(s.speed));
          setMaxSpeedReached(Math.round(s.maxSpeed));
          setFuelHudPct(fuelPct);
          setFlightTimeHud(s.flightTime);
          setFrostActiveHud(s.frostDebuffTimer > 0);
          setWindActiveHud(Math.round(s.windForce));

          if (s.boss) {
            setBossHud({
              active: s.boss.active,
              name: s.boss.name,
              skillLabel: s.boss.skillLabel,
              hp: s.boss.hp,
              maxHp: s.boss.maxHp,
              archetype: s.boss.archetype,
              shieldActive: s.boss.shieldActive
            });
          }
          setTelemetry(prev => ({
            ...prev,
            altitude: s.altitude,
            speed: s.speed,
            verticalSpeed: climbRate,
            fuelRemaining: fuelPct,
            totalFuelTons: s.fuel,
            apoapsis: absAlt + 20000,
            status: absAlt > 70000 ? 'suborbital' : 'launching'
          }));
        }
        }
      }

      // ================= RENDERING =================
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      ctx.save();
      if (s.shakeTimer > 0 && !pausedRef.current) {
        const sx = (Math.random() - 0.5) * 2 * s.shakeIntensity;
        const sy = (Math.random() - 0.5) * 2 * s.shakeIntensity;
        ctx.translate(sx, sy);
      }

      const activePlanetCfg = getPlanetById(planetIdRef.current);
      renderPlanetBackdrop(
        ctx,
        canvas.width,
        canvas.height,
        planetIdRef.current as PlanetStageId,
        s.altitude,
        currentTime,
        s.launchPhase === 'countdown',
        activePlanetCfg.skyColors || ['#020617', '#090d16', '#0f172a']
      );

      // 2D Launchpad & Release Clamps during countdown and early liftoff
      if (s.launchPhase === 'countdown' || s.liftoffTimer < 2.2) {
        const padDropY = s.launchPhase === 'countdown' ? 0 : s.liftoffTimer * 360;
        const padBaseY = canvas.height * 0.78 + 56 + padDropY;
        if (padBaseY < canvas.height + 160) {
          ctx.save();
          // Concrete pad ground
          ctx.fillStyle = '#1e293b';
          ctx.fillRect(0, padBaseY, canvas.width, canvas.height - padBaseY + 120);
          ctx.fillStyle = '#334155';
          ctx.fillRect(canvas.width / 2 - 140, padBaseY - 10, 280, 12);
          // Launch Tower on left
          ctx.fillStyle = '#475569';
          ctx.fillRect(canvas.width / 2 - 96, padBaseY - 190, 18, 180);
          ctx.strokeStyle = '#94a3b8';
          ctx.lineWidth = 2;
          ctx.strokeRect(canvas.width / 2 - 96, padBaseY - 190, 18, 180);
          // Release arm
          const armRetract = s.launchPhase === 'countdown' ? 0 : Math.min(36, s.liftoffTimer * 90);
          ctx.fillStyle = '#f59e0b';
          ctx.fillRect(canvas.width / 2 - 78 - armRetract, padBaseY - 110, 52, 8);
          ctx.restore();
        }
      }

      // Environmental Hazards Overlay: Mercury Heat Zones
      s.heatZones.forEach(hz => {
        ctx.save();
        if (hz.warningTimer > 0) {
          const pulse = 0.55 + Math.sin(currentTime * 0.02) * 0.3;
          ctx.strokeStyle = `rgba(251, 146, 60, ${pulse})`;
          ctx.setLineDash([8, 6]);
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(hz.x, hz.y, hz.radius, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.fillStyle = 'rgba(249, 115, 22, 0.14)';
          ctx.fill();
        } else {
          const magmaGrad = ctx.createRadialGradient(hz.x, hz.y, 8, hz.x, hz.y, hz.radius);
          magmaGrad.addColorStop(0, 'rgba(254, 240, 138, 0.55)');
          magmaGrad.addColorStop(0.55, 'rgba(249, 115, 22, 0.42)');
          magmaGrad.addColorStop(1, 'rgba(220, 38, 38, 0.08)');
          ctx.fillStyle = magmaGrad;
          ctx.beginPath();
          ctx.arc(hz.x, hz.y, hz.radius, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = 'rgba(251, 146, 60, 0.85)';
          ctx.lineWidth = 2.5;
          ctx.stroke();
        }
        ctx.restore();
      });

      // Environmental Hazards Overlay: Wind / Dust Storm / Vortex / Frost
      if (Math.abs(s.windForce) > 5) {
        ctx.save();
        const windColor =
          planetIdRef.current === 'venus'
            ? 'rgba(250, 204, 21, 0.28)'
            : planetIdRef.current === 'mars'
              ? 'rgba(248, 113, 113, 0.3)'
              : 'rgba(96, 165, 250, 0.3)';
        ctx.strokeStyle = windColor;
        ctx.lineWidth = 2;
        const dir = s.windForce > 0 ? 1 : -1;
        for (let wi = 0; wi < 16; wi++) {
          const wy = (wi * 53 + 24) % Math.max(1, canvas.height);
          const wx = (((wi * 127 + currentTime * 0.45 * dir) % canvas.width) + canvas.width) % canvas.width;
          ctx.beginPath();
          ctx.moveTo(wx, wy);
          ctx.lineTo(wx + dir * 48, wy + 4);
          ctx.stroke();
        }
        ctx.restore();
      }

      if (s.dustStormTimer > 0) {
        ctx.save();
        ctx.fillStyle = 'rgba(127, 29, 29, 0.16)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.restore();
      }

      if (s.vortexPullTimer > 0 && s.boss && s.boss.active && !s.boss.defeated) {
        ctx.save();
        ctx.translate(s.boss.x, s.boss.y);
        ctx.rotate(currentTime * 0.004);
        for (let r = 1; r <= 3; r++) {
          ctx.strokeStyle = `rgba(251, 146, 60, ${0.42 - r * 0.09})`;
          ctx.lineWidth = 3;
          ctx.setLineDash([28, 18]);
          ctx.beginPath();
          ctx.arc(0, 0, 90 + r * 65, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();
      }

      if (s.frostDebuffTimer > 0) {
        ctx.save();
        ctx.strokeStyle = 'rgba(103, 232, 249, 0.45)';
        ctx.lineWidth = 8;
        ctx.strokeRect(4, 4, canvas.width - 8, canvas.height - 8);
        ctx.restore();
      }

      // Render Boss Laser Beam (Telegraph / Firing)
      if (s.boss && s.boss.active && !s.boss.defeated && s.boss.laserState !== 'idle') {
        const lx = s.boss.laserX;
        if (s.boss.laserState === 'warning') {
          ctx.save();
          ctx.strokeStyle = 'rgba(239, 68, 68, 0.75)';
          ctx.setLineDash([10, 8]);
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(lx, s.boss.y + 30);
          ctx.lineTo(lx, canvas.height);
          ctx.stroke();
          ctx.restore();
        } else if (s.boss.laserState === 'firing') {
          ctx.save();
          const beamColor =
            s.boss.archetype === 'neptune' ? 'rgba(56, 189, 248, 0.85)' : 'rgba(239, 68, 68, 0.85)';
          const beamGrad = ctx.createLinearGradient(lx - 26, 0, lx + 26, 0);
          beamGrad.addColorStop(0, 'rgba(0, 0, 0, 0)');
          beamGrad.addColorStop(0.3, beamColor);
          beamGrad.addColorStop(0.5, '#ffffff');
          beamGrad.addColorStop(0.7, beamColor);
          beamGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = beamGrad;
          ctx.fillRect(lx - 28, s.boss.y + 20, 56, canvas.height);
          ctx.restore();
        }
      }

      // Render Planet Boss Sprite
      if (s.boss && s.boss.active && !s.boss.defeated) {
        const b = s.boss;
        renderPlanetBossSprite(
          ctx,
          b.archetype,
          b.x,
          b.y,
          b.radius,
          b.phaseTimer,
          b.hitFlash,
          b.shieldActive,
          b.dashState === 'telegraph',
          b.dashDirX,
          canvas.height
        );
      }

      // Render Upgraded Aerospace Rocket (hidden once exploded into debris)
      if (!s.isExploding && !s.isDead) {
      ctx.save();
      ctx.translate(s.shipX, s.shipY);
      ctx.rotate(s.tilt);

      const cellSize = 24;
      const centerR = 5;
      const centerC = 4;
      const gridEntries = Object.entries(currentGrid);

      // 1. Per-Engine Animated Mach-Diamond Exhaust Plumes (suppressed when fuel empty or engine stalled)
      const hasFlameThrust = s.fuel > 0 && s.partHealth.engine > 15;
      if (hasFlameThrust && (s.launchPhase === 'flying' || s.countdownTimer <= 1.25)) {
        const isBoosting = keys.w || keys.W || keys.ArrowUp;
        const isBraking = keys.s || keys.S || keys.ArrowDown;
        const healthScale = s.launchPhase === 'countdown' ? 1 : Math.max(0.3, s.partHealth.engine / 100);
        const boostMult = (s.launchPhase === 'countdown'
          ? 0.85
          : isBoosting ? 1.45 : isBraking ? 0.7 : 1.0) * healthScale;

        const engineEntries = gridEntries.filter(([, part]) => part && part.category === 'engine');
        const plumeAnchors: { x: number; y: number; shapeType: string }[] = [];

        if (engineEntries.length > 0) {
          engineEntries.forEach(([key, part]) => {
            if (!part) return;
            const [rStr, cStr] = key.split('-');
            plumeAnchors.push({
              x: (parseInt(cStr, 10) - centerC) * cellSize,
              y: (parseInt(rStr, 10) - centerR) * cellSize + cellSize * 0.56,
              shapeType: part.shapeType
            });
          });
        } else {
          let maxRowOffset = 0;
          gridEntries.forEach(([key, part]) => {
            if (!part) return;
            const r = parseInt(key.split('-')[0], 10);
            if (r - centerR > maxRowOffset) maxRowOffset = r - centerR;
          });
          plumeAnchors.push({
            x: 0,
            y: maxRowOffset * cellSize + cellSize * 0.55,
            shapeType: 'engine'
          });
        }

        plumeAnchors.forEach(anchor => {
          const isPlasma = anchor.shapeType === 'engine_plasma' || anchor.shapeType === 'engine_cryo';
          const isWarp = anchor.shapeType === 'engine_warp' || anchor.shapeType === 'engine_singularity';
          const outerColor = isWarp ? 'rgba(168, 85, 247, 0.85)' : isPlasma ? 'rgba(6, 182, 212, 0.85)' : 'rgba(249, 115, 22, 0.9)';
          const midColor = isWarp ? '#e879f9' : isPlasma ? '#67e8f9' : '#facc15';
          const flameLen = (26 + Math.random() * 10) * boostMult;

          ctx.save();
          ctx.translate(anchor.x, anchor.y);

          // Outer glow plume
          const plumeGrad = ctx.createLinearGradient(0, 0, 0, flameLen);
          plumeGrad.addColorStop(0, '#ffffff');
          plumeGrad.addColorStop(0.28, midColor);
          plumeGrad.addColorStop(0.7, outerColor);
          plumeGrad.addColorStop(1, 'transparent');

          ctx.fillStyle = plumeGrad;
          ctx.beginPath();
          ctx.moveTo(-7.5, 0);
          ctx.quadraticCurveTo(-5, flameLen * 0.55, 0, flameLen);
          ctx.quadraticCurveTo(5, flameLen * 0.55, 7.5, 0);
          ctx.closePath();
          ctx.fill();

          // Inner Mach diamond shock core
          ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
          ctx.beginPath();
          ctx.moveTo(0, 1);
          ctx.lineTo(3.5, flameLen * 0.28);
          ctx.lineTo(0, flameLen * 0.55);
          ctx.lineTo(-3.5, flameLen * 0.28);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        });
      }

      if (s.shipImpactFlash > 0) {
        ctx.save();
        const flashGlow = ctx.createRadialGradient(0, 0, 10, 0, 0, 74);
        flashGlow.addColorStop(0, 'rgba(254, 240, 138, 0.45)');
        flashGlow.addColorStop(0.6, 'rgba(249, 115, 22, 0.25)');
        flashGlow.addColorStop(1, 'transparent');
        ctx.fillStyle = flashGlow;
        ctx.beginPath();
        ctx.arc(0, 0, 74, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 2. Render Each Active (Non-Exploded) Aerospace Part with 3D Cylindrical Shading & True Geometry
      const half = cellSize / 2;
      gridEntries.forEach(([key, part]) => {
        if (!part || s.explodedParts.has(part.category)) return;
        const [rStr, cStr] = key.split('-');
        const r = parseInt(rStr, 10);
        const c = parseInt(cStr, 10);
        const offsetX = (c - centerC) * cellSize;
        const offsetY = (r - centerR) * cellSize;
        const shape = part.shapeType;
        const baseColor = part.color || '#cbd5e1';

        ctx.save();
        ctx.translate(offsetX, offsetY);

        // Helper cylindrical horizontal gradient
        const cylGrad = ctx.createLinearGradient(-half, 0, half, 0);
        cylGrad.addColorStop(0, '#0f172a');
        cylGrad.addColorStop(0.22, baseColor);
        cylGrad.addColorStop(0.45, '#f8fafc');
        cylGrad.addColorStop(0.75, baseColor);
        cylGrad.addColorStop(1, '#1e293b');

        if (
          shape === 'nose' ||
          shape === 'nose_laser' ||
          shape === 'nose_stealth' ||
          shape === 'nose_solar' ||
          shape === 'nose_antimatter'
        ) {
          // Tapered aerodynamic nose cone
          ctx.beginPath();
          if (shape === 'nose_stealth') {
            ctx.moveTo(0, -half - 3);
            ctx.lineTo(half, half);
            ctx.lineTo(-half, half);
          } else {
            ctx.moveTo(0, -half - 2);
            ctx.quadraticCurveTo(half * 0.92, -half * 0.1, half, half);
            ctx.lineTo(-half, half);
            ctx.quadraticCurveTo(-half * 0.92, -half * 0.1, 0, -half - 2);
          }
          ctx.closePath();
          ctx.fillStyle = cylGrad;
          ctx.fill();
          ctx.strokeStyle = 'rgba(226, 232, 240, 0.75)';
          ctx.lineWidth = 1.2;
          ctx.stroke();

          // Tip accent / sensor / solar panels
          if (shape === 'nose_solar') {
            ctx.fillStyle = '#0ea5e9';
            ctx.fillRect(-5, -2, 10, 10);
            ctx.strokeStyle = '#fef08a';
            ctx.lineWidth = 1;
            ctx.strokeRect(-5, -2, 10, 10);
          } else {
            ctx.beginPath();
            ctx.arc(0, -half + 3, 2.5, 0, Math.PI * 2);
            ctx.fillStyle =
              shape === 'nose_antimatter'
                ? '#fda4af'
                : shape === 'nose_laser'
                  ? '#fef08a'
                  : '#f8fafc';
            ctx.fill();
          }

          // Bottom structural collar
          ctx.fillStyle = '#334155';
          ctx.fillRect(-half, half - 3, cellSize, 3);
        } else if (
          shape === 'wing_left' ||
          shape === 'wing_jet_left' ||
          shape === 'wing_stealth_left' ||
          shape === 'wing_solar_left'
        ) {
          // Swept Delta Port Wing (flush to right edge -> attached to fuselage)
          ctx.beginPath();
          if (shape === 'wing_stealth_left') {
            ctx.moveTo(half, -half + 1);
            ctx.lineTo(-half - 2, half - 2);
            ctx.lineTo(-half + 4, half + 2);
            ctx.lineTo(half, half);
          } else {
            ctx.moveTo(half, -half + 2);
            ctx.lineTo(-half - 1, half - 3);
            ctx.lineTo(-half - 1, half);
            ctx.lineTo(half, half);
          }
          ctx.closePath();
          const wingGrad = ctx.createLinearGradient(-half, -half, half, half);
          wingGrad.addColorStop(0, baseColor);
          wingGrad.addColorStop(1, '#1e293b');
          ctx.fillStyle = wingGrad;
          ctx.fill();
          ctx.strokeStyle = 'rgba(203, 213, 225, 0.7)';
          ctx.lineWidth = 1.2;
          ctx.stroke();

          // Leading-edge specular stripe & solar grid
          if (shape === 'wing_solar_left') {
            ctx.strokeStyle = 'rgba(253, 224, 71, 0.7)';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(2, 2);
            ctx.lineTo(10, 2);
            ctx.moveTo(0, 6);
            ctx.lineTo(10, 6);
            ctx.stroke();
          }

          // Port Wingtip Navigation Light (Red)
          ctx.beginPath();
          ctx.arc(-half + 1, half - 2, 2.3, 0, Math.PI * 2);
          ctx.fillStyle = shape === 'wing_jet_left' ? '#f472b6' : '#ef4444';
          ctx.fill();
        } else if (
          shape === 'wing_right' ||
          shape === 'wing_jet_right' ||
          shape === 'wing_stealth_right' ||
          shape === 'wing_solar_right'
        ) {
          // Swept Delta Starboard Wing (flush to left edge)
          ctx.beginPath();
          if (shape === 'wing_stealth_right') {
            ctx.moveTo(-half, -half + 1);
            ctx.lineTo(half + 2, half - 2);
            ctx.lineTo(half - 4, half + 2);
            ctx.lineTo(-half, half);
          } else {
            ctx.moveTo(-half, -half + 2);
            ctx.lineTo(half + 1, half - 3);
            ctx.lineTo(half + 1, half);
            ctx.lineTo(-half, half);
          }
          ctx.closePath();
          const wingGrad = ctx.createLinearGradient(half, -half, -half, half);
          wingGrad.addColorStop(0, baseColor);
          wingGrad.addColorStop(1, '#1e293b');
          ctx.fillStyle = wingGrad;
          ctx.fill();
          ctx.strokeStyle = 'rgba(203, 213, 225, 0.7)';
          ctx.lineWidth = 1.2;
          ctx.stroke();

          if (shape === 'wing_solar_right') {
            ctx.strokeStyle = 'rgba(253, 224, 71, 0.7)';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(-2, 2);
            ctx.lineTo(-10, 2);
            ctx.moveTo(0, 6);
            ctx.lineTo(-10, 6);
            ctx.stroke();
          }

          // Starboard Wingtip Navigation Light (Green / Cyan)
          ctx.beginPath();
          ctx.arc(half - 1, half - 2, 2.3, 0, Math.PI * 2);
          ctx.fillStyle = shape === 'wing_jet_right' ? '#38bdf8' : '#22c55e';
          ctx.fill();
        } else if (shape === 'wing_canard') {
          // Center dual stabilizer hull + side fins
          ctx.fillStyle = cylGrad;
          ctx.fillRect(-half + 3, -half, cellSize - 6, cellSize);
          ctx.fillStyle = baseColor;
          ctx.beginPath();
          ctx.moveTo(-half + 3, -4);
          ctx.lineTo(-half - 5, 6);
          ctx.lineTo(-half + 3, 8);
          ctx.closePath();
          ctx.fill();
          ctx.beginPath();
          ctx.moveTo(half - 3, -4);
          ctx.lineTo(half + 5, 6);
          ctx.lineTo(half - 3, 8);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = '#cbd5e1';
          ctx.lineWidth = 1;
          ctx.strokeRect(-half + 3, -half, cellSize - 6, cellSize);
        } else if (
          shape === 'engine' ||
          shape === 'engine_plasma' ||
          shape === 'engine_afterburner' ||
          shape === 'engine_cryo' ||
          shape === 'engine_nuclear' ||
          shape === 'engine_warp' ||
          shape === 'engine_singularity'
        ) {
          // Gimbal top mount collar
          ctx.fillStyle = '#334155';
          ctx.fillRect(-half + 2, -half, cellSize - 4, 6);

          // Flared ribbed rocket bell nozzle
          ctx.beginPath();
          ctx.moveTo(-half + 4, -half + 6);
          ctx.lineTo(half - 4, -half + 6);
          ctx.lineTo(half - 1, half);
          ctx.lineTo(-half + 1, half);
          ctx.closePath();
          const bellGrad = ctx.createLinearGradient(-half, 0, half, 0);
          bellGrad.addColorStop(0, '#0f172a');
          bellGrad.addColorStop(0.35, baseColor);
          bellGrad.addColorStop(0.55, '#94a3b8');
          bellGrad.addColorStop(1, '#0f172a');
          ctx.fillStyle = bellGrad;
          ctx.fill();
          ctx.strokeStyle = '#64748b';
          ctx.lineWidth = 1.2;
          ctx.stroke();

          // Cooling ribs across bell
          ctx.strokeStyle = 'rgba(15, 23, 42, 0.7)';
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(-half + 3, 0);
          ctx.lineTo(half - 3, 0);
          ctx.moveTo(-half + 2, 6);
          ctx.lineTo(half - 2, 6);
          ctx.stroke();

          // Glowing throat rim at nozzle exit
          ctx.fillStyle =
            shape === 'engine_plasma' || shape === 'engine_cryo'
              ? '#22d3ee'
              : shape === 'engine_warp' || shape === 'engine_singularity'
                ? '#d946ef'
                : '#fb923c';
          ctx.fillRect(-half + 3, half - 2.5, cellSize - 6, 2.5);
        } else if (
          shape === 'cockpit' ||
          shape === 'cockpit_plasma' ||
          shape === 'cockpit_commander' ||
          shape === 'cockpit_cyber'
        ) {
          // Cylindrical 3D Cockpit Hull
          ctx.fillStyle = cylGrad;
          ctx.fillRect(-half, -half, cellSize, cellSize);
          ctx.fillStyle = '#334155';
          ctx.fillRect(-half, -half, cellSize, 2.5);
          ctx.fillRect(-half, half - 2.5, cellSize, 2.5);

          // Recessed Canopy / Visor
          if (shape === 'cockpit_cyber') {
            ctx.fillStyle = '#083344';
            ctx.fillRect(-7, -5, 14, 10);
            ctx.fillStyle = '#22d3ee';
            ctx.fillRect(-5, -2, 10, 4);
          } else {
            ctx.beginPath();
            ctx.arc(0, 0, 6.5, 0, Math.PI * 2);
            ctx.fillStyle = shape === 'cockpit_plasma' ? '#c084fc' : '#0284c7';
            ctx.fill();
            ctx.strokeStyle = '#e0f2fe';
            ctx.lineWidth = 1.5;
            ctx.stroke();

            // Specular glass highlight streak
            ctx.beginPath();
            ctx.arc(-2, -2, 2.2, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
            ctx.fill();
          }
          ctx.strokeStyle = 'rgba(148, 163, 184, 0.7)';
          ctx.lineWidth = 1;
          ctx.strokeRect(-half, -half, cellSize, cellSize);
        } else if (shape === 'fuel_compact') {
          // Compact Cryogenic Fuel Pod Capsule
          ctx.beginPath();
          ctx.roundRect(-half + 3, -half + 1, cellSize - 6, cellSize - 2, 6);
          ctx.fillStyle = cylGrad;
          ctx.fill();
          ctx.strokeStyle = '#38bdf8';
          ctx.lineWidth = 1.4;
          ctx.stroke();
          ctx.fillStyle = '#0284c7';
          ctx.fillRect(-half + 3, -2, cellSize - 6, 4);
        } else {
          // Body / Fuel Tank / Core Cylindrical Hull
          ctx.fillStyle = cylGrad;
          ctx.fillRect(-half, -half, cellSize, cellSize);

          // Upper & Lower metallic bulkhead seams
          ctx.fillStyle = 'rgba(15, 23, 42, 0.55)';
          ctx.fillRect(-half, -half, cellSize, 2.5);
          ctx.fillRect(-half, half - 2.5, cellSize, 2.5);

          // Vertical cryogenic fuel line accents
          ctx.fillStyle = 'rgba(51, 65, 85, 0.65)';
          ctx.fillRect(-half + 3, -half + 3, 2, cellSize - 6);
          ctx.fillRect(half - 5, -half + 3, 2, cellSize - 6);

          if (shape === 'body_quantum' || shape === 'body_reactor' || shape === 'body_starforge' || shape === 'body_cryo') {
            ctx.beginPath();
            ctx.arc(0, 0, 5.5, 0, Math.PI * 2);
            ctx.fillStyle =
              shape === 'body_reactor'
                ? '#fb923c'
                : shape === 'body_starforge'
                  ? '#fef08a'
                  : shape === 'body_cryo'
                    ? '#38bdf8'
                    : '#34d399';
            ctx.fill();
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 1;
            ctx.stroke();
          } else if (shape === 'body_titan' || shape === 'body_obsidian') {
            ctx.strokeStyle = 'rgba(148, 163, 184, 0.5)';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(-5, -5);
            ctx.lineTo(5, 5);
            ctx.moveTo(5, -5);
            ctx.lineTo(-5, 5);
            ctx.stroke();
          }

          ctx.strokeStyle = 'rgba(148, 163, 184, 0.65)';
          ctx.lineWidth = 1;
          ctx.strokeRect(-half, -half, cellSize, cellSize);
        }

        // Localized Damage Scorch & Impact Flash on this exact block
        const catHp = s.partHealth[part.category];
        if (catHp < 65) {
          ctx.fillStyle = catHp < 25 ? 'rgba(239, 68, 68, 0.35)' : 'rgba(249, 115, 22, 0.22)';
          ctx.fillRect(-half + 1, -half + 1, cellSize - 2, cellSize - 2);
        }
        if (s.partFlashTimers[key] > 0) {
          ctx.fillStyle = 'rgba(254, 240, 138, 0.72)';
          ctx.fillRect(-half, -half, cellSize, cellSize);
        }

        ctx.restore();
      });

      ctx.restore();
      }

      // Render Explosion Debris Fragments & Shockwave Rings
      if (s.debris.length > 0) {
        s.debris.forEach(d => {
          const alpha = Math.max(0, d.life / d.maxLife);
          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.translate(d.x, d.y);
          ctx.rotate(d.angle);
          ctx.fillStyle = d.part.color || '#94a3b8';
          ctx.fillRect(-9, -9, 18, 18);
          ctx.strokeStyle = '#fb923c';
          ctx.lineWidth = 1.5;
          ctx.strokeRect(-9, -9, 18, 18);
          ctx.restore();
        });
      }

      s.shockwaves.forEach(sw => {
        const alpha = Math.max(0, sw.life / sw.maxLife);
        ctx.save();
        ctx.globalAlpha = alpha * 0.8;
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 4 * alpha;
        ctx.beginPath();
        ctx.arc(sw.x, sw.y, sw.radius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      });

      if (s.explosionFlash > 0) {
        ctx.save();
        const flashR = 160;
        const fg = ctx.createRadialGradient(s.shipX, s.shipY, 10, s.shipX, s.shipY, flashR);
        fg.addColorStop(0, `rgba(255, 255, 255, ${s.explosionFlash * 2.2})`);
        fg.addColorStop(0.5, `rgba(251, 146, 60, ${s.explosionFlash * 1.4})`);
        fg.addColorStop(1, 'transparent');
        ctx.fillStyle = fg;
        ctx.beginPath();
        ctx.arc(s.shipX, s.shipY, flashR, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Render Upgraded Procedural Rocky Meteors
      s.meteors.forEach(m => {
        ctx.save();
        if (m.warningTimer > 0) {
          ctx.fillStyle = 'rgba(239, 68, 68, 0.85)';
          ctx.beginPath();
          ctx.moveTo(m.x, 16);
          ctx.lineTo(m.x - 8, 28);
          ctx.lineTo(m.x + 8, 28);
          ctx.closePath();
          ctx.fill();
        }

        // Fiery entry trail behind meteor
        const trailGrad = ctx.createLinearGradient(m.x, m.y - m.radius * 2.3, m.x, m.y);
        trailGrad.addColorStop(0, 'transparent');
        trailGrad.addColorStop(1, m.isMagma ? 'rgba(249, 115, 22, 0.45)' : 'rgba(148, 163, 184, 0.3)');
        ctx.fillStyle = trailGrad;
        ctx.beginPath();
        ctx.moveTo(m.x - m.radius * 0.8, m.y);
        ctx.lineTo(m.x, m.y - m.radius * 2.5);
        ctx.lineTo(m.x + m.radius * 0.8, m.y);
        ctx.closePath();
        ctx.fill();

        ctx.translate(m.x, m.y);
        ctx.rotate(m.rotation);

        // Jagged rocky polygon
        ctx.beginPath();
        const len = m.vertices.length;
        for (let i = 0; i < len; i++) {
          const ang = (i / len) * Math.PI * 2;
          const r = m.radius * m.vertices[i];
          const px = Math.cos(ang) * r;
          const py = Math.sin(ang) * r;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();

        const rockGrad = ctx.createRadialGradient(-m.radius * 0.3, -m.radius * 0.3, m.radius * 0.1, 0, 0, m.radius * 1.1);
        if (m.isMagma) {
          rockGrad.addColorStop(0, '#78716c');
          rockGrad.addColorStop(0.65, '#44403c');
          rockGrad.addColorStop(1, '#292524');
        } else {
          rockGrad.addColorStop(0, '#94a3b8');
          rockGrad.addColorStop(0.6, '#475569');
          rockGrad.addColorStop(1, '#1e293b');
        }
        ctx.fillStyle = rockGrad;
        ctx.fill();

        ctx.lineWidth = 2;
        ctx.strokeStyle = m.isMagma ? '#ea580c' : '#cbd5e1';
        ctx.stroke();

        // Magma cracks or mineral seams
        if (m.isMagma) {
          ctx.strokeStyle = '#f97316';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(-m.radius * 0.4, -m.radius * 0.2);
          ctx.lineTo(0, m.radius * 0.1);
          ctx.lineTo(m.radius * 0.35, -m.radius * 0.25);
          ctx.stroke();
        }

        // Craters
        m.craters.forEach(cr => {
          const cx = Math.cos(cr.angle) * cr.dist;
          const cy = Math.sin(cr.angle) * cr.dist;
          ctx.beginPath();
          ctx.arc(cx, cy, cr.r, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(15, 23, 42, 0.55)';
          ctx.fill();
          ctx.strokeStyle = 'rgba(203, 213, 225, 0.25)';
          ctx.lineWidth = 1;
          ctx.stroke();
        });

        ctx.restore();
      });

      // Render Bomb Pickups (Collect to throw bomb at Boss!)
      s.bombPickups.forEach(b => {
        ctx.save();
        ctx.translate(b.x, b.y);
        const aura = 24 + Math.sin(b.pulse) * 4;
        const glow = ctx.createRadialGradient(0, 0, 4, 0, 0, aura);
        glow.addColorStop(0, 'rgba(249, 115, 22, 0.85)');
        glow.addColorStop(1, 'transparent');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(0, 0, aura, 0, Math.PI * 2);
        ctx.fill();

        // Bomb body
        ctx.beginPath();
        ctx.arc(0, 2, 11, 0, Math.PI * 2);
        ctx.fillStyle = '#1e293b';
        ctx.fill();
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = '#f97316';
        ctx.stroke();

        // Fuse + spark
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(4, -7);
        ctx.quadraticCurveTo(9, -13, 12, -10);
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(12, -10, 3.5, 0, Math.PI * 2);
        ctx.fillStyle = '#fef08a';
        ctx.fill();

        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 9px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('BOM', 0, 3);
        ctx.restore();
      });

      // Render Thrown Bombs flying toward Boss
      s.activeBombs.forEach(ab => {
        // Trail
        for (let ti = 0; ti < ab.trail.length; ti++) {
          const t = ab.trail[ti];
          const alpha = (ti + 1) / ab.trail.length;
          ctx.beginPath();
          ctx.arc(t.x, t.y, 4 * alpha, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(251, 146, 60, ${alpha * 0.7})`;
          ctx.fill();
        }
        ctx.save();
        ctx.translate(ab.x, ab.y);
        ctx.beginPath();
        ctx.arc(0, 0, 9, 0, Math.PI * 2);
        ctx.fillStyle = '#f97316';
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = '#fef08a';
        ctx.stroke();
        ctx.restore();
      });

      // Render Boss Projectiles (distinct visuals per planet boss skill)
      s.bossProjectiles.forEach(p => {
        ctx.save();
        ctx.translate(p.x, p.y);
        if (p.kind === 'toxic_cloud') {
          const cg = ctx.createRadialGradient(0, 0, 2, 0, 0, p.radius * 1.3);
          cg.addColorStop(0, 'rgba(190, 242, 100, 0.92)');
          cg.addColorStop(0.6, 'rgba(132, 204, 22, 0.65)');
          cg.addColorStop(1, 'transparent');
          ctx.fillStyle = cg;
          ctx.beginPath();
          ctx.arc(0, 0, p.radius * 1.3, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.kind === 'frost_wave') {
          ctx.beginPath();
          ctx.arc(0, 0, p.radius, 0, Math.PI * 2);
          ctx.fillStyle = '#06b6d4';
          ctx.fill();
          ctx.lineWidth = 2.5;
          ctx.strokeStyle = '#e0f2fe';
          ctx.stroke();
        } else if (p.kind === 'ice_shard') {
          ctx.rotate(Math.atan2(p.vy, p.vx) - Math.PI / 2);
          ctx.beginPath();
          ctx.moveTo(0, -p.radius * 1.45);
          ctx.lineTo(p.radius * 0.75, 0);
          ctx.lineTo(0, p.radius * 1.15);
          ctx.lineTo(-p.radius * 0.75, 0);
          ctx.closePath();
          ctx.fillStyle = p.color;
          ctx.fill();
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 1.5;
          ctx.stroke();
        } else if (p.kind === 'stone') {
          ctx.rotate((p.age || 0) * 3);
          ctx.beginPath();
          ctx.moveTo(-p.radius, -p.radius * 0.4);
          ctx.lineTo(p.radius * 0.2, -p.radius);
          ctx.lineTo(p.radius, p.radius * 0.3);
          ctx.lineTo(-p.radius * 0.3, p.radius);
          ctx.closePath();
          ctx.fillStyle = '#d97706';
          ctx.fill();
          ctx.strokeStyle = '#fde68a';
          ctx.lineWidth = 1.8;
          ctx.stroke();
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, p.radius, 0, Math.PI * 2);
          ctx.fillStyle = p.color;
          ctx.fill();
          ctx.lineWidth = 2;
          ctx.strokeStyle = '#ffffff';
          ctx.stroke();
        }
        ctx.restore();
      });

      // Render Vector Gold Coins
      s.coins.forEach(c => {
        ctx.save();
        ctx.beginPath();
        ctx.arc(c.x, c.y, c.radius, 0, Math.PI * 2);
        ctx.fillStyle = '#fbbf24';
        ctx.fill();
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = '#f59e0b';
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(c.x, c.y, c.radius - 4, 0, Math.PI * 2);
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 1;
        ctx.stroke();

        ctx.fillStyle = '#78350f';
        ctx.font = 'bold 11px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('$', c.x, c.y + 0.5);
        ctx.restore();
      });

      // Render Particles (including 2D volumetric smoke puffs)
      s.particles.forEach(pt => {
        ctx.save();
        const ratio = Math.max(0, pt.life / pt.maxLife);
        ctx.globalAlpha = pt.isSmoke ? ratio * 0.45 : ratio;
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      // Render Floating Damage / Gold Texts
      s.floatingTexts.forEach(ft => {
        ctx.save();
        ctx.globalAlpha = Math.min(1, ft.life * 1.4);
        ctx.font = 'bold 14px sans-serif';
        ctx.fillStyle = ft.color;
        ctx.textAlign = 'center';
        ctx.fillText(ft.text, ft.x, ft.y);
        ctx.restore();
      });

      ctx.restore(); // End subtle screen-shake transform

      animationId = requestAnimationFrame(gameLoop);
    };

    animationId = requestAnimationFrame(gameLoop);
    return () => cancelAnimationFrame(animationId);
  }, [setGold, setTelemetry, setTrophies]);

  const progressRatio = Math.min(1, Math.max(0, telemetry.altitude / levelDistanceGoal));

  return (
    <div className="w-full h-full flex items-center justify-between bg-slate-950 font-sans">
      {/* Main Fixed-Camera Flight Canvas */}
      <div ref={containerRef} className="flex-1 h-full relative overflow-hidden">
        <canvas ref={canvasRef} className="block w-full h-full" />

        {/* Top-Left Compact Telemetry & Controls HUD */}
        <div className="absolute top-3 left-3 bg-slate-900/85 border border-indigo-500/30 p-2.5 rounded-xl text-xs text-white flex flex-col gap-1.5 shadow-xl backdrop-blur-md w-52 sm:w-56 z-30">
          <div className="flex justify-between items-center gap-1">
            <span className="text-cyan-400 font-bold text-[11px] truncate">
              Màn {currentLevel} · {activePlanet.name}
            </span>
            <div className="flex items-center gap-1 shrink-0">
              <button
                onClick={() => setIsPaused(p => !p)}
                disabled={gameOver || chestModalOpen}
                className="p-1.5 bg-indigo-600/80 hover:bg-indigo-500 disabled:opacity-40 text-white rounded-md text-[11px] flex items-center justify-center transition-colors cursor-pointer"
                title="Tạm dừng / Tiếp tục (P)"
              >
                {isPaused ? <Play className="w-3 h-3" /> : <Pause className="w-3 h-3" />}
              </button>
              <button
                onClick={onReturnToVAB}
                className="px-2 py-1 bg-red-600/90 hover:bg-red-500 text-white rounded-md text-[10px] flex items-center gap-1 font-semibold transition-colors cursor-pointer whitespace-nowrap"
                title="Thoát về Xưởng Lắp Ráp (Esc)"
              >
                <LogOut className="w-3 h-3" />
                Thoát
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-1 font-mono tabular-nums text-[10px]">
            <div className="bg-slate-950/80 border border-slate-800 rounded-md px-1.5 py-1 flex items-center justify-between">
              <span className="text-cyan-400">Cao</span>
              <strong className="text-white">{Math.round(totalAltitudeHud).toLocaleString()}m</strong>
            </div>
            <div className="bg-slate-950/80 border border-slate-800 rounded-md px-1.5 py-1 flex items-center justify-between">
              <span className="text-indigo-300 flex items-center gap-0.5">
                <Gauge className="w-2.5 h-2.5" /> Tốc
              </span>
              <strong className="text-white">{speedHud.toLocaleString()}</strong>
            </div>
            <div className="bg-slate-950/80 border border-slate-800 rounded-md px-1.5 py-1 flex items-center justify-between">
              <span className="text-amber-300">Đẩy</span>
              <strong className="text-white">{shipStats.totalThrust}kN</strong>
            </div>
            <div className="bg-slate-950/80 border border-slate-800 rounded-md px-1.5 py-1 flex items-center justify-between">
              <span className="text-slate-400">Va chạm</span>
              <strong className={collisionCountHud > 0 ? 'text-orange-300' : 'text-white'}>
                {collisionCountHud}
              </strong>
            </div>
          </div>

          {/* Live Fuel Bar */}
          <div className="space-y-0.5">
            <div className="flex items-center justify-between text-[10px] font-mono tabular-nums">
              <span className="text-cyan-300 flex items-center gap-1 font-semibold">
                <Fuel className="w-3 h-3" /> Nhiên liệu
              </span>
              <span className={fuelHudPct <= 25 ? 'text-red-400 font-bold' : 'text-slate-200 font-bold'}>
                {fuelHudPct}%
              </span>
            </div>
            <div className="w-full h-1.5 bg-slate-950 rounded-full border border-slate-800 overflow-hidden">
              <div
                className={`h-full transition-all duration-150 ${
                  fuelHudPct <= 25
                    ? 'bg-red-500'
                    : fuelHudPct <= 50
                      ? 'bg-amber-400'
                      : 'bg-gradient-to-r from-cyan-500 to-blue-500'
                }`}
                style={{ width: `${Math.max(0, Math.min(100, fuelHudPct))}%` }}
              />
            </div>
          </div>

          {(frostActiveHud || Math.abs(windActiveHud) > 5) && (
            <div className="flex flex-wrap gap-1">
              {frostActiveHud && (
                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-cyan-950/90 border border-cyan-400/50 text-[9px] font-bold text-cyan-200">
                  <Snowflake className="w-2.5 h-2.5 text-cyan-300" /> Băng giá
                </span>
              )}
              {Math.abs(windActiveHud) > 5 && (
                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-amber-950/90 border border-amber-400/50 text-[9px] font-bold text-amber-200">
                  <Wind className="w-2.5 h-2.5 text-amber-300" /> Gió {windActiveHud > 0 ? '→' : '←'}
                </span>
              )}
            </div>
          )}

          <div className="text-[10px] text-slate-400 border-t border-slate-800 pt-1 truncate">
            {bossHud?.active
              ? 'Nhặt BOM để tấn công Boss!'
              : 'WASD / Mũi tên · P tạm dừng'}
          </div>
        </div>

        {/* Top-Right Compact Rocket Subsystem Status HUD */}
        <div className="absolute top-3 right-3 bg-slate-900/80 border border-indigo-500/30 rounded-xl text-xs text-white shadow-xl backdrop-blur-md w-44 sm:w-48 z-30 overflow-hidden">
          <button
            type="button"
            onClick={() => setStatusPanelCollapsed(c => !c)}
            className="w-full px-2.5 py-2 flex items-center justify-between gap-1.5 hover:bg-slate-800/50 transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-1 text-[10px] font-extrabold tracking-wide text-cyan-300 uppercase whitespace-nowrap">
              <Wrench className="w-3 h-3" />
              Tình Trạng Tàu
            </span>
            {statusPanelCollapsed ? (
              <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            ) : (
              <ChevronUp className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            )}
          </button>

          {!statusPanelCollapsed && (
            <div className="px-2.5 pb-2 pt-1 space-y-1.5 border-t border-slate-800/80">
              {SUBSYSTEM_ORDER.map(({ key, label }) => {
                const pct = Math.max(0, Math.min(100, Math.round(partHealthHud[key])));
                const st = getPartStatusStyle(pct);
                return (
                  <div key={key} className="space-y-0.5">
                    <div className="flex items-center justify-between text-[10px]">
                      <span className="text-slate-200 font-medium">{label}</span>
                      <span className={`font-mono tabular-nums font-bold ${st.textClass}`}>
                        {pct <= 0 ? 'Nổ (0%)' : `${pct}%`}
                      </span>
                    </div>
                    <div className="w-full h-1 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
                      <div
                        className={`h-full transition-all duration-150 ${st.barClass}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Non-blocking Impact & Critical Fuel/Engine Alerts */}
        {(flightWarningBanner || impactNotice) && !gameOver && !chestModalOpen && (
          <div className="absolute bottom-20 lg:bottom-4 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1 z-30 pointer-events-none">
            {flightWarningBanner && (
              <div className="bg-red-950/90 border border-red-500/60 text-red-200 px-3.5 py-1 rounded-lg text-[11px] font-extrabold tracking-wide flex items-center gap-1.5 shadow-xl backdrop-blur-md whitespace-nowrap">
                <AlertTriangle className="w-3.5 h-3.5 text-red-400 shrink-0" />
                <span>{flightWarningBanner}</span>
              </div>
            )}
            {impactNotice && (
              <div
                className={`px-3 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1.5 shadow-lg backdrop-blur-md whitespace-nowrap border ${
                  impactNotice.severity === 'crit'
                    ? 'bg-red-900/90 border-red-400/60 text-red-100'
                    : 'bg-amber-900/90 border-amber-400/60 text-amber-100'
                }`}
              >
                <AlertTriangle className="w-3 h-3 shrink-0" />
                <span>{impactNotice.text}</span>
              </div>
            )}
          </div>
        )}

        {/* LAUNCH COUNTDOWN BANNER (Non-blocking center display) */}
        {countdownDisplay !== null && !isPaused && !gameOver && (
          <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-3 z-40 pointer-events-auto">
            <div className="bg-slate-900/90 border border-cyan-500/50 rounded-2xl px-7 py-4 text-center shadow-2xl backdrop-blur-md">
              <div className="text-[10px] font-bold uppercase tracking-widest text-cyan-400 mb-1">
                {countdownDisplay === 'PHÓNG!' ? 'Động Cơ Đã Kích Hoạt' : 'Đếm Ngược Phóng Tên Lửa'}
              </div>
              <div className="text-4xl font-black tracking-tight text-white tabular-nums drop-shadow">
                {countdownDisplay}
              </div>
              {countdownDisplay !== 'PHÓNG!' && (
                <button
                  onClick={handleSkipCountdown}
                  className="mt-2.5 px-3.5 py-1 bg-cyan-600/30 hover:bg-cyan-500/40 border border-cyan-400/50 text-cyan-200 rounded-lg text-[11px] font-bold transition-colors cursor-pointer"
                >
                  Phóng Ngay
                </button>
              )}
            </div>
          </div>
        )}

        {/* COMPACT BOSS HEALTH BAR (Top Center during Boss Encounter) */}
        {bossHud && bossHud.active && (
          <div className="absolute top-3 left-1/2 -translate-x-1/2 w-[320px] sm:w-[360px] max-w-[38vw] bg-slate-900/90 border border-red-500/40 rounded-xl px-3.5 py-2 shadow-xl backdrop-blur-md z-30">
            <div className="flex items-center justify-between gap-2 mb-1">
              <div className="flex items-center gap-1.5 min-w-0">
                <Skull className="w-3.5 h-3.5 text-red-400 shrink-0" />
                <span className="text-[11px] font-extrabold text-white truncate">{bossHud.name}</span>
                {bossHud.shieldActive && (
                  <span className="px-1 py-0.5 rounded bg-sky-500/20 border border-sky-400/60 text-[9px] font-bold text-sky-300 shrink-0">
                    Khiên
                  </span>
                )}
              </div>
              <span className="text-[10px] font-mono tabular-nums text-red-300 font-bold shrink-0">
                {bossHud.hp.toLocaleString()}/{bossHud.maxHp.toLocaleString()}
              </span>
            </div>
            <div className="w-full h-2 bg-slate-950 rounded-full border border-slate-800 overflow-hidden">
              <div
                className={`h-full transition-all duration-150 ${
                  bossHud.shieldActive
                    ? 'bg-gradient-to-r from-sky-500 via-cyan-400 to-blue-400'
                    : 'bg-gradient-to-r from-red-600 via-orange-500 to-amber-400'
                }`}
                style={{ width: `${Math.max(0, (bossHud.hp / bossHud.maxHp) * 100)}%` }}
              />
            </div>
            <div className="text-[10px] text-amber-300/90 mt-1 text-center font-medium truncate">
              {bossHud.skillLabel}
            </div>
          </div>
        )}

        {/* MOBILE / TABLET ON-SCREEN TOUCH CONTROLS */}
        {!isPaused && !gameOver && !chestModalOpen && (
          <div className="lg:hidden absolute bottom-5 left-4 right-4 flex items-end justify-between pointer-events-none z-30">
            <div className="flex items-center gap-2 pointer-events-auto">
              <button
                onPointerDown={() => setTouchKey('a', true)}
                onPointerUp={() => setTouchKey('a', false)}
                onPointerLeave={() => setTouchKey('a', false)}
                onPointerCancel={() => setTouchKey('a', false)}
                className="w-12 h-12 rounded-2xl bg-slate-900/80 border border-cyan-500/40 text-cyan-200 flex items-center justify-center active:scale-95"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
              <button
                onPointerDown={() => setTouchKey('d', true)}
                onPointerUp={() => setTouchKey('d', false)}
                onPointerLeave={() => setTouchKey('d', false)}
                onPointerCancel={() => setTouchKey('d', false)}
                className="w-12 h-12 rounded-2xl bg-slate-900/80 border border-cyan-500/40 text-cyan-200 flex items-center justify-center active:scale-95"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            </div>
            <div className="flex flex-col gap-2 pointer-events-auto">
              <button
                onPointerDown={() => setTouchKey('w', true)}
                onPointerUp={() => setTouchKey('w', false)}
                onPointerLeave={() => setTouchKey('w', false)}
                onPointerCancel={() => setTouchKey('w', false)}
                className="w-12 h-12 rounded-2xl bg-cyan-600/80 border border-cyan-300/60 text-white flex items-center justify-center active:scale-95"
              >
                <ChevronUp className="w-6 h-6" />
              </button>
              <button
                onPointerDown={() => setTouchKey('s', true)}
                onPointerUp={() => setTouchKey('s', false)}
                onPointerLeave={() => setTouchKey('s', false)}
                onPointerCancel={() => setTouchKey('s', false)}
                className="w-12 h-12 rounded-2xl bg-slate-900/80 border border-slate-600 text-slate-200 flex items-center justify-center active:scale-95"
              >
                <ChevronDown className="w-6 h-6" />
              </button>
            </div>
          </div>
        )}

        {/* PAUSE MODAL */}
        {isPaused && !gameOver && !chestModalOpen && (
          <div className="absolute inset-0 bg-black/65 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-slate-900/95 border border-indigo-500/40 p-7 rounded-3xl max-w-sm w-full flex flex-col items-center gap-5 text-center shadow-2xl">
              <div className="w-14 h-14 rounded-2xl bg-indigo-500/20 border border-indigo-400/40 flex items-center justify-center text-indigo-300">
                <Pause className="w-7 h-7" />
              </div>
              <div>
                <h3 className="text-xl font-extrabold text-white">Đã Tạm Dừng</h3>
                <p className="text-xs text-slate-400 mt-1">
                  Độ cao hiện tại: {Math.round(totalAltitudeHud).toLocaleString()} m
                </p>
              </div>
              <div className="flex flex-col gap-2.5 w-full">
                <button
                  onClick={() => setIsPaused(false)}
                  className="w-full py-3 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  <Play className="w-4 h-4" />
                  Tiếp Tục Bay
                </button>
                <button
                  onClick={handleRestartGame}
                  className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  <RefreshCcw className="w-4 h-4" />
                  Chơi Lại Từ Đầu
                </button>
                <button
                  onClick={onReturnToVAB}
                  className="w-full py-3 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  <Home className="w-4 h-4" />
                  Về Xưởng Lắp Ráp
                </button>
              </div>
            </div>
          </div>
        )}

        {/* MISSION FAILED / FLIGHT FAILURE SUMMARY MODAL */}
        {gameOver && (
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-slate-900/95 border border-red-500/35 p-6 sm:p-7 rounded-3xl max-w-md w-full flex flex-col items-center gap-4 text-center shadow-2xl">
              <div className="w-14 h-14 rounded-2xl bg-red-500/20 border border-red-500/40 flex items-center justify-center text-red-400">
                <ShieldAlert className="w-7 h-7" />
              </div>
              <div className="space-y-1.5">
                <h3 className="text-xl font-extrabold text-red-400 tracking-wide">Chuyến Bay Thất Bại</h3>
                <p className="text-xs text-slate-300 leading-relaxed">{gameOverReason}</p>
              </div>

              <div className="w-full bg-slate-950 p-4 rounded-2xl border border-slate-800 font-mono tabular-nums text-xs space-y-2 text-left">
                <div className="flex justify-between text-slate-400">
                  <span>Độ cao đạt được:</span>
                  <strong className="text-white">{Math.round(totalAltitudeHud).toLocaleString()} m</strong>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>Thời gian bay:</span>
                  <strong className="text-cyan-300">{formatFlightDuration(flightTimeHud)}</strong>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>Số lần va chạm:</span>
                  <strong className="text-orange-300">{collisionCountHud} lần</strong>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>Tốc độ tối đa:</span>
                  <strong className="text-indigo-300">{maxSpeedReached.toLocaleString()} m/s</strong>
                </div>
                <div className="pt-2 border-t border-slate-800/80 space-y-1">
                  <div className="text-slate-400 font-sans font-semibold">Bộ phận bị hư hỏng:</div>
                  {damagedPartsSummary.length === 0 ? (
                    <div className="text-slate-500 font-sans">Không có hư hỏng bộ phận (cạn nhiên liệu)</div>
                  ) : (
                    <div className="flex flex-wrap gap-1.5 pt-0.5 font-sans">
                      {damagedPartsSummary.map(item => (
                        <span
                          key={item.key}
                          className="px-2 py-0.5 rounded-md bg-slate-900 border border-slate-700 text-[11px] text-amber-300"
                        >
                          {item.label}: {item.hp}%
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="flex flex-col gap-2.5 w-full">
                <button
                  onClick={handleRestartGame}
                  className="w-full py-3 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-cyan-600/30 flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  <RefreshCcw className="w-4 h-4" />
                  CHƠI LẠI
                </button>
                <button
                  onClick={handleReviveGame}
                  className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-emerald-600/30 flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  <Heart className="w-4 h-4" />
                  Hồi Sinh (Sửa Tàu &amp; Nạp 65% Nhiên Liệu)
                </button>
                <button
                  onClick={onReturnToVAB}
                  className="w-full py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  <Home className="w-4 h-4" />
                  Thoát Về Xưởng Lắp Ráp
                </button>
              </div>
            </div>
          </div>
        )}

        {/* BOSS VICTORY & TREASURE CHEST MODAL */}
        {chestModalOpen && (
          <div className="absolute inset-0 bg-black/75 backdrop-blur-md flex items-center justify-center z-50 p-4">
            <div className="bg-slate-900 border border-amber-500/40 p-7 rounded-3xl max-w-md w-full flex flex-col items-center gap-4 text-center shadow-2xl">
              <div className="w-16 h-16 rounded-2xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
                {chestOpened ? <Sparkles className="w-8 h-8" /> : <Package className="w-8 h-8" />}
              </div>

              <div className="space-y-1.5">
                <h3 className="text-xl font-bold text-white">
                  {chestOpened
                    ? `Chiến Thắng ${activePlanet.name}!`
                    : `Hoàn Thành ${activePlanet.name} (Màn ${currentLevel})!`}
                </h3>
                <p className="text-xs text-emerald-400">
                  {chestOpened
                    ? 'Phần thưởng đã được chuyển trực tiếp vào kho của bạn!'
                    : `Bạn đã đánh bại ${activePlanet.bossName || 'Boss'} và nhận 1 Rương Kho Báu Vũ Trụ.`}
                </p>
              </div>

              {(unlockedNextPlanetName || finalStageCleared) && (
                <div className="w-full bg-emerald-950/70 border border-emerald-400/50 rounded-xl px-4 py-2.5 flex items-center justify-center gap-2 text-xs font-bold text-emerald-200">
                  <Unlock className="w-4 h-4 text-emerald-300 shrink-0" />
                  <span>
                    {finalStageCleared
                      ? 'Chúc mừng! Bạn đã chinh phục toàn bộ 8 Hành Tinh!'
                      : `Đã mở khóa hành tinh tiếp theo: ${unlockedNextPlanetName}!`}
                  </span>
                </div>
              )}

              <div className="w-full bg-slate-950/80 px-4 py-2.5 rounded-xl border border-slate-800 grid grid-cols-3 gap-2 text-[11px] font-mono">
                <div>
                  <div className="text-slate-500">Độ cao</div>
                  <div className="text-white font-bold">{Math.round(totalAltitudeHud).toLocaleString()} m</div>
                </div>
                <div>
                  <div className="text-slate-500">Tốc độ Max</div>
                  <div className="text-cyan-300 font-bold">{maxSpeedReached.toLocaleString()} m/s</div>
                </div>
                <div>
                  <div className="text-slate-500">Nhiên liệu</div>
                  <div className="text-emerald-400 font-bold">{fuelHudPct}%</div>
                </div>
              </div>

              {/* Vector Treasure Chest Illustration */}
              {!chestOpened ? (
                <div className="py-2 flex flex-col items-center gap-4 w-full">
                  <svg className="w-28 h-24 drop-shadow-xl" viewBox="0 0 120 100">
                    <rect x="14" y="38" width="92" height="50" rx="8" fill="#92400e" stroke="#fbbf24" strokeWidth="4" />
                    <path d="M12,38 Q60,10 108,38 Z" fill="#b45309" stroke="#fbbf24" strokeWidth="4" />
                    <rect x="14" y="42" width="92" height="8" fill="#fbbf24" />
                    <rect x="52" y="36" width="16" height="22" rx="4" fill="#fef08a" stroke="#b45309" strokeWidth="2.5" />
                    <circle cx="60" cy="47" r="3" fill="#78350f" />
                  </svg>
                  <button
                    onClick={handleOpenChest}
                    className="w-full py-3.5 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-extrabold text-sm rounded-xl shadow-lg shadow-amber-500/30 transition-all cursor-pointer"
                  >
                    Mở Rương Ngay
                  </button>
                </div>
              ) : (
                <>
                  <div className="w-full bg-slate-950 p-5 rounded-2xl border border-amber-500/30 flex flex-col items-center gap-3">
                    {chestReward?.type === 'part' && chestReward.part ? (
                      <>
                        <div className="w-14 h-14 rounded-2xl bg-slate-900 border border-cyan-400/60 flex items-center justify-center">
                          {renderPartVectorSvg(chestReward.part.shapeType, chestReward.part.color)}
                        </div>
                        <div className="text-sm font-bold text-cyan-300">
                          Mở Khóa Linh Kiện: {chestReward.part.name}
                        </div>
                        <div className="text-xs text-slate-400">{chestReward.part.description}</div>
                      </>
                    ) : (
                      <>
                        <div className="w-14 h-14 rounded-2xl bg-amber-500/20 border border-amber-400/50 flex items-center justify-center text-amber-400">
                          <Coins className="w-8 h-8" />
                        </div>
                        <div className="text-lg font-extrabold font-mono tabular-nums text-amber-400">
                          +{(chestReward?.goldAmount || 0).toLocaleString()} Vàng
                        </div>
                        <div className="text-xs text-slate-400">Dùng để mua linh kiện mới hoặc nâng cấp tàu</div>
                      </>
                    )}
                    <div className="text-xs font-mono text-amber-300 pt-2 border-t border-slate-800 w-full">
                      +1 Cúp Chiến Thắng
                    </div>
                  </div>

                  <div className="flex flex-col gap-2.5 w-full">
                    {getNextPlanetId(currentPlanetId) && (
                      <button
                        onClick={handleNextLevel}
                        className="w-full py-3 bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-white font-bold text-xs rounded-xl shadow-lg transition-all cursor-pointer"
                      >
                        Tiếp Tục: {getPlanetById(getNextPlanetId(currentPlanetId)!).name}
                      </button>
                    )}
                    <button
                      onClick={handleRestartGame}
                      className="w-full py-2.5 bg-indigo-600/80 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer"
                    >
                      <RefreshCcw className="w-3.5 h-3.5" />
                      Chơi Lại {activePlanet.name}
                    </button>
                    <button
                      onClick={onReturnToVAB}
                      className="w-full py-3 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer"
                    >
                      <Home className="w-4 h-4" />
                      Về Xưởng Lắp Ráp (Mua & Lắp Linh Kiện)
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Right-side Compact Vertical Map Progress Bar */}
      <aside className="w-20 bg-slate-900/95 border-l border-slate-800 h-full flex flex-col items-center justify-between py-4 px-2 shadow-xl z-20 shrink-0">
        <div className="flex flex-col items-center gap-1">
          <div
            className={`w-9 h-9 rounded-xl border flex items-center justify-center shadow transition-colors ${
              bossHud?.active
                ? 'bg-red-500/30 border-red-400 text-red-300'
                : 'bg-amber-500/20 border-amber-500/40 text-amber-400'
            }`}
          >
            {bossHud?.active ? <Skull className="w-4 h-4" /> : <Trophy className="w-4 h-4" />}
          </div>
          <span className="text-[10px] font-bold text-amber-400 whitespace-nowrap">
            {bossHud?.active ? 'Đấu Boss' : 'Đích Đến'}
          </span>
        </div>

        {/* Vertical Map Track with Boss Icon near Peak */}
        <div className="flex items-center justify-center relative my-3">
          <div className="w-3.5 h-56 bg-slate-950 rounded-full border border-slate-800 relative flex flex-col justify-end overflow-hidden p-0.5">
            <div
              className="w-full bg-gradient-to-t from-cyan-600 to-emerald-400 rounded-full transition-all duration-150"
              style={{ height: `${progressRatio * 100}%` }}
            />
          </div>

          {/* Boss Marker Icon on the Map Track */}
          <div
            className={`absolute -top-3 left-1/2 -translate-x-1/2 w-6 h-6 rounded-full border-2 flex items-center justify-center shadow ${
              bossHud?.active
                ? 'bg-red-600 border-red-300 text-white'
                : 'bg-slate-900 border-red-500/80 text-red-400'
            }`}
            title="Vị trí Boss UFO"
          >
            <Skull className="w-3 h-3" />
          </div>

          {/* Rocket Marker sliding on the Map Track */}
          <div
            className="absolute w-6 h-6 rounded-full bg-cyan-600 border-2 border-cyan-300 flex items-center justify-center text-white shadow-lg transition-all duration-150 left-1/2 -translate-x-1/2"
            style={{
              bottom: `calc(${progressRatio * 204}px)`
            }}
          >
            <Rocket className="w-3 h-3" />
          </div>
        </div>

        <div className="flex flex-col items-center gap-1.5 font-mono tabular-nums text-[11px] w-full">
          <div className="text-amber-400 font-bold flex items-center justify-center gap-1">
            <Trophy className="w-3 h-3" /> {trophies}
          </div>
          <div className="text-amber-400 font-bold flex items-center justify-center gap-1">
            <Coins className="w-3 h-3" /> {gold.toLocaleString()}
          </div>
        </div>
      </aside>
    </div>
  );
};
