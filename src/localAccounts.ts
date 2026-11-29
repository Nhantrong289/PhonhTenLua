import { ShipUpgrades } from './types';
import { DEFAULT_OWNED_PART_IDS } from './partCatalog';
import {
  SaveProfilePayload,
  UserSaveData,
  serializeGridToLayout
} from './firebase';

const ACCOUNTS_INDEX_KEY = 'cosmocraft_local_accounts_v1';
const ACTIVE_SESSION_KEY = 'cosmocraft_active_local_user_v1';
const PROFILE_PREFIX = 'cosmocraft_local_profile_v1_';

interface StoredLocalAccount {
  username: string;
  displayName: string;
  salt: string;
  passwordHash: string;
  createdAtMs: number;
}

export interface LocalProfileData extends UserSaveData {
  username: string;
  isLocalAccount: true;
}

function normalizeUsername(raw: string): string {
  return raw.trim().toLowerCase();
}

export function validateUsernameInput(raw: string): string | null {
  const trimmed = raw.trim();
  if (trimmed.length < 3) {
    return 'Tên đăng nhập cần ít nhất 3 ký tự.';
  }
  if (trimmed.length > 32) {
    return 'Tên đăng nhập tối đa 32 ký tự.';
  }
  if (!/^[a-zA-Z0-9_.-]+(@[a-zA-Z0-9_.-]+)?$/.test(trimmed)) {
    return 'Tên đăng nhập chỉ dùng chữ không dấu, số và ký tự _ . -';
  }
  return null;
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

function generateSalt(): string {
  if (typeof window !== 'undefined' && window.crypto?.getRandomValues) {
    const bytes = new Uint8Array(12);
    window.crypto.getRandomValues(bytes);
    return Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');
  }
  return Math.random().toString(36).slice(2, 14);
}

async function hashPassword(salt: string, password: string): Promise<string> {
  const input = `${salt}:${password}`;
  if (typeof window !== 'undefined' && window.crypto?.subtle) {
    const encoded = new TextEncoder().encode(input);
    const digest = await window.crypto.subtle.digest('SHA-256', encoded);
    return Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, '0')).join('');
  }
  // Deterministic fallback hash only if WebCrypto subtle is unavailable
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let i = 0; i < input.length; i++) {
    const ch = input.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  return (h1 >>> 0).toString(16).padStart(8, '0') + (h2 >>> 0).toString(16).padStart(8, '0');
}

