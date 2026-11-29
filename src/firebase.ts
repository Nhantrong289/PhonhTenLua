import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile,
  signOut,
  User
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  getDoc,
  getDocFromServer,
  setDoc,
  updateDoc,
  collection,
  query,
  orderBy,
  limit,
  getDocs,
  serverTimestamp,
  Timestamp
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';
import { GridPartItem, ShipUpgrades } from './types';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write'
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map(provider => ({
          providerId: provider.providerId,
          email: provider.email
        })) || []
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}
testConnection();

export interface UserSaveData {
  uid: string;
  displayName: string;
  gold: number;
  trophies: number;
  ownedPartIds: string[];
  upgrades: ShipUpgrades;
  gridLayout: Record<string, string>;
  claimedMissionIds?: string[];
  exploredPlanetIds?: string[];
  bestAltitude?: number;
  bestThrust?: number;
  flightsCompleted?: number;
  launchedSuccessfully?: boolean;
  unlockedPlanetIds?: string[];
  completedPlanetIds?: string[];
  selectedPlanetId?: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface SaveProfilePayload {
  gold: number;
  trophies: number;
  ownedPartIds: string[];
  upgrades: ShipUpgrades;
  gridState: Record<string, GridPartItem | null>;
  claimedMissionIds: string[];
  exploredPlanetIds: string[];
  bestAltitude: number;
  bestThrust: number;
  flightsCompleted: number;
  launchedSuccessfully: boolean;
  unlockedPlanetIds: string[];
  completedPlanetIds: string[];
  selectedPlanetId: string;
}

export interface LeaderboardEntry {
  uid: string;
  displayName: string;
  trophies: number;
}

export function serializeGridToLayout(
  gridState: Record<string, GridPartItem | null>
): Record<string, string> {
  const layout: Record<string, string> = {};
  Object.entries(gridState).forEach(([key, part]) => {
    if (part && Object.keys(layout).length < 99) {
      layout[key] = part.id;
    }
  });
  return layout;
}

function sanitizeDisplayName(name: string): string {
  const trimmed = name.trim().slice(0, 40);
  return trimmed.length > 0 ? trimmed : 'Phi Công Cosmo';
}

function sanitizeUpgrades(u: ShipUpgrades): ShipUpgrades {
  const clamp = (v: number) => Math.min(8, Math.max(1, Math.floor(v)));
  return {
    armorLevel: clamp(u.armorLevel),
    engineLevel: clamp(u.engineLevel),
    bombLevel: clamp(u.bombLevel),
    goldLevel: clamp(u.goldLevel)
  };
}

export function formatFirebaseAuthError(err: unknown): string {
  const code = (err as { code?: string })?.code || '';
  const msg = err instanceof Error ? err.message : String(err);
  if (code === 'auth/email-already-in-use') {
    return 'Địa chỉ Gmail này đã được đăng ký. Hãy chuyển sang mục Đăng Nhập.';
  }
  if (code === 'auth/invalid-email') {
    return 'Địa chỉ Gmail không hợp lệ.';
  }
  if (code === 'auth/weak-password') {
    return 'Mật khẩu quá yếu (cần tối thiểu 6 ký tự).';
  }
  if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
    return 'Gmail hoặc mật khẩu không chính xác.';
  }
  if (code === 'auth/operation-not-allowed') {
    return 'Phương thức Email/Mật khẩu chưa được bật trong Firebase Console. Vui lòng dùng nút "Gmail Nhanh (Google)" ở bên cạnh hoặc bật Email/Password trong Firebase Authentication.';
  }
  if (code === 'auth/popup-closed-by-user') {
    return 'Bạn đã đóng cửa sổ chọn tài khoản Gmail.';
  }
  if (code === 'auth/popup-blocked') {
    return 'Trình duyệt đã chặn cửa sổ đăng nhập Gmail. Vui lòng cho phép pop-up hoặc thử lại.';
  }
  return msg;
}

