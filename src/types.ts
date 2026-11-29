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
  mass: number; // tons
  cost: number; // $
  thrust?: number; // kN
  isp?: number; // seconds
  fuelCapacity?: number; // tons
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
  altitude: number; // meters above sea level
  speed: number; // m/s surface
  orbitalSpeed: number; // m/s orbital
  verticalSpeed: number; // m/s
  downrange: number; // meters
  dynamicPressure: number; // kPa
  gForce: number;
  throttle: number; // 0.0 to 1.0
  stage: number;
  fuelRemaining: number; // percentage 0-100
  totalFuelTons: number;
  maxFuelTons: number;
  apoapsis: number; // meters
  periapsis: number; // meters
  pitch: number; // degrees
  yaw: number; // degrees
  isOrbital: boolean;
  isAtmosphere: boolean;
  reentryHeat: number; // 0 to 100
  status: 'ground' | 'launching' | 'suborbital' | 'orbit' | 'reentry' | 'crashed' | 'landed';
}

export interface MissionObjective {
  id: string;
  title: string;
  description: string;
  completed: boolean;
  check: (telemetry: FlightTelemetry, flightState: string) => boolean;
}

export type GridPartShape =
  | 'nose'
  | 'nose_laser'
  | 'cockpit'
  | 'cockpit_plasma'
  | 'body'
  | 'body_titan'
  | 'body_quantum'
  | 'wing_left'
  | 'wing_right'
  | 'wing_jet_left'
  | 'wing_jet_right'
  | 'engine'
  | 'engine_plasma';

export interface GridPartItem {
  id: string;
  name: string;
  type: PartType;
  color: string;
  shapeType: GridPartShape;
  category: 'cockpit' | 'body' | 'wing' | 'engine';
  price: number;
  unlockedByDefault?: boolean;
  hpBonus: number;
  speedBonus: number;
  bombDamageBonus: number;
  description: string;
}

export interface ShipUpgrades {
  armorLevel: number;
  engineLevel: number;
  bombLevel: number;
  goldLevel: number;
}
