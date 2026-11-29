import React, { useState } from 'react';
import { RocketStage, FlightTelemetry, GridPartItem, ShipUpgrades } from './types';
import { DEFAULT_PRESET_STAGES } from './constants';
import { GRID_PART_CATALOG, DEFAULT_OWNED_PART_IDS } from './partCatalog';
import { VABGridBuilder } from './components/VABGridBuilder';
import { FlightGame2D } from './components/FlightGame2D';

const findPart = (id: string): GridPartItem =>
  GRID_PART_CATALOG.find(p => p.id === id) || GRID_PART_CATALOG[0];

export default function App() {
  const [activeTab, setActiveTab] = useState<'vab' | 'flight'>('vab');

  // Grid state for 2D Grid VAB builder (9x11)
  const [gridState, setGridState] = useState<Record<string, GridPartItem | null>>(() => {
    const initial: Record<string, GridPartItem | null> = {};
    for (let r = 0; r < 11; r++) {
      for (let c = 0; c < 9; c++) {
        initial[`${r}-${c}`] = null;
      }
    }
    initial['2-4'] = findPart('nose_sharp');
    initial['3-4'] = findPart('cockpit_glass');
    initial['4-4'] = findPart('body_fuel');
    initial['5-4'] = findPart('body_standard');
    initial['6-4'] = findPart('engine_twin');
    initial['5-3'] = findPart('wing_left');
    initial['5-5'] = findPart('wing_right');
    return initial;
  });

  const [stages] = useState<RocketStage[]>(DEFAULT_PRESET_STAGES);

  // Persistent Economy, Unlocked Parts & Upgrades
  const [gold, setGold] = useState<number>(15000);
  const [trophies, setTrophies] = useState<number>(0);
  const [ownedPartIds, setOwnedPartIds] = useState<string[]>(DEFAULT_OWNED_PART_IDS);
  const [upgrades, setUpgrades] = useState<ShipUpgrades>({
    armorLevel: 1,
    engineLevel: 1,
    bombLevel: 1,
    goldLevel: 1
  });

  const [telemetry, setTelemetry] = useState<FlightTelemetry>({
    altitude: 0,
    speed: 0,
    orbitalSpeed: 0,
    verticalSpeed: 0,
    downrange: 0,
    dynamicPressure: 0,
    gForce: 1.0,
    throttle: 1.0,
    stage: 3,
    fuelRemaining: 100,
    totalFuelTons: 20.0,
    maxFuelTons: 20.0,
    apoapsis: 0,
    periapsis: 0,
    pitch: 90,
    yaw: 0,
    isOrbital: false,
    isAtmosphere: true,
    reentryHeat: 0,
    status: 'ground'
  });

  const gridPartsCount = Object.values(gridState).filter(Boolean).length;
  const totalMass = gridPartsCount * 0.8 + 1.5;
  const dryMass = totalMass * 0.5;
  const totalThrust = Object.values(gridState).filter(p => p?.category === 'engine').length * 320 + 200;

  const handleLaunch = () => {
    if (gridPartsCount === 0) return;
    setTelemetry({
      altitude: 0,
      speed: 0,
      orbitalSpeed: 0,
      verticalSpeed: 0,
      downrange: 0,
      dynamicPressure: 0,
      gForce: 1.0,
      throttle: 1.0,
      stage: 3,
      fuelRemaining: 100,
      totalFuelTons: 20.0,
      maxFuelTons: 20.0,
      apoapsis: 0,
      periapsis: 0,
      pitch: 85,
      yaw: 0,
      isOrbital: false,
      isAtmosphere: true,
      reentryHeat: 0,
      status: 'launching'
    });
    setActiveTab('flight');
  };

  const handleReset = () => {
    setActiveTab('vab');
  };

  return (
    <div className="w-screen h-screen bg-slate-950 overflow-hidden relative font-sans">
      {activeTab === 'vab' ? (
        <VABGridBuilder
          gridState={gridState}
          setGridState={setGridState}
          onLaunch={handleLaunch}
          gold={gold}
          setGold={setGold}
          trophies={trophies}
          ownedPartIds={ownedPartIds}
          setOwnedPartIds={setOwnedPartIds}
          upgrades={upgrades}
          setUpgrades={setUpgrades}
        />
      ) : (
        <FlightGame2D
          telemetry={telemetry}
          setTelemetry={setTelemetry}
          stages={stages}
          gridState={gridState}
          totalThrust={totalThrust}
          dryMass={dryMass}
          gold={gold}
          setGold={setGold}
          trophies={trophies}
          setTrophies={setTrophies}
          ownedPartIds={ownedPartIds}
          setOwnedPartIds={setOwnedPartIds}
          upgrades={upgrades}
          onReturnToVAB={handleReset}
        />
      )}
    </div>
  );
}
