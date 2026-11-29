import React, { useEffect, useRef, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import {
  RocketStage,
  FlightTelemetry,
  GridPartItem,
  ShipUpgrades,
  PlanetInfo,
  GameMission,
  MissionProgressSnapshot
} from './types';
import { DEFAULT_PRESET_STAGES } from './constants';
import { GRID_PART_CATALOG, DEFAULT_OWNED_PART_IDS, computeShipStats } from './partCatalog';
import { getNextPlanetId, getPlanetById, PLANET_UNLOCK_ORDER } from './solarAndMissions';
import {
  auth,
  signInWithGooglePopup,
  registerWithEmail,
  signInWithEmail,
  signOutAccount,
  formatFirebaseAuthError,
  loadUserProfile,
  createUserProfile,
  saveUserProfile,
  UserSaveData,
  SaveProfilePayload
} from './firebase';
import {
  LocalProfileData,
  getActiveLocalSession,
  hasLocalAccount,
  registerLocalAccount,
  saveLocalAccountProfile,
  signInLocalAccount,
  signOutLocalAccount
} from './localAccounts';
import { VABGridBuilder } from './components/VABGridBuilder';
import { FlightGame2D } from './components/FlightGame2D';
import { AccountModal } from './components/AccountModal';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Rocket } from 'lucide-react';

const findPart = (id: string): GridPartItem =>
  GRID_PART_CATALOG.find(p => p.id === id) || GRID_PART_CATALOG[0];

const buildDefaultGrid = (): Record<string, GridPartItem | null> => {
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
};

const hydrateGridFromLayout = (
  layout: Record<string, string> | undefined
): Record<string, GridPartItem | null> => {
  if (!layout || Object.keys(layout).length === 0) return buildDefaultGrid();
  const next: Record<string, GridPartItem | null> = {};
  for (let r = 0; r < 11; r++) {
    for (let c = 0; c < 9; c++) {
      const key = `${r}-${c}`;
      const partId = layout[key];
      next[key] = partId ? findPart(partId) : null;
    }
  }
  return next;
};