export async function signInWithGooglePopup(): Promise<User> {
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

export async function registerWithEmail(
  email: string,
  password: string,
  displayName: string
): Promise<User> {
  const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
  const cleanName = sanitizeDisplayName(displayName);
  await updateProfile(cred.user, { displayName: cleanName });
  return cred.user;
}

export async function signInWithEmail(email: string, password: string): Promise<User> {
  const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
  return cred.user;
}

export async function signOutAccount(): Promise<void> {
  await signOut(auth);
}

export async function loadUserProfile(uid: string): Promise<UserSaveData | null> {
  const path = `users/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    if (!snap.exists()) return null;
    return snap.data() as UserSaveData;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

function buildSanitizedProfileBody(payload: SaveProfilePayload) {
  return {
    gold: Math.min(1000000000, Math.max(0, Math.floor(payload.gold))),
    trophies: Math.min(1000000, Math.max(0, Math.floor(payload.trophies))),
    ownedPartIds: payload.ownedPartIds.slice(0, 60),
    upgrades: sanitizeUpgrades(payload.upgrades),
    gridLayout: serializeGridToLayout(payload.gridState),
    claimedMissionIds: payload.claimedMissionIds.slice(0, 30),
    exploredPlanetIds: payload.exploredPlanetIds.slice(0, 12),
    bestAltitude: Math.min(100000000, Math.max(0, Math.round(payload.bestAltitude))),
    bestThrust: Math.min(10000000, Math.max(0, Math.round(payload.bestThrust))),
    flightsCompleted: Math.min(1000000, Math.max(0, Math.floor(payload.flightsCompleted))),
    launchedSuccessfully: Boolean(payload.launchedSuccessfully),
    unlockedPlanetIds: Array.from(new Set(['mercury', ...payload.unlockedPlanetIds])).slice(0, 8),
    completedPlanetIds: Array.from(new Set(payload.completedPlanetIds)).slice(0, 8),
    selectedPlanetId: (payload.selectedPlanetId || 'mercury').slice(0, 32)
  };
}

export async function createUserProfile(
  uid: string,
  displayName: string,
  payload: SaveProfilePayload
): Promise<UserSaveData> {
  const path = `users/${uid}`;
  const cleanName = sanitizeDisplayName(displayName);
  const body = buildSanitizedProfileBody(payload);

  try {
    await setDoc(doc(db, 'users', uid), {
      uid,
      displayName: cleanName,
      ...body,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
    await syncLeaderboardEntry(uid, cleanName, body.trophies);
    const created = await loadUserProfile(uid);
    return (
      created || {
        uid,
        displayName: cleanName,
        ...body
      }
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function saveUserProfile(
  uid: string,
  displayName: string,
  payload: SaveProfilePayload
): Promise<void> {
  const path = `users/${uid}`;
  const cleanName = sanitizeDisplayName(displayName);
  const body = buildSanitizedProfileBody(payload);

  try {
    await updateDoc(doc(db, 'users', uid), {
      displayName: cleanName,
      ...body,
      updatedAt: serverTimestamp()
    });
    await syncLeaderboardEntry(uid, cleanName, body.trophies);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function syncLeaderboardEntry(
  uid: string,
  displayName: string,
  trophies: number
): Promise<void> {
  const path = `leaderboard/${uid}`;
  const cleanName = sanitizeDisplayName(displayName);
  const cleanTrophies = Math.min(1000000, Math.max(0, Math.floor(trophies)));
  try {
    const ref = doc(db, 'leaderboard', uid);
    const snap = await getDoc(ref);
    if (snap.exists()) {
      await updateDoc(ref, {
        displayName: cleanName,
        trophies: cleanTrophies,
        updatedAt: serverTimestamp()
      });
    } else {
      await setDoc(ref, {
        uid,
        displayName: cleanName,
        trophies: cleanTrophies,
        updatedAt: serverTimestamp()
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchLeaderboard(): Promise<LeaderboardEntry[]> {
  const path = 'leaderboard';
  try {
    const q = query(
      collection(db, 'leaderboard'),
      orderBy('trophies', 'desc'),
      limit(10)
    );
    const snap = await getDocs(q);
    return snap.docs.map(d => d.data() as LeaderboardEntry);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}