function readAccountsMap(): Record<string, StoredLocalAccount> {
  try {
    const raw = localStorage.getItem(ACCOUNTS_INDEX_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return typeof parsed === 'object' && parsed !== null ? parsed : {};
  } catch {
    return {};
  }
}

function writeAccountsMap(map: Record<string, StoredLocalAccount>): void {
  localStorage.setItem(ACCOUNTS_INDEX_KEY, JSON.stringify(map));
}

function buildLocalProfile(
  usernameKey: string,
  displayName: string,
  payload: SaveProfilePayload
): LocalProfileData {
  return {
    uid: `local_${usernameKey}`,
    username: usernameKey,
    displayName: sanitizeDisplayName(displayName),
    isLocalAccount: true,
    gold: Math.min(1000000000, Math.max(0, Math.floor(payload.gold))),
    trophies: Math.min(1000000, Math.max(0, Math.floor(payload.trophies))),
    ownedPartIds: Array.from(new Set([...DEFAULT_OWNED_PART_IDS, ...payload.ownedPartIds])).slice(0, 60),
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

export function hasLocalAccount(usernameOrEmail: string): boolean {
  const key = normalizeUsername(usernameOrEmail);
  const map = readAccountsMap();
  return Boolean(map[key]);
}

export async function registerLocalAccount(
  usernameRaw: string,
  password: string,
  displayName: string,
  initialPayload: SaveProfilePayload
): Promise<LocalProfileData> {
  const validationErr = validateUsernameInput(usernameRaw);
  if (validationErr) {
    throw new Error(validationErr);
  }
  if (password.length < 6) {
    throw new Error('Mật khẩu cần ít nhất 6 ký tự.');
  }

  const key = normalizeUsername(usernameRaw);
  const accounts = readAccountsMap();
  if (accounts[key]) {
    throw new Error('Tên đăng nhập này đã được tạo. Hãy chuyển sang mục Đăng Nhập.');
  }

  const cleanName = sanitizeDisplayName(displayName);
  const salt = generateSalt();
  const passwordHash = await hashPassword(salt, password);

  accounts[key] = {
    username: key,
    displayName: cleanName,
    salt,
    passwordHash,
    createdAtMs: Date.now()
  };
  writeAccountsMap(accounts);

  const profile = buildLocalProfile(key, cleanName, initialPayload);
  localStorage.setItem(`${PROFILE_PREFIX}${key}`, JSON.stringify(profile));
  localStorage.setItem(ACTIVE_SESSION_KEY, key);
  return profile;
}

export async function signInLocalAccount(
  usernameRaw: string,
  password: string
): Promise<LocalProfileData> {
  const key = normalizeUsername(usernameRaw);
  const accounts = readAccountsMap();
  const account = accounts[key];
  if (!account) {
    throw new Error('Không tìm thấy tài khoản này.');
  }

  const candidateHash = await hashPassword(account.salt, password);
  if (candidateHash !== account.passwordHash) {
    throw new Error('Mật khẩu không chính xác.');
  }

  localStorage.setItem(ACTIVE_SESSION_KEY, key);
  const loaded = loadLocalAccountProfile(key);
  if (loaded) return loaded;

  return {
    uid: `local_${key}`,
    username: key,
    displayName: account.displayName,
    isLocalAccount: true,
    gold: 15000,
    trophies: 0,
    ownedPartIds: DEFAULT_OWNED_PART_IDS,
    upgrades: { armorLevel: 1, engineLevel: 1, bombLevel: 1, goldLevel: 1 },
    gridLayout: {}
  };
}

export function loadLocalAccountProfile(usernameKey: string): LocalProfileData | null {
  try {
    const raw = localStorage.getItem(`${PROFILE_PREFIX}${usernameKey}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as LocalProfileData;
    return parsed && parsed.username ? parsed : null;
  } catch {
    return null;
  }
}

export function getActiveLocalSession(): LocalProfileData | null {
  try {
    const activeKey = localStorage.getItem(ACTIVE_SESSION_KEY);
    if (!activeKey) return null;
    const accounts = readAccountsMap();
    if (!accounts[activeKey]) {
      localStorage.removeItem(ACTIVE_SESSION_KEY);
      return null;
    }
    return loadLocalAccountProfile(activeKey) || {
      uid: `local_${activeKey}`,
      username: activeKey,
      displayName: accounts[activeKey].displayName,
      isLocalAccount: true,
      gold: 15000,
      trophies: 0,
      ownedPartIds: DEFAULT_OWNED_PART_IDS,
      upgrades: { armorLevel: 1, engineLevel: 1, bombLevel: 1, goldLevel: 1 },
      gridLayout: {}
    };
  } catch {
    return null;
  }
}

export function saveLocalAccountProfile(
  usernameKey: string,
  displayName: string,
  payload: SaveProfilePayload
): void {
  try {
    const accounts = readAccountsMap();
    if (accounts[usernameKey]) {
      accounts[usernameKey].displayName = sanitizeDisplayName(displayName);
      writeAccountsMap(accounts);
    }
    const profile = buildLocalProfile(usernameKey, displayName, payload);
    localStorage.setItem(`${PROFILE_PREFIX}${usernameKey}`, JSON.stringify(profile));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function signOutLocalAccount(): void {
  try {
    localStorage.removeItem(ACTIVE_SESSION_KEY);
  } catch {
    // Ignore
  }
}
