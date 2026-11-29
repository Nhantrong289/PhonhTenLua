import React, { useEffect, useRef, useState } from 'react';
import { FlightTelemetry, RocketStage, GridPartItem, ShipUpgrades } from '../types';
import { GRID_PART_CATALOG, computeShipStats } from '../partCatalog';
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
  Shield,
  Pause,
  Play,
  Fuel,
  Gauge,
  ChevronUp,
  ChevronDown,
  ChevronLeft,
  ChevronRight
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

type BossArchetype =
  | 'ufo_scout'
  | 'ufo_mothership'
  | 'void_overlord'
  | 'solar_titan'
  | 'cryo_leviathan'
  | 'mecha_kraken'
  | 'astro_phoenix'
  | 'singularity_core';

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
  laserState: 'idle' | 'warning' | 'firing';
  laserX: number;
  laserTimer: number;
  dashState: 'idle' | 'telegraph' | 'dashing' | 'returning';
  dashTimer: number;
  dashDirX: number;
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

const getBossConfig = (level: number): {
  archetype: BossArchetype;
  name: string;
  skillLabel: string;
  maxHp: number;
  radius: number;
} => {
  const mod = (level - 1) % 8;
  const hpScale = 1 + (level - 1) * 0.4;
  switch (mod) {
    case 0:
      return {
        archetype: 'ufo_scout',
        name: `UFO Trinh Sát Zeta (Màn ${level})`,
        skillLabel: 'Kỹ năng: Loạt Đạn Plasma Ba Hướng',
        maxHp: Math.round(1000 * hpScale),
        radius: 56
      };
    case 1:
      return {
        archetype: 'ufo_mothership',
        name: `Mẫu Hạm Hủy Diệt Omega (Màn ${level})`,
        skillLabel: 'Kỹ năng: Tia Laser Quét & Mưa Thiên Thạch',
        maxHp: Math.round(1350 * hpScale),
        radius: 68
      };
    case 2:
      return {
        archetype: 'void_overlord',
        name: `Chiến Hạm Lõi Hư Không (Màn ${level})`,
        skillLabel: 'Kỹ năng: Vòng Đạn Xoắn Ốc & Lao Kích',
        maxHp: Math.round(1600 * hpScale),
        radius: 64
      };
    case 3:
      return {
        archetype: 'solar_titan',
        name: `Thần Khí Mặt Trời Helios (Màn ${level})`,
        skillLabel: 'Kỹ năng: Bão Cầu Lửa Tỏa Tròn & Tia Nắng',
        maxHp: Math.round(1750 * hpScale),
        radius: 66
      };
    case 4:
      return {
        archetype: 'cryo_leviathan',
        name: `Thủy Quái Băng Giá Cryo (Màn ${level})`,
        skillLabel: 'Kỹ năng: Mưa Mảnh Băng Đuổi Theo',
        maxHp: Math.round(1900 * hpScale),
        radius: 64
      };
    case 5:
      return {
        archetype: 'mecha_kraken',
        name: `Bạch Tuộc Cơ Khí Kraken (Màn ${level})`,
        skillLabel: 'Kỹ năng: Xúc Tu Quét & Đạn Từ Trường',
        maxHp: Math.round(2050 * hpScale),
        radius: 66
      };
    case 6:
      return {
        archetype: 'astro_phoenix',
        name: `Phượng Hoàng Vũ Trụ Fenix (Màn ${level})`,
        skillLabel: 'Kỹ năng: Vũ Điệu Lửa Chữ V & Lao Xoáy',
        maxHp: Math.round(2200 * hpScale),
        radius: 64
      };
    default:
      return {
        archetype: 'singularity_core',
        name: `Lõi Hố Đen Vĩnh Cửu (Màn ${level})`,
        skillLabel: 'Kỹ năng: Lực Hút Hố Đen & Xoáy Năng Lượng',
        maxHp: Math.round(2400 * hpScale),
        radius: 68
      };
  }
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
  onReturnToVAB,
  onUpdateFlightMetrics
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const shipStats = computeShipStats(gridState, upgrades);

  const [currentLevel, setCurrentLevel] = useState<number>(1);
  const [levelDistanceGoal, setLevelDistanceGoal] = useState<number>(28000);
  const [shipHp, setShipHp] = useState<number>(shipStats.maxHp);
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

  const levelRef = useRef(currentLevel);
  const goalRef = useRef(levelDistanceGoal);
  const gridRef = useRef(gridState);
  const statsRef = useRef(shipStats);
  const ownedRef = useRef(ownedPartIds);
  const pausedRef = useRef(isPaused);
  const metricsCallbackRef = useRef(onUpdateFlightMetrics);

  levelRef.current = currentLevel;
  goalRef.current = levelDistanceGoal;
  gridRef.current = gridState;
  statsRef.current = shipStats;
  ownedRef.current = ownedPartIds;
  pausedRef.current = isPaused;
  metricsCallbackRef.current = onUpdateFlightMetrics;

  const [bossHud, setBossHud] = useState<{
    active: boolean;
    name: string;
    skillLabel: string;
    hp: number;
    maxHp: number;
    archetype: BossArchetype;
  } | null>(null);

  const initialFuel = Math.max(8, shipStats.totalFuel || telemetry.maxFuelTons || 20);

  const stateRef = useRef({
    altitude: 0,
    cumulativeAltitudeBase: 0,
    speed: 0,
    maxSpeed: 0,
    fuel: initialFuel,
    maxFuel: initialFuel,
    hp: shipStats.maxHp,
    maxHp: shipStats.maxHp,
    shipX: 480,
    shipY: 500,
    initializedPos: false,
    velX: 0,
    velY: 0,
    tilt: 0,
    launchPhase: 'countdown' as 'countdown' | 'flying',
    countdownTimer: 3.0,
    liftoffTimer: 0,
    smokeSpawnAcc: 0,
    meteors: [] as Meteor[],
    coins: [] as Coin[],
    bombPickups: [] as BombPickup[],
    activeBombs: [] as ActiveBomb[],
    bossProjectiles: [] as BossProjectile[],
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
    levelWon: false,
    invulnerableTimer: 0
  });

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onReturnToVAB();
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
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [onReturnToVAB]);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const updateSize = () => {
      const rect = container.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        canvas.width = Math.floor(rect.width);
        canvas.height = Math.floor(rect.height);
        if (!stateRef.current.initializedPos) {
          stateRef.current.shipX = canvas.width / 2;
          stateRef.current.shipY = canvas.height * 0.78;
          stateRef.current.initializedPos = true;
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
    s.shipX = canvas ? canvas.width / 2 : 480;
    s.shipY = canvas ? canvas.height * 0.78 : 500;
    s.velX = 0;
    s.velY = 0;
    s.tilt = 0;
    s.meteors = [];
    s.coins = [];
    s.bombPickups = [];
    s.activeBombs = [];
    s.bossProjectiles = [];
    s.particles = [];
    s.floatingTexts = [];
    s.bombSpawnTimer = 1.2;
  };

  const handleSkipCountdown = () => {
    const s = stateRef.current;
    if (s.launchPhase !== 'countdown') return;
    s.launchPhase = 'flying';
    s.countdownTimer = 0;
    s.liftoffTimer = 0.01;
    s.invulnerableTimer = 1.6;
    setCountdownDisplay('PHÓNG!');
    setTimeout(() => setCountdownDisplay(null), 700);
  };

  const handleRestartGame = () => {
    const s = stateRef.current;
    const freshFuel = Math.max(8, statsRef.current.totalFuel || 18);
    s.altitude = 0;
    s.cumulativeAltitudeBase = 0;
    s.speed = 0;
    s.maxSpeed = 0;
    s.hp = statsRef.current.maxHp;
    s.maxHp = statsRef.current.maxHp;
    s.maxFuel = freshFuel;
    s.fuel = freshFuel;
    s.boss = null;
    s.isDead = false;
    s.levelWon = false;
    s.launchPhase = 'countdown';
    s.countdownTimer = 3.0;
    s.liftoffTimer = 0;
    s.invulnerableTimer = 2.0;
    resetArenaEntities();
    setCurrentLevel(1);
    setLevelDistanceGoal(28000);
    setIsPaused(false);
    setCountdownDisplay(3);
    setTotalAltitudeHud(0);
    setSpeedHud(0);
    setMaxSpeedReached(0);
    setFuelHudPct(100);
    setShipHp(s.hp);
    setBossHud(null);
    setGameOver(false);
    setChestModalOpen(false);
    setChestOpened(false);
    setChestReward(null);
  };

  const handleReviveGame = () => {
    const s = stateRef.current;
    s.hp = statsRef.current.maxHp;
    s.fuel = Math.max(s.fuel, s.maxFuel * 0.65);
    s.isDead = false;
    s.invulnerableTimer = 2.5;
    s.meteors = [];
    s.bossProjectiles = [];
    if (s.boss) {
      s.boss.laserState = 'idle';
      s.boss.dashState = 'idle';
      s.boss.y = s.boss.targetY;
    }
    const canvas = canvasRef.current;
    s.shipX = canvas ? canvas.width / 2 : 480;
    s.shipY = canvas ? canvas.height * 0.74 : 500;
    s.velX = 0;
    s.velY = 0;
    setIsPaused(false);
    setShipHp(s.hp);
    setFuelHudPct(Math.round((s.fuel / s.maxFuel) * 100));
    setGameOver(false);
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
    const s = stateRef.current;
    const nextLevel = currentLevel + 1;
    const nextGoal = levelDistanceGoal + 16000;
    s.cumulativeAltitudeBase += goalRef.current;
    setChestModalOpen(false);
    setChestOpened(false);
    setChestReward(null);
    setBossHud(null);
    setCurrentLevel(nextLevel);
    setLevelDistanceGoal(nextGoal);
    s.altitude = 0;
    s.hp = statsRef.current.maxHp;
    s.maxHp = statsRef.current.maxHp;
    s.fuel = s.maxFuel;
    s.boss = null;
    s.isDead = false;
    s.levelWon = false;
    s.launchPhase = 'flying';
    s.invulnerableTimer = 1.8;
    resetArenaEntities();
    setShipHp(s.hp);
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

    const spawnSmoke = (x: number, y: number, spreadX = 90, vy = 85, size = 12) => {
      const s = stateRef.current;
      s.particles.push({
        x: x + (Math.random() - 0.5) * 14,
        y,
        vx: (Math.random() - 0.5) * spreadX,
        vy: vy + Math.random() * 65,
        life: 0.75 + Math.random() * 0.45,
        maxLife: 1.2,
        color: Math.random() < 0.6 ? '#cbd5e1' : '#94a3b8',
        size: size + Math.random() * 8,
        isSmoke: true
      });
    };

    const damageShip = (reason: string) => {
      const s = stateRef.current;
      if (s.invulnerableTimer > 0 || s.isDead || s.levelWon || s.launchPhase === 'countdown') return;

      s.hp = Math.max(0, s.hp - 1);
      setShipHp(s.hp);
      spawnBurst(s.shipX, s.shipY, '#ef4444', 18, 260);
      s.floatingTexts.push({
        x: s.shipX,
        y: s.shipY - 30,
        text: '-1 Giáp',
        color: '#f87171',
        life: 0.9
      });

      if (s.hp <= 0) {
        s.isDead = true;
        metricsCallbackRef.current(
          s.cumulativeAltitudeBase + s.altitude,
          statsRef.current.totalThrust,
          false
        );
        setGameOver(true);
        setGameOverReason(reason);
      } else {
        s.invulnerableTimer = 1.6;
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
        if (s.invulnerableTimer > 0) {
          s.invulnerableTimer = Math.max(0, s.invulnerableTimer - dt);
        }

        // Handle Pre-Launch Countdown Sequence with 2D Ignition Fire & Smoke
        if (s.launchPhase === 'countdown') {
          const prevSec = Math.ceil(s.countdownTimer);
          s.countdownTimer = Math.max(0, s.countdownTimer - dt);
          const nextSec = Math.ceil(s.countdownTimer);
          if (nextSec !== prevSec) {
            setCountdownDisplay(nextSec > 0 ? nextSec : 'PHÓNG!');
          }

          // Engine pre-ignition smoke clouds during final 1.8s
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

          // Update particles during countdown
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
            s.invulnerableTimer = 1.6;
            setCountdownDisplay('PHÓNG!');
            setTimeout(() => setCountdownDisplay(prev => (prev === 'PHÓNG!' ? null : prev)), 750);
          }
        } else {
          if (s.liftoffTimer > 0 && s.liftoffTimer < 3.0) {
            s.liftoffTimer += dt;
          }

          const accel = stats.maneuverSpeed;
          let targetVelX = 0;
          let targetVelY = 0;

          if (keys.a || keys.A || keys.ArrowLeft) targetVelX -= accel;
          if (keys.d || keys.D || keys.ArrowRight) targetVelX += accel;
          if (keys.w || keys.W || keys.ArrowUp) targetVelY -= accel;
          if (keys.s || keys.S || keys.ArrowDown) targetVelY += accel;

          // Automatic upward liftoff surge right after 3-2-1 PHÓNG!
          if (s.liftoffTimer > 0 && s.liftoffTimer < 0.85 && targetVelY === 0) {
            targetVelY = -180;
          }

          s.velX += (targetVelX - s.velX) * 12 * dt;
          s.velY += (targetVelY - s.velY) * 12 * dt;

          s.shipX += s.velX * dt;
          s.shipY += s.velY * dt;

          const marginX = 65;
          const minY = s.boss?.active ? 190 : 90;
          const maxY = Math.max(minY + 40, canvas.height - 85);
          if (s.shipX < marginX) { s.shipX = marginX; s.velX = 0; }
          if (s.shipX > canvas.width - marginX) { s.shipX = canvas.width - marginX; s.velX = 0; }
          if (s.shipY < minY) { s.shipY = minY; s.velY = 0; }
          if (s.shipY > maxY) { s.shipY = maxY; s.velY = 0; }

          s.tilt = s.velX * 0.00028;

          const isBoosting = keys.w || keys.W || keys.ArrowUp;
          const isBraking = keys.s || keys.S || keys.ArrowDown;
          const fuelBurn = (isBoosting ? 0.34 : 0.14) * (s.fuel > 0 ? 1 : 0);
          s.fuel = Math.max(0, s.fuel - fuelBurn * dt);

          // Spawn 2D exhaust smoke & sparks during liftoff & flight
          s.smokeSpawnAcc += dt;
          const smokeInterval = s.liftoffTimer < 2.2 ? 0.035 : 0.065;
          if (s.smokeSpawnAcc >= smokeInterval) {
            s.smokeSpawnAcc = 0;
            spawnSmoke(s.shipX, s.shipY + 52, isBoosting ? 90 : 55, isBoosting ? 240 : 170, s.liftoffTimer < 1.8 ? 14 : 9);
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

          const twrBonus = Math.min(850, Math.max(120, stats.twr * 130));
          const forwardBoost = isBoosting ? 520 : isBraking ? -260 : 0;
          const climbRate = s.boss?.active
            ? 560
            : Math.max(680, 920 + twrBonus + forwardBoost);
          if (!s.boss?.active) {
            s.altitude = Math.min(goal, s.altitude + climbRate * dt);
          }
          s.speed = Math.round(climbRate + Math.hypot(s.velX, s.velY));
          if (s.speed > s.maxSpeed) {
            s.maxSpeed = s.speed;
          }

          if (s.fuel <= 0 && !s.isDead && !s.levelWon) {
            s.isDead = true;
            metricsCallbackRef.current(
              s.cumulativeAltitudeBase + s.altitude,
              statsRef.current.totalThrust,
              false
            );
            setGameOver(true);
            setGameOverReason('Nhiên liệu tên lửa đã cạn kiệt! Hãy lắp thêm bình nhiên liệu trong xưởng.');
          }

        // Trigger Boss Encounter when reaching the Boss icon at the top of the map bar
        if (!s.boss && s.altitude >= goal) {
          const cfg = getBossConfig(level);
          s.boss = {
            active: true,
            archetype: cfg.archetype,
            name: cfg.name,
            skillLabel: cfg.skillLabel,
            x: canvas.width / 2,
            y: -120,
            targetY: 135,
            vx: 150 + level * 20,
            hp: cfg.maxHp,
            maxHp: cfg.maxHp,
            radius: cfg.radius,
            phaseTimer: 0,
            attackCooldown: 1.8,
            laserState: 'idle',
            laserX: canvas.width / 2,
            laserTimer: 0,
            dashState: 'idle',
            dashTimer: 0,
            dashDirX: 0,
            spiralAngle: 0,
            hitFlash: 0,
            defeated: false,
            defeatTimer: 0
          };
          s.bombSpawnTimer = 0.8;
          setBossHud({
            active: true,
            name: cfg.name,
            skillLabel: cfg.skillLabel,
            hp: cfg.maxHp,
            maxHp: cfg.maxHp,
            archetype: cfg.archetype
          });
        }

        // Spawn Meteors (fewer during Boss unless Mothership storm)
        const meteorRate = s.boss?.active ? 0.008 : (0.028 + level * 0.004);
        if (Math.random() < meteorRate * (dt * 60)) {
          const mRadius = 17 + Math.random() * 14;
          const spawnX = Math.random() * Math.max(100, canvas.width - 140) + 70;
          s.meteors.push(
            createMeteor(
              spawnX,
              -50,
              (Math.random() - 0.5) * (65 + level * 14),
              290 + level * 42 + Math.random() * 130,
              mRadius
            )
          );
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

        // Boss Logic & Bomb Pickups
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
              setTrophies(t => t + 1);
              metricsCallbackRef.current(
                s.cumulativeAltitudeBase + s.altitude,
                statsRef.current.totalThrust,
                true
              );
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
              s.bombSpawnTimer = 2.0 + Math.random() * 0.9;
              s.bombPickups.push({
                x: 80 + Math.random() * Math.max(120, canvas.width - 160),
                y: -30,
                vx: (Math.random() - 0.5) * 50,
                vy: 155,
                radius: 19,
                pulse: 0
              });
            }

            // Boss Archetype-Specific Skills
            boss.attackCooldown -= dt;
            if (boss.archetype === 'ufo_scout') {
              // Skill: Triple Plasma Spread
              if (boss.attackCooldown <= 0) {
                boss.attackCooldown = Math.max(1.1, 1.85 - level * 0.08);
                const dx = s.shipX - boss.x;
                const dy = s.shipY - boss.y;
                const baseAngle = Math.atan2(dy, dx);
                [-0.28, 0, 0.28].forEach(offset => {
                  const ang = baseAngle + offset;
                  const spd = 290 + level * 20;
                  s.bossProjectiles.push({
                    x: boss.x,
                    y: boss.y + 24,
                    vx: Math.cos(ang) * spd,
                    vy: Math.sin(ang) * spd,
                    radius: 8,
                    color: '#34d399'
                  });
                });
              }
            } else if (boss.archetype === 'ufo_mothership') {
              // Skill: Telegraphed Vertical Laser Beam + Meteor Barrage
              if (boss.laserState === 'idle' && boss.attackCooldown <= 0) {
                boss.laserState = 'warning';
                boss.laserX = boss.x;
                boss.laserTimer = 1.05;
                // Summon 2 fast meteors on the sides
                s.meteors.push(createMeteor(Math.max(70, boss.x - 180), -40, 0, 360, 22));
                s.meteors.push(createMeteor(Math.min(canvas.width - 70, boss.x + 180), -40, 0, 360, 22));
              } else if (boss.laserState === 'warning') {
                boss.laserTimer -= dt;
                boss.laserX += (s.shipX - boss.laserX) * 2.2 * dt;
                if (boss.laserTimer <= 0) {
                  boss.laserState = 'firing';
                  boss.laserTimer = 0.85;
                }
              } else if (boss.laserState === 'firing') {
                boss.laserTimer -= dt;
                if (Math.abs(s.shipX - boss.laserX) < 34) {
                  damageShip('Trúng tia laser hủy diệt của Mẫu Hạm UFO!');
                }
                if (boss.laserTimer <= 0) {
                  boss.laserState = 'idle';
                  boss.attackCooldown = 2.1;
                }
              }
            } else if (boss.archetype === 'void_overlord') {
              // Skill: Spiral Energy Volley + Dash Strike
              if (boss.dashState === 'idle') {
                if (boss.attackCooldown <= 0) {
                  boss.spiralAngle += 0.55;
                  const count = 6;
                  for (let k = 0; k < count; k++) {
                    const ang = boss.spiralAngle + (k * Math.PI * 2) / count;
                    const spd = 230 + level * 15;
                    s.bossProjectiles.push({
                      x: boss.x,
                      y: boss.y,
                      vx: Math.cos(ang) * spd,
                      vy: Math.sin(ang) * spd,
                      radius: 8,
                      color: '#c084fc'
                    });
                  }
                  if (Math.floor(boss.phaseTimer) % 6 === 5) {
                    boss.dashState = 'telegraph';
                    boss.dashTimer = 0.9;
                  }
                  boss.attackCooldown = 0.75;
                }
              } else if (boss.dashState === 'telegraph') {
                boss.dashTimer -= dt;
                if (boss.dashTimer <= 0) {
                  boss.dashState = 'dashing';
                  boss.dashTimer = 0.65;
                }
              } else if (boss.dashState === 'dashing') {
                boss.dashTimer -= dt;
                boss.y += 580 * dt;
                if (Math.hypot(s.shipX - boss.x, s.shipY - boss.y) < boss.radius + 32) {
                  damageShip('Bị Chiến Hạm Hư Không lao trúng!');
                }
                if (boss.dashTimer <= 0 || boss.y > canvas.height - 180) {
                  boss.dashState = 'returning';
                }
              } else if (boss.dashState === 'returning') {
                boss.y -= 380 * dt;
                if (boss.y <= boss.targetY) {
                  boss.y = boss.targetY;
                  boss.dashState = 'idle';
                  boss.attackCooldown = 1.2;
                }
              }
            } else if (boss.archetype === 'solar_titan') {
              // Skill: 8-way Solar Fireball Burst + Twin Aimed Heat Bolts
              if (boss.attackCooldown <= 0) {
                boss.attackCooldown = Math.max(1.15, 1.8 - level * 0.05);
                boss.spiralAngle += 0.35;
                for (let k = 0; k < 8; k++) {
                  const ang = boss.spiralAngle + (k * Math.PI * 2) / 8;
                  const spd = 240 + level * 14;
                  s.bossProjectiles.push({
                    x: boss.x,
                    y: boss.y,
                    vx: Math.cos(ang) * spd,
                    vy: Math.sin(ang) * spd,
                    radius: 8.5,
                    color: '#fb923c'
                  });
                }
                const aimAng = Math.atan2(s.shipY - boss.y, s.shipX - boss.x);
                [-0.14, 0.14].forEach(offset => {
                  const spd = 340 + level * 16;
                  s.bossProjectiles.push({
                    x: boss.x,
                    y: boss.y + 20,
                    vx: Math.cos(aimAng + offset) * spd,
                    vy: Math.sin(aimAng + offset) * spd,
                    radius: 7,
                    color: '#fef08a'
                  });
                });
              }
            } else if (boss.archetype === 'cryo_leviathan') {
              // Skill: Aimed 3-Shard Ice Bursts + Sweeping Frost Hail
              if (boss.attackCooldown <= 0) {
                boss.attackCooldown = Math.max(0.95, 1.45 - level * 0.04);
                const aimAng = Math.atan2(s.shipY - boss.y, s.shipX - boss.x);
                [-0.22, 0, 0.22].forEach(offset => {
                  const spd = 350 + level * 18;
                  s.bossProjectiles.push({
                    x: boss.x,
                    y: boss.y + 24,
                    vx: Math.cos(aimAng + offset) * spd,
                    vy: Math.sin(aimAng + offset) * spd,
                    radius: 7.5,
                    color: '#38bdf8'
                  });
                });
                // Alternating sweeping frost hail
                const hailCount = 4;
                for (let h = 0; h < hailCount; h++) {
                  const hx = boss.x - 150 + h * 100;
                  s.bossProjectiles.push({
                    x: Math.max(50, Math.min(canvas.width - 50, hx)),
                    y: boss.y + 16,
                    vx: Math.sin(boss.phaseTimer * 2 + h) * 65,
                    vy: 260 + level * 14,
                    radius: 6.5,
                    color: '#bae6fd'
                  });
                }
              }
            } else if (boss.archetype === 'mecha_kraken') {
              // Skill: Waving Tentacle Magnetic Orbs
              if (boss.attackCooldown <= 0) {
                boss.attackCooldown = Math.max(1.0, 1.55 - level * 0.04);
                const tentacleOffsets = [-46, -18, 18, 46];
                tentacleOffsets.forEach((ox, idx) => {
                  s.bossProjectiles.push({
                    x: boss.x + ox,
                    y: boss.y + 38,
                    vx: ox * 1.4,
                    vy: 255 + level * 14,
                    radius: 8,
                    color: idx % 2 === 0 ? '#f43f5e' : '#f59e0b',
                    waveAmp: 95,
                    wavePhase: idx * 1.4,
                    age: 0
                  });
                });
              }
            } else if (boss.archetype === 'astro_phoenix') {
              // Skill: V-Formation Fire Waves + Fast Diagonal Swoop Strike
              if (boss.dashState === 'idle') {
                if (boss.attackCooldown <= 0) {
                  boss.attackCooldown = 1.25;
                  // V-formation 5 fireballs
                  for (let v = -2; v <= 2; v++) {
                    s.bossProjectiles.push({
                      x: boss.x + v * 26,
                      y: boss.y + Math.abs(v) * 14 + 16,
                      vx: v * 58,
                      vy: 315 + level * 15,
                      radius: 8,
                      color: v === 0 ? '#fef08a' : '#ef4444'
                    });
                  }
                  if (Math.floor(boss.phaseTimer) % 5 === 4) {
                    boss.dashState = 'telegraph';
                    boss.dashTimer = 0.75;
                    boss.dashDirX = Math.max(-280, Math.min(280, (s.shipX - boss.x) * 1.1));
                  }
                }
              } else if (boss.dashState === 'telegraph') {
                boss.dashTimer -= dt;
                if (boss.dashTimer <= 0) {
                  boss.dashState = 'dashing';
                  boss.dashTimer = 0.62;
                }
              } else if (boss.dashState === 'dashing') {
                boss.dashTimer -= dt;
                boss.x += boss.dashDirX * dt;
                boss.y += 590 * dt;
                if (Math.hypot(s.shipX - boss.x, s.shipY - boss.y) < boss.radius + 30) {
                  damageShip('Bị Phượng Hoàng Vũ Trụ lao xoáy trúng!');
                }
                if (boss.dashTimer <= 0 || boss.y > canvas.height - 190) {
                  boss.dashState = 'returning';
                }
              } else if (boss.dashState === 'returning') {
                boss.y -= 420 * dt;
                if (boss.y <= boss.targetY) {
                  boss.y = boss.targetY;
                  boss.dashState = 'idle';
                  boss.attackCooldown = 1.1;
                }
              }
            } else if (boss.archetype === 'singularity_core') {
              // Skill: Subtle Gravitational Pull + Dual Counter-Rotating Spiral Streams
              const pullDx = boss.x - s.shipX;
              const pullDy = boss.y - s.shipY;
              const pullDist = Math.max(80, Math.hypot(pullDx, pullDy));
              const pullStrength = 85;
              s.shipX += (pullDx / pullDist) * pullStrength * dt;
              s.shipY += (pullDy / pullDist) * (pullStrength * 0.65) * dt;

              if (boss.attackCooldown <= 0) {
                boss.attackCooldown = Math.max(0.45, 0.72 - level * 0.02);
                boss.spiralAngle += 0.42;
                for (let k = 0; k < 3; k++) {
                  const angA = boss.spiralAngle + (k * Math.PI * 2) / 3;
                  const angB = -boss.spiralAngle + (k * Math.PI * 2) / 3;
                  const spd = 235 + level * 12;
                  s.bossProjectiles.push({
                    x: boss.x,
                    y: boss.y,
                    vx: Math.cos(angA) * spd,
                    vy: Math.sin(angA) * spd,
                    radius: 7.5,
                    color: '#a855f7'
                  });
                  s.bossProjectiles.push({
                    x: boss.x,
                    y: boss.y,
                    vx: Math.cos(angB) * spd,
                    vy: Math.sin(angB) * spd,
                    radius: 7,
                    color: '#22d3ee'
                  });
                }
              }
            }
          }
        }

        // Update Bomb Pickups & Launch Bomb when collected
        for (let i = s.bombPickups.length - 1; i >= 0; i--) {
          const b = s.bombPickups[i];
          b.x += b.vx * dt;
          b.y += b.vy * dt;
          b.pulse += dt * 6;
          if (b.x < 50 || b.x > canvas.width - 50) b.vx *= -1;

          if (Math.hypot(b.x - s.shipX, b.y - s.shipY) < b.radius + 36) {
            s.bombPickups.splice(i, 1);
            // Throw a homing bomb from our ship directly at the Boss!
            s.activeBombs.push({
              x: s.shipX,
              y: s.shipY - 24,
              vx: 0,
              vy: -520,
              damage: stats.bombDamage,
              trail: []
            });
            s.floatingTexts.push({
              x: s.shipX,
              y: s.shipY - 40,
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
              boss.hp = Math.max(0, boss.hp - ab.damage);
              boss.hitFlash = 0.22;
              spawnBurst(ab.x, ab.y, '#f97316', 24, 300);
              spawnBurst(ab.x, ab.y, '#fef08a', 12, 180);
              s.floatingTexts.push({
                x: boss.x + (Math.random() - 0.5) * 40,
                y: boss.y + 10,
                text: `-${ab.damage}`,
                color: '#fb923c',
                life: 0.95
              });
              s.activeBombs.splice(i, 1);

              if (boss.hp <= 0) {
                boss.defeated = true;
                boss.defeatTimer = 1.1;
                boss.laserState = 'idle';
                boss.dashState = 'idle';
                s.bossProjectiles = [];
                spawnBurst(boss.x, boss.y, '#fbbf24', 45, 360);
              }
            }
          } else {
            ab.y -= 600 * dt;
            if (ab.y < -50) s.activeBombs.splice(i, 1);
          }
        }

        // Update Boss Projectiles & Collision
        for (let i = s.bossProjectiles.length - 1; i >= 0; i--) {
          const p = s.bossProjectiles[i];
          p.age = (p.age || 0) + dt;
          const waveVx = p.waveAmp ? Math.cos(p.age * 5 + (p.wavePhase || 0)) * p.waveAmp : 0;
          p.x += (p.vx + waveVx) * dt;
          p.y += p.vy * dt;
          if (Math.hypot(p.x - s.shipX, p.y - s.shipY) < p.radius + 22) {
            s.bossProjectiles.splice(i, 1);
            damageShip('Trúng đạn năng lượng của Boss!');
            continue;
          }
          if (p.y > canvas.height + 40 || p.y < -40 || p.x < -40 || p.x > canvas.width + 40) {
            s.bossProjectiles.splice(i, 1);
          }
        }

        // Meteor Block-Accurate Hitbox Collision
        const cellSize = 24;
        const centerR = 5;
        const centerC = 4;
        const gridEntries = Object.entries(currentGrid);
        let meteorHit = false;

        if (s.invulnerableTimer <= 0) {
          for (const [key, part] of gridEntries) {
            if (!part) continue;
            const [rStr, cStr] = key.split('-');
            const r = parseInt(rStr, 10);
            const c = parseInt(cStr, 10);
            const blockX = s.shipX + (c - centerC) * cellSize;
            const blockY = s.shipY + (r - centerR) * cellSize;

            for (let mIdx = s.meteors.length - 1; mIdx >= 0; mIdx--) {
              const m = s.meteors[mIdx];
              if (Math.hypot(m.x - blockX, m.y - blockY) < m.radius + cellSize * 0.38) {
                meteorHit = true;
                spawnBurst(m.x, m.y, '#fb923c', 16, 200);
                s.meteors.splice(mIdx, 1);
                break;
              }
            }
            if (meteorHit) break;
          }
        }

        if (meteorHit) {
          damageShip('Thiên thạch đã va chạm vào thân phi thuyền!');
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

        for (let i = s.coins.length - 1; i >= 0; i--) {
          const c = s.coins[i];
          c.y += c.vy * dt;
          c.pulse += dt * 4;

          let collected = Math.hypot(c.x - s.shipX, c.y - s.shipY) < c.radius + 32;
          if (!collected) {
            for (const [key, part] of gridEntries) {
              if (!part) continue;
              const [rStr, cStr] = key.split('-');
              const bx = s.shipX + (parseInt(cStr, 10) - centerC) * cellSize;
              const by = s.shipY + (parseInt(rStr, 10) - centerR) * cellSize;
              if (Math.hypot(c.x - bx, c.y - by) < c.radius + 16) {
                collected = true;
                break;
              }
            }
          }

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

        // Particles & Floating Texts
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

          if (s.boss) {
            setBossHud({
              active: s.boss.active,
              name: s.boss.name,
              skillLabel: s.boss.skillLabel,
              hp: s.boss.hp,
              maxHp: s.boss.maxHp,
              archetype: s.boss.archetype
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

      const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
      gradient.addColorStop(0, '#020617');
      gradient.addColorStop(0.5, '#090d16');
      gradient.addColorStop(1, '#0f172a');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Scrolling starfield (static during countdown, scrolls in flight)
      ctx.fillStyle = '#ffffff';
      const starScroll = s.launchPhase === 'countdown' ? 0 : (s.altitude * 0.35) + currentTime * 0.04;
      for (let i = 0; i < 140; i++) {
        const sx = (i * 137) % Math.max(1, canvas.width);
        const sy = ((i * 91) + starScroll) % Math.max(1, canvas.height);
        const size = i % 3 === 0 ? 2.6 : i % 2 === 0 ? 1.8 : 1.2;
        ctx.globalAlpha = 0.5 + (i % 5) * 0.09;
        ctx.fillRect(sx, sy, size, size);
      }
      ctx.globalAlpha = 1.0;

      // Distant planet
      ctx.save();
      const px = canvas.width - 140;
      const py = 150;
      ctx.beginPath();
      ctx.arc(px, py, 68, 0, Math.PI * 2);
      const planetGrad = ctx.createRadialGradient(px - 20, py - 20, 10, px, py, 68);
      planetGrad.addColorStop(0, '#38bdf8');
      planetGrad.addColorStop(0.7, '#1e3a8a');
      planetGrad.addColorStop(1, '#0f172a');
      ctx.fillStyle = planetGrad;
      ctx.fill();
      ctx.restore();

      // 2D Launchpad & Release Clamps during countdown and early liftoff
      if (level === 1 && (s.launchPhase === 'countdown' || s.liftoffTimer < 2.2)) {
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

      // Render Boss Laser Beam (Telegraph / Firing)
      if (s.boss && s.boss.active && !s.boss.defeated && s.boss.laserState !== 'idle') {
        const lx = s.boss.laserX;
        if (s.boss.laserState === 'warning') {
          ctx.save();
          ctx.strokeStyle = 'rgba(239, 68, 68, 0.7)';
          ctx.setLineDash([10, 8]);
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(lx, s.boss.y + 30);
          ctx.lineTo(lx, canvas.height);
          ctx.stroke();
          ctx.restore();
        } else if (s.boss.laserState === 'firing') {
          ctx.save();
          const beamGrad = ctx.createLinearGradient(lx - 26, 0, lx + 26, 0);
          beamGrad.addColorStop(0, 'rgba(239, 68, 68, 0)');
          beamGrad.addColorStop(0.3, 'rgba(239, 68, 68, 0.85)');
          beamGrad.addColorStop(0.5, '#ffffff');
          beamGrad.addColorStop(0.7, 'rgba(239, 68, 68, 0.85)');
          beamGrad.addColorStop(1, 'rgba(239, 68, 68, 0)');
          ctx.fillStyle = beamGrad;
          ctx.fillRect(lx - 28, s.boss.y + 20, 56, canvas.height);
          ctx.restore();
        }
      }

      // Render Boss
      if (s.boss && s.boss.active && !s.boss.defeated) {
        const b = s.boss;
        ctx.save();
        ctx.translate(b.x, b.y);

        if (b.dashState === 'telegraph') {
          ctx.strokeStyle = b.archetype === 'astro_phoenix' ? 'rgba(249, 115, 22, 0.85)' : 'rgba(192, 132, 252, 0.8)';
          ctx.setLineDash([8, 8]);
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(0, b.radius * 0.6);
          ctx.lineTo(b.archetype === 'astro_phoenix' ? b.dashDirX * 0.62 : 0, canvas.height - b.y);
          ctx.stroke();
          ctx.setLineDash([]);
        }

        if (b.archetype === 'ufo_scout') {
          // Classic UFO Flying Saucer
          const glow = ctx.createRadialGradient(0, 12, 6, 0, 26, 70);
          glow.addColorStop(0, 'rgba(52, 211, 153, 0.45)');
          glow.addColorStop(1, 'transparent');
          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.arc(0, 20, 70, 0, Math.PI * 2);
          ctx.fill();

          ctx.beginPath();
          ctx.arc(0, -10, 28, Math.PI, 0);
          ctx.fillStyle = b.hitFlash > 0 ? '#ffffff' : '#38bdf8';
          ctx.fill();
          ctx.strokeStyle = '#bae6fd';
          ctx.lineWidth = 2;
          ctx.stroke();

          ctx.beginPath();
          ctx.ellipse(0, 4, b.radius, 19, 0, 0, Math.PI * 2);
          const hullGrad = ctx.createLinearGradient(-b.radius, -10, b.radius, 20);
          hullGrad.addColorStop(0, b.hitFlash > 0 ? '#fca5a5' : '#cbd5e1');
          hullGrad.addColorStop(0.5, b.hitFlash > 0 ? '#ffffff' : '#64748b');
          hullGrad.addColorStop(1, '#1e293b');
          ctx.fillStyle = hullGrad;
          ctx.fill();
          ctx.strokeStyle = '#94a3b8';
          ctx.lineWidth = 2;
          ctx.stroke();

          for (let li = -2; li <= 2; li++) {
            const on = Math.floor(b.phaseTimer * 6 + li + 3) % 2 === 0;
            ctx.beginPath();
            ctx.arc(li * 18, 4, 4, 0, Math.PI * 2);
            ctx.fillStyle = on ? '#34d399' : '#065f46';
            ctx.fill();
          }
        } else if (b.archetype === 'ufo_mothership') {
          ctx.beginPath();
          ctx.moveTo(-b.radius, 0);
          ctx.lineTo(-34, -28);
          ctx.lineTo(34, -28);
          ctx.lineTo(b.radius, 0);
          ctx.lineTo(40, 24);
          ctx.lineTo(-40, 24);
          ctx.closePath();
          ctx.fillStyle = b.hitFlash > 0 ? '#ffffff' : '#475569';
          ctx.fill();
          ctx.strokeStyle = '#f87171';
          ctx.lineWidth = 2.5;
          ctx.stroke();

          ctx.beginPath();
          ctx.arc(0, 2, 18, 0, Math.PI * 2);
          ctx.fillStyle = b.laserState === 'firing' ? '#ffffff' : '#ef4444';
          ctx.fill();
          ctx.strokeStyle = '#fca5a5';
          ctx.lineWidth = 3;
          ctx.stroke();
        } else if (b.archetype === 'void_overlord') {
          ctx.save();
          ctx.rotate(b.phaseTimer * 1.4);
          ctx.strokeStyle = '#a855f7';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(0, 0, b.radius - 6, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();

          ctx.beginPath();
          ctx.moveTo(0, -42);
          ctx.lineTo(52, 0);
          ctx.lineTo(0, 42);
          ctx.lineTo(-52, 0);
          ctx.closePath();
          ctx.fillStyle = b.hitFlash > 0 ? '#ffffff' : '#3b0764';
          ctx.fill();
          ctx.strokeStyle = '#c084fc';
          ctx.lineWidth = 2.5;
          ctx.stroke();

          ctx.beginPath();
          ctx.arc(0, 0, 15, 0, Math.PI * 2);
          ctx.fillStyle = '#e879f9';
          ctx.fill();
        } else if (b.archetype === 'solar_titan') {
          // Radiant Golden Sun Battleship with Rotating Corona Rays
          ctx.save();
          ctx.rotate(b.phaseTimer * 0.9);
          for (let r = 0; r < 12; r++) {
            const ang = (r * Math.PI * 2) / 12;
            ctx.beginPath();
            ctx.moveTo(Math.cos(ang - 0.14) * 34, Math.sin(ang - 0.14) * 34);
            ctx.lineTo(Math.cos(ang) * (b.radius + 4), Math.sin(ang) * (b.radius + 4));
            ctx.lineTo(Math.cos(ang + 0.14) * 34, Math.sin(ang + 0.14) * 34);
            ctx.closePath();
            ctx.fillStyle = b.hitFlash > 0 ? '#ffffff' : '#f59e0b';
            ctx.fill();
          }
          ctx.restore();

          const sunGrad = ctx.createRadialGradient(0, 0, 8, 0, 0, 42);
          sunGrad.addColorStop(0, '#ffffff');
          sunGrad.addColorStop(0.4, '#fef08a');
          sunGrad.addColorStop(0.85, '#f97316');
          sunGrad.addColorStop(1, '#b45309');
          ctx.beginPath();
          ctx.arc(0, 0, 40, 0, Math.PI * 2);
          ctx.fillStyle = b.hitFlash > 0 ? '#ffffff' : sunGrad;
          ctx.fill();
          ctx.strokeStyle = '#fde047';
          ctx.lineWidth = 2.5;
          ctx.stroke();
        } else if (b.archetype === 'cryo_leviathan') {
          // Sharp Crystalline Cyan-Ice Warship
          const iceAura = ctx.createRadialGradient(0, 0, 12, 0, 0, b.radius + 10);
          iceAura.addColorStop(0, 'rgba(56, 189, 248, 0.35)');
          iceAura.addColorStop(1, 'transparent');
          ctx.fillStyle = iceAura;
          ctx.beginPath();
          ctx.arc(0, 0, b.radius + 10, 0, Math.PI * 2);
          ctx.fill();

          // Jagged ice wings
          ctx.beginPath();
          ctx.moveTo(0, -34);
          ctx.lineTo(26, -12);
          ctx.lineTo(b.radius, -18);
          ctx.lineTo(44, 14);
          ctx.lineTo(18, 36);
          ctx.lineTo(0, 24);
          ctx.lineTo(-18, 36);
          ctx.lineTo(-44, 14);
          ctx.lineTo(-b.radius, -18);
          ctx.lineTo(-26, -12);
          ctx.closePath();
          const iceGrad = ctx.createLinearGradient(0, -34, 0, 36);
          iceGrad.addColorStop(0, b.hitFlash > 0 ? '#ffffff' : '#bae6fd');
          iceGrad.addColorStop(0.5, b.hitFlash > 0 ? '#ffffff' : '#0284c7');
          iceGrad.addColorStop(1, '#0f172a');
          ctx.fillStyle = iceGrad;
          ctx.fill();
          ctx.strokeStyle = '#7dd3fc';
          ctx.lineWidth = 2.5;
          ctx.stroke();

          // Diamond cryo core
          ctx.beginPath();
          ctx.moveTo(0, -14);
          ctx.lineTo(12, 0);
          ctx.lineTo(0, 16);
          ctx.lineTo(-12, 0);
          ctx.closePath();
          ctx.fillStyle = '#e0f2fe';
          ctx.fill();
        } else if (b.archetype === 'mecha_kraken') {
          // Dark-Steel Cybernetic Cephalopod UFO with 4 Waving Mechanical Tentacles
          const tentacleXs = [-40, -14, 14, 40];
          tentacleXs.forEach((tx, idx) => {
            const sway = Math.sin(b.phaseTimer * 4.5 + idx * 1.2) * 14;
            ctx.beginPath();
            ctx.moveTo(tx * 0.7, 10);
            ctx.quadraticCurveTo(tx + sway, 32, tx * 1.15 - sway * 0.6, 52);
            ctx.strokeStyle = '#64748b';
            ctx.lineWidth = 7;
            ctx.lineCap = 'round';
            ctx.stroke();

            ctx.beginPath();
            ctx.arc(tx * 1.15 - sway * 0.6, 52, 5, 0, Math.PI * 2);
            ctx.fillStyle = idx % 2 === 0 ? '#f43f5e' : '#f59e0b';
            ctx.fill();
          });

          // Armored dome
          ctx.beginPath();
          ctx.arc(0, 2, 38, Math.PI, 0);
          ctx.lineTo(44, 18);
          ctx.lineTo(-44, 18);
          ctx.closePath();
          ctx.fillStyle = b.hitFlash > 0 ? '#ffffff' : '#334155';
          ctx.fill();
          ctx.strokeStyle = '#f43f5e';
          ctx.lineWidth = 2.5;
          ctx.stroke();

          // Twin glowing eyes
          [-16, 16].forEach(ex => {
            ctx.beginPath();
            ctx.arc(ex, 0, 6.5, 0, Math.PI * 2);
            ctx.fillStyle = '#fb7185';
            ctx.fill();
          });
        } else if (b.archetype === 'astro_phoenix') {
          // Blazing Crimson-Gold Winged Phoenix Craft
          const flap = Math.sin(b.phaseTimer * 6) * 10;
          ctx.beginPath();
          ctx.moveTo(0, -34);
          ctx.lineTo(18, -10);
          ctx.lineTo(b.radius + 4, -22 + flap);
          ctx.lineTo(38, 18 + flap * 0.5);
          ctx.lineTo(14, 12);
          ctx.lineTo(0, 38);
          ctx.lineTo(-14, 12);
          ctx.lineTo(-38, 18 + flap * 0.5);
          ctx.lineTo(-b.radius - 4, -22 + flap);
          ctx.lineTo(-18, -10);
          ctx.closePath();
          const phGrad = ctx.createLinearGradient(0, -34, 0, 38);
          phGrad.addColorStop(0, b.hitFlash > 0 ? '#ffffff' : '#fef08a');
          phGrad.addColorStop(0.45, b.hitFlash > 0 ? '#ffffff' : '#ef4444');
          phGrad.addColorStop(1, '#9a3412');
          ctx.fillStyle = phGrad;
          ctx.fill();
          ctx.strokeStyle = '#fbbf24';
          ctx.lineWidth = 2.5;
          ctx.stroke();

          ctx.beginPath();
          ctx.arc(0, 0, 11, 0, Math.PI * 2);
          ctx.fillStyle = '#fef08a';
          ctx.fill();
        } else {
          // Singularity Core: Black Hole Sphere + Dual Counter-Rotating Accretion Rings
          ctx.save();
          ctx.rotate(b.phaseTimer * 2.2);
          ctx.strokeStyle = '#a855f7';
          ctx.lineWidth = 4;
          ctx.setLineDash([22, 10]);
          ctx.beginPath();
          ctx.arc(0, 0, b.radius - 2, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();

          ctx.save();
          ctx.rotate(-b.phaseTimer * 2.8);
          ctx.strokeStyle = '#22d3ee';
          ctx.lineWidth = 3;
          ctx.setLineDash([14, 10]);
          ctx.beginPath();
          ctx.arc(0, 0, b.radius - 16, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();

          // Event horizon core
          ctx.beginPath();
          ctx.arc(0, 0, 28, 0, Math.PI * 2);
          ctx.fillStyle = b.hitFlash > 0 ? '#ffffff' : '#020617';
          ctx.fill();
          ctx.strokeStyle = '#e879f9';
          ctx.lineWidth = 3;
          ctx.stroke();
        }
        ctx.restore();
      }

      // Render Upgraded Aerospace Rocket
      ctx.save();
      ctx.translate(s.shipX, s.shipY);
      ctx.rotate(s.tilt);

      const cellSize = 24;
      const centerR = 5;
      const centerC = 4;
      const gridEntries = Object.entries(currentGrid);

      // 1. Per-Engine Animated Mach-Diamond Exhaust Plumes
      if (!s.isDead && (s.launchPhase === 'flying' || s.countdownTimer <= 1.25)) {
        const isBoosting = keys.w || keys.W || keys.ArrowUp;
        const isBraking = keys.s || keys.S || keys.ArrowDown;
        const boostMult = s.launchPhase === 'countdown'
          ? 0.85
          : isBoosting ? 1.45 : isBraking ? 0.7 : 1.0;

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

      if (s.invulnerableTimer > 0) {
        ctx.save();
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.85)';
        ctx.lineWidth = 2.5;
        ctx.setLineDash([8, 5]);
        ctx.beginPath();
        ctx.arc(0, 0, 68, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // 2. Render Each Aerospace Part with 3D Cylindrical Shading & True Geometry
      const half = cellSize / 2;
      gridEntries.forEach(([key, part]) => {
        if (!part) return;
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

        ctx.restore();
      });

      ctx.restore();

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

      // Render Boss Projectiles
      s.bossProjectiles.forEach(p => {
        ctx.save();
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = '#ffffff';
        ctx.stroke();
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

        {/* Top-Left Telemetry & Controls HUD */}
        <div className="absolute top-3 left-3 sm:top-5 sm:left-5 bg-slate-900/90 border border-indigo-500/30 p-3 sm:p-4 rounded-2xl text-xs text-white flex flex-col gap-2 shadow-2xl backdrop-blur-md w-60 sm:w-72 z-30">
          <div className="flex justify-between items-center gap-1.5">
            <span className="text-cyan-400 font-bold tracking-wide">Màn {currentLevel}</span>
            <div className="flex items-center gap-1.5">
              <span className="font-mono tabular-nums text-amber-400 font-semibold flex items-center gap-1 mr-1">
                <Coins className="w-3.5 h-3.5" />
                {gold.toLocaleString()}
              </span>
              <button
                onClick={() => setIsPaused(p => !p)}
                disabled={gameOver || chestModalOpen}
                className="px-2 py-1.5 bg-indigo-600/80 hover:bg-indigo-500 disabled:opacity-40 text-white rounded-lg text-[11px] flex items-center gap-1 font-semibold transition-colors cursor-pointer"
                title="Tạm dừng / Tiếp tục (P)"
              >
                {isPaused ? <Play className="w-3 h-3" /> : <Pause className="w-3 h-3" />}
              </button>
              <button
                onClick={onReturnToVAB}
                className="px-2 py-1.5 bg-red-600/90 hover:bg-red-500 text-white rounded-lg text-[11px] flex items-center gap-1 font-semibold transition-colors cursor-pointer whitespace-nowrap"
                title="Thoát về Xưởng Lắp Ráp (Esc)"
              >
                <LogOut className="w-3 h-3" />
                Thoát
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-1.5 font-mono tabular-nums text-[11px]">
            <div className="bg-slate-950/80 border border-slate-800 rounded-lg px-2 py-1.5 flex items-center justify-between">
              <span className="text-emerald-400 flex items-center gap-1">
                <Shield className="w-3 h-3" /> Giáp
              </span>
              <strong className="text-white">{shipHp}/{shipStats.maxHp}</strong>
            </div>
            <div className="bg-slate-950/80 border border-slate-800 rounded-lg px-2 py-1.5 flex items-center justify-between">
              <span className="text-cyan-400">Độ cao</span>
              <strong className="text-white">{Math.round(totalAltitudeHud).toLocaleString()} m</strong>
            </div>
            <div className="bg-slate-950/80 border border-slate-800 rounded-lg px-2 py-1.5 flex items-center justify-between">
              <span className="text-indigo-300 flex items-center gap-1">
                <Gauge className="w-3 h-3" /> Tốc độ
              </span>
              <strong className="text-white">{speedHud.toLocaleString()} m/s</strong>
            </div>
            <div className="bg-slate-950/80 border border-slate-800 rounded-lg px-2 py-1.5 flex items-center justify-between">
              <span className="text-amber-300">Lực đẩy</span>
              <strong className="text-white">{shipStats.totalThrust} kN</strong>
            </div>
          </div>

          {/* Live Fuel Bar */}
          <div className="space-y-1">
            <div className="flex items-center justify-between text-[11px] font-mono tabular-nums">
              <span className="text-cyan-300 flex items-center gap-1 font-semibold">
                <Fuel className="w-3 h-3" /> Nhiên liệu
              </span>
              <span className={fuelHudPct <= 25 ? 'text-red-400 font-bold' : 'text-slate-200 font-bold'}>
                {fuelHudPct}%
              </span>
            </div>
            <div className="w-full h-2 bg-slate-950 rounded-full border border-slate-800 overflow-hidden">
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

          <div className="text-[11px] text-slate-400 border-t border-slate-800 pt-1.5">
            {bossHud?.active
              ? 'Nhặt biểu tượng BOM để ném bom tấn công Boss!'
              : 'W, A, S, D hoặc mũi tên để bay · P tạm dừng'}
          </div>
        </div>

        {/* LAUNCH COUNTDOWN BANNER (Non-blocking center display) */}
        {countdownDisplay !== null && !isPaused && !gameOver && (
          <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-3 z-40 pointer-events-auto">
            <div className="bg-slate-900/90 border border-cyan-500/50 rounded-3xl px-8 py-5 text-center shadow-2xl backdrop-blur-md">
              <div className="text-[11px] font-bold uppercase tracking-widest text-cyan-400 mb-1">
                {countdownDisplay === 'PHÓNG!' ? 'Động Cơ Đã Kích Hoạt' : 'Đếm Ngược Phóng Tên Lửa'}
              </div>
              <div className="text-5xl font-black tracking-tight text-white tabular-nums drop-shadow">
                {countdownDisplay}
              </div>
              {countdownDisplay !== 'PHÓNG!' && (
                <button
                  onClick={handleSkipCountdown}
                  className="mt-3 px-4 py-1.5 bg-cyan-600/30 hover:bg-cyan-500/40 border border-cyan-400/50 text-cyan-200 rounded-xl text-[11px] font-bold transition-colors cursor-pointer"
                >
                  Phóng Ngay
                </button>
              )}
            </div>
          </div>
        )}

        {/* BOSS HEALTH BAR (Top Center during Boss Encounter) */}
        {bossHud && bossHud.active && (
          <div className="absolute top-5 left-1/2 -translate-x-1/2 w-[420px] max-w-[55vw] bg-slate-900/95 border border-red-500/40 rounded-2xl px-5 py-3 shadow-2xl backdrop-blur-md z-30">
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <div className="flex items-center gap-2">
                <Skull className="w-4 h-4 text-red-400 shrink-0" />
                <span className="text-xs font-extrabold text-white truncate">{bossHud.name}</span>
              </div>
              <span className="text-xs font-mono tabular-nums text-red-300 font-bold shrink-0">
                {bossHud.hp.toLocaleString()} / {bossHud.maxHp.toLocaleString()}
              </span>
            </div>
            <div className="w-full h-3 bg-slate-950 rounded-full border border-slate-800 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-red-600 via-orange-500 to-amber-400 transition-all duration-150"
                style={{ width: `${Math.max(0, (bossHud.hp / bossHud.maxHp) * 100)}%` }}
              />
            </div>
            <div className="text-[11px] text-amber-300/90 mt-1.5 text-center font-medium">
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

        {/* MISSION FAILED / FLIGHT SUMMARY MODAL */}
        {gameOver && (
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-slate-900/95 border border-slate-800 p-7 rounded-3xl max-w-md w-full flex flex-col items-center gap-5 text-center shadow-2xl">
              <div className="w-14 h-14 rounded-2xl bg-red-500/20 border border-red-500/40 flex items-center justify-center text-red-400">
                <ShieldAlert className="w-7 h-7" />
              </div>
              <div className="space-y-1.5">
                <h3 className="text-xl font-extrabold text-red-400 tracking-wide">Kết Quả Chuyến Bay</h3>
                <p className="text-xs text-slate-300">{gameOverReason}</p>
              </div>

              <div className="w-full bg-slate-950 p-4 rounded-2xl border border-slate-800 font-mono tabular-nums text-xs space-y-2 text-left">
                <div className="flex justify-between text-slate-400">
                  <span>Độ cao đạt được:</span>
                  <strong className="text-white">{Math.round(totalAltitudeHud).toLocaleString()} m</strong>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>Tốc độ tối đa:</span>
                  <strong className="text-indigo-300">{maxSpeedReached.toLocaleString()} m/s</strong>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>Lực đẩy sử dụng:</span>
                  <strong className="text-amber-300">{shipStats.totalThrust.toLocaleString()} kN</strong>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>Tiến độ bản đồ Màn {currentLevel}:</span>
                  <strong className="text-cyan-400">{Math.round(progressRatio * 100)}%</strong>
                </div>
              </div>

              <div className="flex flex-col gap-2.5 w-full">
                <button
                  onClick={handleRestartGame}
                  className="w-full py-3 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-cyan-600/30 flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  <RefreshCcw className="w-4 h-4" />
                  Chơi Lại Ngay
                </button>
                <button
                  onClick={handleReviveGame}
                  className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-emerald-600/30 flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  <Heart className="w-4 h-4" />
                  Hồi Sinh (Nạp 65% Nhiên Liệu)
                </button>
                <button
                  onClick={onReturnToVAB}
                  className="w-full py-3 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer"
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
                  {chestOpened ? 'Phần Thưởng Rương Kho Báu' : `Hoàn Thành Chặng Màn ${currentLevel}!`}
                </h3>
                <p className="text-xs text-emerald-400">
                  {chestOpened
                    ? 'Phần thưởng đã được chuyển trực tiếp vào kho của bạn!'
                    : 'Bạn đã tiêu diệt Boss và nhận được 1 Rương Kho Báu Vũ Trụ.'}
                </p>
              </div>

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
                    <button
                      onClick={handleNextLevel}
                      className="w-full py-3 bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-white font-bold text-xs rounded-xl shadow-lg transition-all cursor-pointer"
                    >
                      Tiếp Tục Màn {currentLevel + 1}
                    </button>
                    <button
                      onClick={handleRestartGame}
                      className="w-full py-2.5 bg-indigo-600/80 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer"
                    >
                      <RefreshCcw className="w-3.5 h-3.5" />
                      Chơi Lại Từ Màn 1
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

      {/* Right-side Vertical Map Progress Bar with Boss Icon & Treasure Chest */}
      <aside className="w-28 bg-slate-900/95 border-l border-slate-800 h-full flex flex-col items-center justify-between py-6 px-3 shadow-2xl z-20 shrink-0">
        <div className="flex flex-col items-center gap-1.5">
          <div
            className={`w-10 h-10 rounded-2xl border flex items-center justify-center shadow-lg transition-colors ${
              bossHud?.active
                ? 'bg-red-500/30 border-red-400 text-red-300'
                : 'bg-amber-500/20 border-amber-500/40 text-amber-400'
            }`}
          >
            {bossHud?.active ? <Skull className="w-5 h-5" /> : <Trophy className="w-5 h-5" />}
          </div>
          <span className="text-[11px] font-bold text-amber-400 whitespace-nowrap">
            {bossHud?.active ? 'Đấu Boss' : 'Đích Đến'}
          </span>
        </div>

        {/* Vertical Map Track with Boss Icon near Peak */}
        <div className="flex items-center justify-center relative my-4">
          <div className="w-4 h-64 bg-slate-950 rounded-full border border-slate-800 relative flex flex-col justify-end overflow-hidden p-0.5">
            <div
              className="w-full bg-gradient-to-t from-cyan-600 to-emerald-400 rounded-full transition-all duration-150"
              style={{ height: `${progressRatio * 100}%` }}
            />
          </div>

          {/* Boss Marker Icon on the Map Track */}
          <div
            className={`absolute -top-3 left-1/2 -translate-x-1/2 w-7 h-7 rounded-full border-2 flex items-center justify-center shadow-lg ${
              bossHud?.active
                ? 'bg-red-600 border-red-300 text-white'
                : 'bg-slate-900 border-red-500/80 text-red-400'
            }`}
            title="Vị trí Boss UFO"
          >
            <Skull className="w-3.5 h-3.5" />
          </div>

          {/* Rocket Marker sliding on the Map Track */}
          <div
            className="absolute w-7 h-7 rounded-full bg-cyan-600 border-2 border-cyan-300 flex items-center justify-center text-white shadow-xl transition-all duration-150 left-1/2 -translate-x-1/2"
            style={{
              bottom: `calc(${progressRatio * 232}px)`
            }}
          >
            <Rocket className="w-3.5 h-3.5" />
          </div>
        </div>

        <div className="flex flex-col items-center gap-2 font-mono tabular-nums text-xs w-full">
          <div className="text-amber-400 font-bold flex items-center justify-center gap-1.5">
            <Trophy className="w-3.5 h-3.5" /> {trophies}
          </div>
          <div className="text-amber-400 font-bold flex items-center justify-center gap-1.5">
            <Coins className="w-3.5 h-3.5" /> {gold.toLocaleString()}
          </div>
        </div>
      </aside>
    </div>
  );
};