function CosmoCraftApp() {
  const [activeTab, setActiveTab] = useState<'vab' | 'flight'>('vab');
  const [gridState, setGridState] = useState<Record<string, GridPartItem | null>>(buildDefaultGrid);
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
  const [claimedMissionIds, setClaimedMissionIds] = useState<string[]>([]);
  const [exploredPlanetIds, setExploredPlanetIds] = useState<string[]>([]);
  const [bestAltitude, setBestAltitude] = useState<number>(0);
  const [bestThrust, setBestThrust] = useState<number>(0);
  const [flightsCompleted, setFlightsCompleted] = useState<number>(0);
  const [launchedSuccessfully, setLaunchedSuccessfully] = useState<boolean>(false);
  const [unlockedPlanetIds, setUnlockedPlanetIds] = useState<string[]>(['mercury']);
  const [completedPlanetIds, setCompletedPlanetIds] = useState<string[]>([]);
  const [selectedPlanetId, setSelectedPlanetId] = useState<string>('mercury');

  // Auth & Sync State (Firebase Cloud or Local Normal Account)
  const [authReady, setAuthReady] = useState<boolean>(false);
  const [user, setUser] = useState<User | null>(null);
  const [localAccount, setLocalAccount] = useState<LocalProfileData | null>(null);
  const [pilotName, setPilotName] = useState<string>('');
  const [profileLoaded, setProfileLoaded] = useState<boolean>(false);
  const [needsRegistration, setNeedsRegistration] = useState<boolean>(false);
  const [accountModalOpen, setAccountModalOpen] = useState<boolean>(false);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [syncError, setSyncError] = useState<string | null>(null);
  const skipNextAutoSaveRef = useRef<boolean>(false);

  const buildSavePayload = (): SaveProfilePayload => ({
    gold,
    trophies,
    ownedPartIds,
    upgrades,
    gridState,
    claimedMissionIds,
    exploredPlanetIds,
    bestAltitude,
    bestThrust,
    flightsCompleted,
    launchedSuccessfully,
    unlockedPlanetIds,
    completedPlanetIds,
    selectedPlanetId
  });

  const applyLoadedProfile = (saved: UserSaveData) => {
    skipNextAutoSaveRef.current = true;
    setPilotName(saved.displayName);
    setGold(saved.gold);
    setTrophies(saved.trophies);
    setOwnedPartIds(
      Array.from(new Set([...DEFAULT_OWNED_PART_IDS, ...(saved.ownedPartIds || [])]))
    );
    if (saved.upgrades) setUpgrades(saved.upgrades);
    if (saved.gridLayout) setGridState(hydrateGridFromLayout(saved.gridLayout));
    setClaimedMissionIds(saved.claimedMissionIds || []);
    setExploredPlanetIds(saved.exploredPlanetIds || []);
    setBestAltitude(saved.bestAltitude || 0);
    setBestThrust(saved.bestThrust || 0);
    setFlightsCompleted(saved.flightsCompleted || 0);
    setLaunchedSuccessfully(Boolean(saved.launchedSuccessfully));
    const safeUnlocked = Array.from(
      new Set(['mercury', ...(saved.unlockedPlanetIds || [])])
    ).filter(id => PLANET_UNLOCK_ORDER.includes(id as any));
    setUnlockedPlanetIds(safeUnlocked.length > 0 ? safeUnlocked : ['mercury']);
    setCompletedPlanetIds(
      (saved.completedPlanetIds || []).filter(id => PLANET_UNLOCK_ORDER.includes(id as any))
    );
    const candidateSelected = saved.selectedPlanetId || 'mercury';
    setSelectedPlanetId(
      safeUnlocked.includes(candidateSelected) ? candidateSelected : 'mercury'
    );
  };

  const resetProgressToDefaults = () => {
    setGold(15000);
    setTrophies(0);
    setOwnedPartIds(DEFAULT_OWNED_PART_IDS);
    setUpgrades({
      armorLevel: 1,
      engineLevel: 1,
      bombLevel: 1,
      goldLevel: 1
    });
    setClaimedMissionIds([]);
    setExploredPlanetIds([]);
    setBestAltitude(0);
    setBestThrust(0);
    setFlightsCompleted(0);
    setLaunchedSuccessfully(false);
    setUnlockedPlanetIds(['mercury']);
    setCompletedPlanetIds([]);
    setSelectedPlanetId('mercury');
    setGridState(buildDefaultGrid());
  };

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

  // Listen to Firebase Auth state + hydrate normal local accounts when offline/unlinked
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async currentUser => {
      setUser(currentUser);
      setSyncError(null);
      if (!currentUser) {
        const activeLocal = getActiveLocalSession();
        if (activeLocal) {
          setLocalAccount(activeLocal);
          applyLoadedProfile(activeLocal);
          setNeedsRegistration(false);
          setProfileLoaded(true);
        } else {
          setLocalAccount(null);
          setProfileLoaded(false);
          setNeedsRegistration(false);
          setPilotName('');
        }
        setAuthReady(true);
        return;
      }

      signOutLocalAccount();
      setLocalAccount(null);
      setIsSyncing(true);
      try {
        const saved = await loadUserProfile(currentUser.uid);
        if (saved) {
          applyLoadedProfile(saved);
          setNeedsRegistration(false);
          setProfileLoaded(true);
        } else {
          setNeedsRegistration(true);
          setProfileLoaded(false);
          setPilotName(currentUser.displayName || 'Phi Công Cosmo');
          setAccountModalOpen(true);
        }
      } catch (err) {
        setSyncError(err instanceof Error ? err.message : 'Lỗi tải dữ liệu Firebase.');
      } finally {
        setIsSyncing(false);
        setAuthReady(true);
      }
    });
    return () => unsub();
  }, []);

  // Auto-sync progress to Firestore or local account storage
  useEffect(() => {
    const hasCloudSession = Boolean(user && profileLoaded && !needsRegistration);
    const hasLocalSession = Boolean(!user && localAccount);
    if (!hasCloudSession && !hasLocalSession) return;

    if (skipNextAutoSaveRef.current) {
      skipNextAutoSaveRef.current = false;
      return;
    }

    const timer = setTimeout(() => {
      const payload = buildSavePayload();
      if (user && profileLoaded && !needsRegistration) {
        saveUserProfile(user.uid, pilotName, payload).catch(err => {
          setSyncError(err instanceof Error ? err.message : 'Không thể đồng bộ dữ liệu.');
        });
      } else if (localAccount) {
        saveLocalAccountProfile(localAccount.username, pilotName, payload);
      }
    }, 350);

    return () => clearTimeout(timer);
  }, [
    user,
    localAccount,
    profileLoaded,
    needsRegistration,
    pilotName,
    gold,
    trophies,
    ownedPartIds,
    upgrades,
    gridState,
    claimedMissionIds,
    exploredPlanetIds,
    bestAltitude,
    bestThrust,
    flightsCompleted,
    launchedSuccessfully,
    unlockedPlanetIds,
    completedPlanetIds,
    selectedPlanetId
  ]);

  const handleGoogleSignIn = async () => {
    setIsSyncing(true);
    setSyncError(null);
    try {
      await signInWithGooglePopup();
    } catch (err) {
      setSyncError(formatFirebaseAuthError(err));
    } finally {
      setIsSyncing(false);
    }
  };

  const handleNormalRegister = async (identifier: string, password: string, name: string) => {
    setIsSyncing(true);
    setSyncError(null);
    const trimmedId = identifier.trim();
    const payload = buildSavePayload();
    try {
      if (!trimmedId.includes('@')) {
        const createdLocal = await registerLocalAccount(trimmedId, password, name, payload);
        setLocalAccount(createdLocal);
        applyLoadedProfile(createdLocal);
        setNeedsRegistration(false);
        setProfileLoaded(true);
        setAccountModalOpen(false);
        return;
      }

      try {
        const createdUser = await registerWithEmail(trimmedId, password, name);
        const profile = await createUserProfile(createdUser.uid, name, payload);
        setPilotName(profile.displayName);
        setNeedsRegistration(false);
        setProfileLoaded(true);
        setAccountModalOpen(false);
      } catch (err) {
        const code = (err as { code?: string })?.code || '';
        if (code === 'auth/operation-not-allowed') {
          const createdLocal = await registerLocalAccount(trimmedId, password, name, payload);
          setLocalAccount(createdLocal);
          applyLoadedProfile(createdLocal);
          setNeedsRegistration(false);
          setProfileLoaded(true);
          setAccountModalOpen(false);
        } else {
          throw err;
        }
      }
    } catch (err) {
      setSyncError(
        err instanceof Error && !('code' in (err as object))
          ? err.message
          : formatFirebaseAuthError(err)
      );
    } finally {
      setIsSyncing(false);
    }
  };

  const handleNormalSignIn = async (identifier: string, password: string) => {
    setIsSyncing(true);
    setSyncError(null);
    const trimmedId = identifier.trim();
    try {
      if (hasLocalAccount(trimmedId)) {
        const signedLocal = await signInLocalAccount(trimmedId, password);
        setLocalAccount(signedLocal);
        applyLoadedProfile(signedLocal);
        setNeedsRegistration(false);
        setProfileLoaded(true);
        setAccountModalOpen(false);
        return;
      }

      if (trimmedId.includes('@')) {
        await signInWithEmail(trimmedId, password);
        setAccountModalOpen(false);
        return;
      }

      setSyncError('Không tìm thấy tài khoản này. Nếu chưa có, hãy chọn Tạo Tài Khoản Mới.');
    } catch (err) {
      setSyncError(
        err instanceof Error && !('code' in (err as object))
          ? err.message
          : formatFirebaseAuthError(err)
      );
    } finally {
      setIsSyncing(false);
    }
  };

  const handleCreatePilotAccount = async (name: string) => {
    if (!user) return;
    setIsSyncing(true);
    setSyncError(null);
    try {
      const created = await createUserProfile(user.uid, name, buildSavePayload());
      setPilotName(created.displayName);
      setNeedsRegistration(false);
      setProfileLoaded(true);
      setAccountModalOpen(false);
    } catch (err) {
      setSyncError(err instanceof Error ? err.message : 'Tạo tài khoản thất bại.');
    } finally {
      setIsSyncing(false);
    }
  };

  const handleUpdatePilotName = async (name: string) => {
    if (user) {
      setPilotName(name);
      setIsSyncing(true);
      setSyncError(null);
      try {
        await saveUserProfile(user.uid, name, buildSavePayload());
      } catch (err) {
        setSyncError(err instanceof Error ? err.message : 'Cập nhật tên thất bại.');
      } finally {
        setIsSyncing(false);
      }
      return;
    }

    if (localAccount) {
      setPilotName(name);
      saveLocalAccountProfile(localAccount.username, name, buildSavePayload());
      setLocalAccount(prev => (prev ? { ...prev, displayName: name } : prev));
    }
  };

  const handleManualSync = async () => {
    if (user && !needsRegistration) {
      setIsSyncing(true);
      setSyncError(null);
      try {
        await saveUserProfile(user.uid, pilotName, buildSavePayload());
      } catch (err) {
        setSyncError(err instanceof Error ? err.message : 'Lưu dữ liệu thất bại.');
      } finally {
        setIsSyncing(false);
      }
      return;
    }

    if (localAccount) {
      saveLocalAccountProfile(localAccount.username, pilotName, buildSavePayload());
    }
  };

  const handleSignOut = async () => {
    if (user) {
      await signOutAccount();
    }
    signOutLocalAccount();
    setLocalAccount(null);
    setProfileLoaded(false);
    setNeedsRegistration(false);
    setPilotName('');
    setAccountModalOpen(false);
    setActiveTab('vab');
    resetProgressToDefaults();
  };

  const shipStats = computeShipStats(gridState, upgrades);
  const totalMass = shipStats.totalMass;
  const dryMass = Number((totalMass * 0.5).toFixed(1));
  const totalThrust = shipStats.totalThrust;

  const missionSnapshot: MissionProgressSnapshot = {
    launchedSuccessfully,
    bestAltitude,
    bestThrust,
    flightsCompleted,
    exploredPlanetCount: exploredPlanetIds.length
  };

  const handleExplorePlanet = (planet: PlanetInfo) => {
    if (exploredPlanetIds.includes(planet.id)) return;
    setExploredPlanetIds(prev => (prev.includes(planet.id) ? prev : [...prev, planet.id]));
    setGold(prev => prev + planet.exploreRewardGold);
  };

  const handleClaimMission = (mission: GameMission) => {
    if (claimedMissionIds.includes(mission.id)) return;
    setClaimedMissionIds(prev => (prev.includes(mission.id) ? prev : [...prev, mission.id]));
    setGold(prev => prev + mission.rewardGold);
    setTrophies(prev => prev + mission.rewardTrophies);
    if (mission.rewardPartId) {
      setOwnedPartIds(prev =>
        prev.includes(mission.rewardPartId!) ? prev : [...prev, mission.rewardPartId!]
      );
    }
  };

  const handleUpdateFlightMetrics = (altitude: number, thrustUsed: number, completedBoss: boolean) => {
    setLaunchedSuccessfully(true);
    setBestAltitude(prev => Math.max(prev, Math.round(altitude)));
    setBestThrust(prev => Math.max(prev, Math.round(thrustUsed)));
    if (completedBoss) {
      setFlightsCompleted(prev => prev + 1);
    }
  };

  const handleCompletePlanetStage = (planetId: string) => {
    const nextId = getNextPlanetId(planetId);
    setUnlockedPlanetIds(prev => {
      if (!nextId || prev.includes(nextId)) return prev;
      return [...prev, nextId];
    });
    setCompletedPlanetIds(prev => (prev.includes(planetId) ? prev : [...prev, planetId]));
  };

  const handleLaunch = (overridePlanetId?: string) => {
    const targetId = overridePlanetId || selectedPlanetId;
    if (!unlockedPlanetIds.includes(targetId)) return;
    if (!shipStats.readiness.isReadyToLaunch) return;
    if (targetId !== selectedPlanetId) {
      setSelectedPlanetId(targetId);
    }
    const fuelTons = Math.max(8, shipStats.totalFuel);
    setLaunchedSuccessfully(true);
    setBestThrust(prev => Math.max(prev, shipStats.totalThrust));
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
      totalFuelTons: fuelTons,
      maxFuelTons: fuelTons,
      apoapsis: 0,
      periapsis: 0,
      pitch: 90,
      yaw: 0,
      isOrbital: false,
      isAtmosphere: true,
      reentryHeat: 0,
      status: 'launching'
    });
    setActiveTab('flight');
  };

  const handleSelectPlanetStage = (planetId: string) => {
    if (!unlockedPlanetIds.includes(planetId)) return;
    setSelectedPlanetId(planetId);
  };

  const handleReset = () => {
    setActiveTab('vab');
  };

  const activePlanet = getPlanetById(selectedPlanetId);

  const isAuthenticatedAndReady = Boolean(
    (user && profileLoaded && !needsRegistration) || localAccount
  );

  if (!authReady) {
    return (
      <div className="w-screen h-screen bg-slate-950 flex flex-col items-center justify-center gap-4 text-white font-sans">
        <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-cyan-600 to-blue-500 flex items-center justify-center shadow-xl shadow-cyan-500/30 animate-pulse">
          <Rocket className="w-7 h-7 text-white" />
        </div>
        <div className="text-sm font-semibold text-cyan-300">
          Đang kết nối trạm điều khiển CosmoCraft 2D...
        </div>
      </div>
    );
  }

  if (!isAuthenticatedAndReady) {
    return (
      <div className="w-screen h-screen bg-slate-950 overflow-hidden relative font-sans flex flex-col items-center justify-center p-4">
        {/* Aerospace starfield background */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-cyan-950/50 via-slate-950 to-slate-950 pointer-events-none" />
        <div className="relative z-10 flex flex-col items-center gap-3 mb-4 text-center">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-cyan-600 to-blue-500 flex items-center justify-center shadow-lg shadow-cyan-500/30">
              <Rocket className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight text-white">CosmoCraft 2D</h1>
          </div>
          <p className="text-xs text-slate-300 max-w-sm">
            Tạo tài khoản thường (không cần Gmail) hoặc đăng nhập bằng Gmail để vào xưởng lắp ráp tên lửa!
          </p>
        </div>

        <AccountModal
          isOpen={true}
          onClose={() => {}}
          canClose={false}
          user={user}
          localAccount={localAccount}
          pilotName={pilotName}
          needsRegistration={needsRegistration}
          isSyncing={isSyncing}
          syncError={syncError}
          gold={gold}
          trophies={trophies}
          onGoogleSignIn={handleGoogleSignIn}
          onNormalRegister={handleNormalRegister}
          onNormalSignIn={handleNormalSignIn}
          onCreatePilotAccount={handleCreatePilotAccount}
          onUpdatePilotName={handleUpdatePilotName}
          onManualSync={handleManualSync}
          onSignOut={handleSignOut}
        />
      </div>
    );
  }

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
          user={user}
          localAccount={localAccount}
          pilotName={pilotName}
          onOpenAccount={() => setAccountModalOpen(true)}
          exploredPlanetIds={exploredPlanetIds}
          onExplorePlanet={handleExplorePlanet}
          claimedMissionIds={claimedMissionIds}
          onClaimMission={handleClaimMission}
          missionSnapshot={missionSnapshot}
          unlockedPlanetIds={unlockedPlanetIds}
          completedPlanetIds={completedPlanetIds}
          selectedPlanetId={activePlanet.id}
          onSelectPlanetStage={handleSelectPlanetStage}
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
          initialPlanetId={activePlanet.id}
          onSelectPlanetStage={handleSelectPlanetStage}
          onCompletePlanetStage={handleCompletePlanetStage}
          onReturnToVAB={handleReset}
          onUpdateFlightMetrics={handleUpdateFlightMetrics}
        />
      )}

      <AccountModal
        isOpen={accountModalOpen}
        onClose={() => setAccountModalOpen(false)}
        canClose={true}
        user={user}
        localAccount={localAccount}
        pilotName={pilotName}
        needsRegistration={needsRegistration}
        isSyncing={isSyncing}
        syncError={syncError}
        gold={gold}
        trophies={trophies}
        onGoogleSignIn={handleGoogleSignIn}
        onNormalRegister={handleNormalRegister}
        onNormalSignIn={handleNormalSignIn}
        onCreatePilotAccount={handleCreatePilotAccount}
        onUpdatePilotName={handleUpdatePilotName}
        onManualSync={handleManualSync}
        onSignOut={handleSignOut}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <CosmoCraftApp />
    </ErrorBoundary>
  );
}
