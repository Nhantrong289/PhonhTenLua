import React, { useEffect, useRef, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { RocketStage, FlightTelemetry, GridPartItem, ShipUpgrades } from './types';
import { DEFAULT_PRESET_STAGES } from './constants';
import { GRID_PART_CATALOG, DEFAULT_OWNED_PART_IDS } from './partCatalog';
import {
  auth,
  signInWithGooglePopup,
  registerWithEmail,
  signInWithEmail,
  signOutAccount,
  formatFirebaseAuthError,
  loadUserProfile,
  createUserProfile,
  saveUserProfile
} from './firebase';
import { VABGridBuilder } from './components/VABGridBuilder';
import { FlightGame2D } from './components/FlightGame2D';
import { AccountModal } from './components/AccountModal';
import { ErrorBoundary } from './components/ErrorBoundary';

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

  // Firebase Auth & Cloud Sync State
  const [user, setUser] = useState<User | null>(null);
  const [pilotName, setPilotName] = useState<string>('');
  const [profileLoaded, setProfileLoaded] = useState<boolean>(false);
  const [needsRegistration, setNeedsRegistration] = useState<boolean>(false);
  const [accountModalOpen, setAccountModalOpen] = useState<boolean>(false);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [syncError, setSyncError] = useState<string | null>(null);
  const skipNextAutoSaveRef = useRef<boolean>(false);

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

  // Listen to Firebase Auth state
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async currentUser => {
      setUser(currentUser);
      setSyncError(null);
      if (!currentUser) {
        setProfileLoaded(false);
        setNeedsRegistration(false);
        setPilotName('');
        return;
      }

      setIsSyncing(true);
      try {
        const saved = await loadUserProfile(currentUser.uid);
        if (saved) {
          skipNextAutoSaveRef.current = true;
          setPilotName(saved.displayName);
          setGold(saved.gold);
          setTrophies(saved.trophies);
          setOwnedPartIds(
            Array.from(new Set([...DEFAULT_OWNED_PART_IDS, ...(saved.ownedPartIds || [])]))
          );
          if (saved.upgrades) setUpgrades(saved.upgrades);
          if (saved.gridLayout) setGridState(hydrateGridFromLayout(saved.gridLayout));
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
      }
    });
    return () => unsub();
  }, []);

  // Auto-sync progress to Firestore when signed in & profile created
  useEffect(() => {
    if (!user || !profileLoaded || needsRegistration) return;
    if (skipNextAutoSaveRef.current) {
      skipNextAutoSaveRef.current = false;
      return;
    }

    const timer = setTimeout(() => {
      saveUserProfile(user.uid, pilotName, {
        gold,
        trophies,
        ownedPartIds,
        upgrades,
        gridState
      }).catch(err => {
        setSyncError(err instanceof Error ? err.message : 'Không thể đồng bộ dữ liệu.');
      });
    }, 900);

    return () => clearTimeout(timer);
  }, [user, profileLoaded, needsRegistration, pilotName, gold, trophies, ownedPartIds, upgrades, gridState]);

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

  const handleEmailRegister = async (email: string, password: string, name: string) => {
    setIsSyncing(true);
    setSyncError(null);
    try {
      const createdUser = await registerWithEmail(email, password, name);
      const profile = await createUserProfile(createdUser.uid, name, {
        gold,
        trophies,
        ownedPartIds,
        upgrades,
        gridState
      });
      setPilotName(profile.displayName);
      setNeedsRegistration(false);
      setProfileLoaded(true);
    } catch (err) {
      setSyncError(formatFirebaseAuthError(err));
    } finally {
      setIsSyncing(false);
    }
  };

  const handleEmailSignIn = async (email: string, password: string) => {
    setIsSyncing(true);
    setSyncError(null);
    try {
      await signInWithEmail(email, password);
    } catch (err) {
      setSyncError(formatFirebaseAuthError(err));
    } finally {
      setIsSyncing(false);
    }
  };

  const handleCreatePilotAccount = async (name: string) => {
    if (!user) return;
    setIsSyncing(true);
    setSyncError(null);
    try {
      const created = await createUserProfile(user.uid, name, {
        gold,
        trophies,
        ownedPartIds,
        upgrades,
        gridState
      });
      setPilotName(created.displayName);
      setNeedsRegistration(false);
      setProfileLoaded(true);
    } catch (err) {
      setSyncError(err instanceof Error ? err.message : 'Tạo tài khoản thất bại.');
    } finally {
      setIsSyncing(false);
    }
  };

  const handleUpdatePilotName = async (name: string) => {
    if (!user) return;
    setPilotName(name);
    setIsSyncing(true);
    setSyncError(null);
    try {
      await saveUserProfile(user.uid, name, {
        gold,
        trophies,
        ownedPartIds,
        upgrades,
        gridState
      });
    } catch (err) {
      setSyncError(err instanceof Error ? err.message : 'Cập nhật tên thất bại.');
    } finally {
      setIsSyncing(false);
    }
  };

  const handleManualSync = async () => {
    if (!user || needsRegistration) return;
    setIsSyncing(true);
    setSyncError(null);
    try {
      await saveUserProfile(user.uid, pilotName, {
        gold,
        trophies,
        ownedPartIds,
        upgrades,
        gridState
      });
    } catch (err) {
      setSyncError(err instanceof Error ? err.message : 'Lưu dữ liệu thất bại.');
    } finally {
      setIsSyncing(false);
    }
  };

  const handleSignOut = async () => {
    await signOutAccount();
    setAccountModalOpen(false);
  };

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
          user={user}
          pilotName={pilotName}
          onOpenAccount={() => setAccountModalOpen(true)}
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

      <AccountModal
        isOpen={accountModalOpen}
        onClose={() => setAccountModalOpen(false)}
        user={user}
        pilotName={pilotName}
        needsRegistration={needsRegistration}
        isSyncing={isSyncing}
        syncError={syncError}
        gold={gold}
        trophies={trophies}
        onGoogleSignIn={handleGoogleSignIn}
        onEmailRegister={handleEmailRegister}
        onEmailSignIn={handleEmailSignIn}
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
