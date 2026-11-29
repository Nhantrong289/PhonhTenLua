export type PartType =
  | 'command'
  | 'parachute'
  | 'tank_small'
  | 'tank_large'
  | 'tank_heavy'
  | 'decoupler'
  | 'engine_vacuum'
  | 'engine_booster'
  | 'engine_ion'
  | 'fins'
  | 'fins_delta'
  | 'fins_grid'
  | 'nose_standard'
  | 'nose_aerodynamic'
  | 'nose_heavy'
  | 'fuel_pod_1'
  | 'fuel_pod_2'
  | 'fuel_pod_3';

export interface PartDefinition {
  id: PartType;
  name: string;
  category: 'command' | 'fuel' | 'engine' | 'aerodynamic' | 'utility';
  mass: number;
  cost: number;
  thrust?: number;
  isp?: number;
  fuelCapacity?: number;
  dragCoefficient: number;
  description: string;
}

export interface AssembledPartInstance {
  instanceId: string;
  partId: PartType;
  stage: number;
}

export interface RocketStage {
  stageNumber: number;
  parts: AssembledPartInstance[];
}

export interface FlightTelemetry {
  altitude: number;
  speed: number;
  orbitalSpeed: number;
  verticalSpeed: number;
  downrange: number;
  dynamicPressure: number;
  gForce: number;
  throttle: number;
  stage: number;
  fuelRemaining: number;
  totalFuelTons: number;
  maxFuelTons: number;
  apoapsis: number;
  periapsis: number;
  pitch: number;
  yaw: number;
  isOrbital: boolean;
  isAtmosphere: boolean;
  reentryHeat: number;
  status: 'ground' | 'launching' | 'suborbital' | 'orbit' | 'reentry' | 'crashed' | 'landed';
}

export interface MissionObjective {
  id: string;
  title: string;
  description: string;
  completed: boolean;
  check: (telemetry: FlightTelemetry, flightState: string) => boolean;
}

export type GridPartCategory = 'cockpit' | 'body' | 'fuel' | 'wing' | 'engine';

export type GridPartShape =
  | 'nose'
  | 'nose_laser'
  | 'nose_stealth'
  | 'nose_solar'
  | 'nose_antimatter'
  | 'cockpit'
  | 'cockpit_plasma'
  | 'cockpit_commander'
  | 'cockpit_cyber'
  | 'body'
  | 'body_titan'
  | 'body_quantum'
  | 'body_alloy'
  | 'body_cryo'
  | 'body_reactor'
  | 'body_obsidian'
  | 'body_starforge'
  | 'fuel_compact'
  | 'wing_left'
  | 'wing_right'
  | 'wing_jet_left'
  | 'wing_jet_right'
  | 'wing_stealth_left'
  | 'wing_stealth_right'
  | 'wing_solar_left'
  | 'wing_solar_right'
  | 'wing_canard'
  | 'engine'
  | 'engine_plasma'
  | 'engine_afterburner'
  | 'engine_cryo'
  | 'engine_nuclear'
  | 'engine_warp'
  | 'engine_singularity';

export interface GridPartItem {
  id: string;
  name: string;
  type: PartType;
  color: string;
  shapeType: GridPartShape;
  category: GridPartCategory;
  price: number;
  unlockedByDefault?: boolean;
  mass: number;
  thrustBonus: number;
  fuelCapacity: number;
  stabilityBonus: number;
  structureBonus: number;
  speedBonus: number;
  bombDamageBonus: number;
  description: string;
}

export type RocketSubsystem = 'body' | 'engine' | 'fuel' | 'wing' | 'cockpit';

export type PartHealthMap = Record<RocketSubsystem, number>;

export interface ShipUpgrades {
  /** Legacy field preserved solely for Firestore rule compatibility; unused in gameplay */
  armorLevel: number;
  engineLevel: number;
  bombLevel: number;
  goldLevel: number;
}

export interface ShipReadinessCheck {
  hasCockpit: boolean;
  hasBody: boolean;
  hasFuel: boolean;
  hasEngine: boolean;
  hasWing: boolean;
  missingRequired: string[];
  isReadyToLaunch: boolean;
}

export interface ComputedShipStats {
  partCount: number;
  totalMass: number;
  totalThrust: number;
  totalFuel: number;
  stability: number;
  twr: number;
  flyabilityScore: number;
  flyabilityLabel: string;
  maneuverSpeed: number;
  bombDamage: number;
  goldMultiplier: number;
  readiness: ShipReadinessCheck;
}

export type PlanetStageId =
  | 'mercury'
  | 'venus'
  | 'earth'
  | 'mars'
  | 'jupiter'
  | 'saturn'
  | 'uranus'
  | 'neptune';

export interface PlanetInfo {
  id: string;
  name: string;
  englishName: string;
  typeLabel: string;
  distanceAU: string;
  diameterKm: string;
  temperature: string;
  orbitalPeriod: string;
  gravity: string;
  moons: string;
  radiusPx: number;
  orbitIndex: number;
  primaryColor: string;
  secondaryColor: string;
  hasRings?: boolean;
  isStar?: boolean;
  unlockAltitude: number;
  exploreRewardGold: number;
  summary: string;
  stageOrder?: number;
  bossName?: string;
  bossTitle?: string;
  bossDifficulty?: string;
  bossMaxHp?: number;
  bossSkills?: string;
  environmentDesc?: string;
  stageGoalAltitude?: number;
  skyColors?: [string, string, string];
}

export interface GameMission {
  id: string;
  title: string;
  description: string;
  category: 'launch' | 'altitude' | 'thrust' | 'flight' | 'explore';
  targetValue: number;
  unit: string;
  rewardGold: number;
  rewardTrophies: number;
  rewardPartId?: string;
}

export interface MissionProgressSnapshot {
  launchedSuccessfully: boolean;
  bestAltitude: number;
  bestThrust: number;
  flightsCompleted: number;
  exploredPlanetCount: number;
}

