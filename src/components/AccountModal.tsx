import React, { useEffect, useState } from 'react';
import { User } from 'firebase/auth';
import {
  X,
  UserPlus,
  LogIn,
  LogOut,
  Cloud,
  Check,
  Trophy,
  Coins,
  RefreshCw,
  Edit3,
  Mail,
  Lock,
  User as UserIcon,
  ShieldCheck
} from 'lucide-react';
import {
  LeaderboardEntry,
  fetchLeaderboard
} from '../firebase';
import { LocalProfileData, validateUsernameInput } from '../localAccounts';

interface AccountModalProps {
  isOpen: boolean;
  onClose: () => void;
  canClose?: boolean;
  user: User | null;
  localAccount: LocalProfileData | null;
  pilotName: string;
  needsRegistration: boolean;
  isSyncing: boolean;
  syncError: string | null;
  gold: number;
  trophies: number;
  onGoogleSignIn: () => Promise<void>;
  onNormalRegister: (identifier: string, password: string, pilotName: string) => Promise<void>;
  onNormalSignIn: (identifier: string, password: string) => Promise<void>;
  onCreatePilotAccount: (name: string) => Promise<void>;
  onUpdatePilotName: (name: string) => Promise<void>;
  onManualSync: () => Promise<void>;
  onSignOut: () => Promise<void>;
}

export const AccountModal: React.FC<AccountModalProps> = ({
  isOpen,
  onClose,
  canClose = true,
  user,
  localAccount,
  pilotName,
  needsRegistration,
  isSyncing,
  syncError,
  gold,
  trophies,
  onGoogleSignIn,
  onNormalRegister,
  onNormalSignIn,
  onCreatePilotAccount,
  onUpdatePilotName,
  onManualSync,
  onSignOut
}) => {
  const [authTab, setAuthTab] = useState<'normal' | 'gmail'>('normal');
  const [formMode, setFormMode] = useState<'register' | 'login'>('register');
  const [identifierInput, setIdentifierInput] = useState<string>('');
  const [passwordInput, setPasswordInput] = useState<string>('');
  const [nameInput, setNameInput] = useState<string>(pilotName || '');
  const [localError, setLocalError] = useState<string | null>(null);
  const [editingName, setEditingName] = useState<boolean>(false);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [loadingBoard, setLoadingBoard] = useState<boolean>(false);
  const [savedNotice, setSavedNotice] = useState<boolean>(false);

  const isSignedIn = Boolean(user || localAccount);

  useEffect(() => {
    setNameInput(pilotName || user?.displayName || localAccount?.displayName || '');
  }, [pilotName, user, localAccount, needsRegistration]);

  useEffect(() => {
    if (!isOpen || !user) return;
    setLoadingBoard(true);
    fetchLeaderboard()
      .then(entries => setLeaderboard(entries))
      .catch(() => setLeaderboard([]))
      .finally(() => setLoadingBoard(false));
  }, [isOpen, user, trophies]);

  if (!isOpen) return null;

  const handleSaveName = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameInput.trim()) return;
    if (needsRegistration) {
      await onCreatePilotAccount(nameInput.trim());
    } else {
      await onUpdatePilotName(nameInput.trim());
      setEditingName(false);
    }
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2000);
  };

  const handleNormalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    const trimmedId = identifierInput.trim();
    const validationError = validateUsernameInput(trimmedId);
    if (validationError) {
      setLocalError(validationError);
      return;
    }
    if (passwordInput.length < 6) {
      setLocalError('Mật khẩu cần ít nhất 6 ký tự.');
      return;
    }
    if (formMode === 'register') {
      if (!nameInput.trim()) {
        setLocalError('Vui lòng nhập tên phi công.');
        return;
      }
      await onNormalRegister(trimmedId, passwordInput, nameInput.trim());
    } else {
      await onNormalSignIn(trimmedId, passwordInput);
    }
  };

  const displayError = localError || syncError;

  return (
    <div
      className={
        canClose
          ? 'fixed inset-0 bg-black/75 backdrop-blur-sm z-50 flex items-center justify-center p-4'
          : 'relative z-10 w-full max-w-md'
      }
    >
      <div className="bg-slate-900/95 border border-slate-800 rounded-3xl max-w-md w-full p-6 shadow-2xl flex flex-col gap-4 text-white">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-cyan-500/20 border border-cyan-400/40 flex items-center justify-center text-cyan-400">
              {user ? <Cloud className="w-5 h-5" /> : <UserPlus className="w-5 h-5" />}
            </div>
            <div>
              <h3 className="text-base font-bold text-white">
                {!isSignedIn
                  ? 'Đăng Nhập / Tạo Tài Khoản'
                  : needsRegistration
                  ? 'Hoàn Tất Tạo Tài Khoản'
                  : user
                  ? 'Tài Khoản Phi Công Cloud'
                  : 'Tài Khoản Phi Công'}
              </h3>
              <p className="text-[11px] text-slate-400">
                {user
                  ? 'Lưu giữ vàng, cúp, linh kiện và tàu chiến trên đám mây'
                  : 'Không bắt buộc Gmail — chỉ cần tên đăng nhập & mật khẩu'}
              </p>
            </div>
          </div>
          {canClose && (
            <button
              onClick={onClose}
              className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
              aria-label="Đóng"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {displayError && (
          <div className="bg-red-500/15 border border-red-500/40 text-red-300 text-xs p-3 rounded-xl leading-relaxed">
            {displayError}
          </div>
        )}

        {!isSignedIn ? (
          <div className="flex flex-col gap-4">
            {/* Auth Method Selector */}
            <div className="grid grid-cols-2 gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs font-semibold">
              <button
                type="button"
                onClick={() => {
                  setAuthTab('normal');
                  setLocalError(null);
                }}
                className={`py-2 rounded-lg transition-colors flex items-center justify-center gap-1.5 cursor-pointer ${
                  authTab === 'normal'
                    ? 'bg-cyan-600 text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <UserIcon className="w-3.5 h-3.5" />
                Tài Khoản Thường
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthTab('gmail');
                  setLocalError(null);
                }}
                className={`py-2 rounded-lg transition-colors flex items-center justify-center gap-1.5 cursor-pointer ${
                  authTab === 'gmail'
                    ? 'bg-cyan-600 text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Mail className="w-3.5 h-3.5" />
                Dùng Gmail
              </button>
            </div>

            {authTab === 'normal' ? (
              <form onSubmit={handleNormalSubmit} className="flex flex-col gap-3">
                <div className="flex items-center justify-between text-xs pb-1">
                  <button
                    type="button"
                    onClick={() => {
                      setFormMode('register');
                      setLocalError(null);
                    }}
                    className={`font-bold pb-1 border-b-2 transition-colors cursor-pointer ${
                      formMode === 'register'
                        ? 'text-cyan-400 border-cyan-400'
                        : 'text-slate-400 border-transparent hover:text-white'
                    }`}
                  >
                    Tạo Tài Khoản Mới
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setFormMode('login');
                      setLocalError(null);
                    }}
                    className={`font-bold pb-1 border-b-2 transition-colors cursor-pointer ${
                      formMode === 'login'
                        ? 'text-cyan-400 border-cyan-400'
                        : 'text-slate-400 border-transparent hover:text-white'
                    }`}
                  >
                    Đã Có Tài Khoản? Đăng Nhập
                  </button>
                </div>

                {formMode === 'register' && (
                  <div className="relative">
                    <UserIcon className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      maxLength={40}
                      required
                      value={nameInput}
                      onChange={e => setNameInput(e.target.value)}
                      placeholder="Tên Phi Công (ví dụ: Thuyền Trưởng A)"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700 focus:border-cyan-400 outline-none text-xs text-white"
                    />
                  </div>
                )}

                <div className="relative">
                  <UserPlus className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={identifierInput}
                    onChange={e => setIdentifierInput(e.target.value)}
                    placeholder="Tên đăng nhập (VD: phicong01 — không cần Gmail)"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700 focus:border-cyan-400 outline-none text-xs text-white"
                  />
                </div>

                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    minLength={6}
                    required
                    value={passwordInput}
                    onChange={e => setPasswordInput(e.target.value)}
                    placeholder="Mật khẩu (tối thiểu 6 ký tự)"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700 focus:border-cyan-400 outline-none text-xs text-white"
                  />
                </div>

                <p className="text-[11px] text-slate-400 leading-relaxed">
                  Tên đăng nhập chỉ cần chữ không dấu hoặc số (VD: <span className="text-cyan-300">nam2026</span>). Dữ liệu tàu, vàng, cúp được lưu riêng cho từng tài khoản.
                </p>

                <button
                  type="submit"
                  disabled={isSyncing}
                  className="w-full py-3 mt-1 bg-gradient-to-r from-emerald-600 to-cyan-600 hover:from-emerald-500 hover:to-cyan-500 disabled:opacity-50 text-white font-bold text-xs rounded-xl shadow-lg flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  {formMode === 'register' ? (
                    <>
                      <UserPlus className="w-4 h-4" />
                      {isSyncing ? 'Đang tạo tài khoản...' : 'Tạo Tài Khoản Ngay'}
                    </>
                  ) : (
                    <>
                      <LogIn className="w-4 h-4" />
                      {isSyncing ? 'Đang đăng nhập...' : 'Đăng Nhập'}
                    </>
                  )}
                </button>
              </form>
            ) : (
              <div className="flex flex-col gap-4">
                <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 text-xs text-slate-300 space-y-2 leading-relaxed">
                  <p>
                    Nếu muốn đồng bộ đám mây giữa nhiều máy và tham gia bảng xếp hạng chung, bạn có thể chọn tài khoản <strong>Gmail (Google)</strong> với 1 lần chạm.
                  </p>
                  <p className="text-slate-400">
                    Tiến trình hiện tại (<strong>{gold.toLocaleString()} Vàng</strong>, <strong>{trophies} Cúp</strong>) sẽ được lưu vào hồ sơ của bạn.
                  </p>
                </div>

                <button
                  onClick={onGoogleSignIn}
                  disabled={isSyncing}
                  className="w-full py-3.5 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 disabled:opacity-50 text-white font-bold text-sm rounded-xl shadow-lg shadow-cyan-600/25 flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  <Mail className="w-4 h-4" />
                  {isSyncing ? 'Đang kết nối Gmail...' : 'Tạo Tài Khoản / Đăng Nhập Bằng Gmail'}
                </button>
              </div>
            )}
          </div>
        ) : user && needsRegistration ? (
          <form onSubmit={handleSaveName} className="flex flex-col gap-4">
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-slate-300 space-y-1">
              <div className="text-emerald-400 font-semibold flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5" />
                {user.email || 'Đã xác thực Gmail'}
              </div>
              <p className="text-slate-400">
                Đặt tên phi công của bạn để hoàn tất tạo tài khoản trên Firebase:
              </p>
            </div>
            <input
              type="text"
              maxLength={40}
              required
              value={nameInput}
              onChange={e => setNameInput(e.target.value)}
              placeholder="Nhập tên phi công (tối đa 40 ký tự)"
              className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-700 focus:border-cyan-400 outline-none text-sm text-white"
            />
            <button
              type="submit"
              disabled={isSyncing || !nameInput.trim()}
              className="w-full py-3 bg-gradient-to-r from-emerald-600 to-cyan-600 hover:from-emerald-500 hover:to-cyan-500 disabled:opacity-50 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2 cursor-pointer"
            >
              <UserPlus className="w-4 h-4" />
              {isSyncing ? 'Đang tạo tài khoản...' : 'Xác Nhận Tạo Tài Khoản'}
            </button>
            <button
              type="button"
              onClick={onSignOut}
              disabled={isSyncing}
              className="w-full py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-xs rounded-xl flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              Đổi Tài Khoản Khác
            </button>
          </form>
        ) : (
          <div className="flex flex-col gap-4">
            {/* Pilot Card */}
            <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2">
                {editingName ? (
                  <form onSubmit={handleSaveName} className="flex items-center gap-2 flex-1">
                    <input
                      type="text"
                      maxLength={40}
                      required
                      value={nameInput}
                      onChange={e => setNameInput(e.target.value)}
                      className="flex-1 px-3 py-1.5 rounded-lg bg-slate-900 border border-cyan-500 text-xs text-white outline-none"
                    />
                    <button
                      type="submit"
                      className="px-3 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-xs font-bold cursor-pointer"
                    >
                      Lưu
                    </button>
                  </form>
                ) : (
                  <div>
                    <div className="text-sm font-bold text-white flex items-center gap-2">
                      {pilotName || localAccount?.displayName}
                      <button
                        onClick={() => setEditingName(true)}
                        className="text-slate-400 hover:text-cyan-400 cursor-pointer"
                        title="Đổi tên phi công"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    {user?.email ? (
                      <div className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5">
                        <Mail className="w-3 h-3 text-cyan-400" /> {user.email}
                      </div>
                    ) : localAccount ? (
                      <div className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5">
                        <UserIcon className="w-3 h-3 text-cyan-400" /> @{localAccount.username}
                      </div>
                    ) : null}
                    <div className="text-[11px] text-emerald-400 flex items-center gap-1 mt-0.5">
                      {user ? (
                        <>
                          <Check className="w-3 h-3" /> Đã kết nối Firestore
                        </>
                      ) : (
                        <>
                          <ShieldCheck className="w-3 h-3" /> Lưu tự động trên thiết bị (Không cần Gmail)
                        </>
                      )}
                    </div>
                  </div>
                )}

                <div className="flex items-center gap-3 font-mono tabular-nums text-xs">
                  <span className="text-amber-400 flex items-center gap-1">
                    <Coins className="w-3.5 h-3.5" /> {gold.toLocaleString()}
                  </span>
                  <span className="text-amber-300 flex items-center gap-1">
                    <Trophy className="w-3.5 h-3.5" /> {trophies}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2 pt-2 border-t border-slate-800/80">
                <button
                  onClick={async () => {
                    await onManualSync();
                    setSavedNotice(true);
                    setTimeout(() => setSavedNotice(false), 2000);
                  }}
                  disabled={isSyncing}
                  className="flex-1 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-cyan-300 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
                  {savedNotice ? 'Đã lưu!' : user ? 'Lưu Lên Đám Mây' : 'Lưu Tiến Trình'}
                </button>
                <button
                  onClick={onSignOut}
                  className="px-4 py-2 rounded-xl bg-red-600/20 hover:bg-red-600/30 border border-red-500/40 text-red-300 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Đăng Xuất
                </button>
              </div>
            </div>

            {user ? (
              /* Public Leaderboard */
              <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 flex flex-col gap-2.5">
                <div className="text-xs font-bold text-amber-400 flex items-center gap-1.5">
                  <Trophy className="w-4 h-4" />
                  Bảng Xếp Hạng Phi Công
                </div>

                {loadingBoard ? (
                  <div className="text-xs text-slate-400 py-3 text-center">Đang tải bảng xếp hạng...</div>
                ) : leaderboard.length === 0 ? (
                  <div className="text-xs text-slate-500 py-3 text-center">Chưa có dữ liệu xếp hạng.</div>
                ) : (
                  <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                    {leaderboard.map((entry, idx) => (
                      <div
                        key={entry.uid}
                        className={`flex items-center justify-between px-3 py-1.5 rounded-lg text-xs ${
                          entry.uid === user.uid
                            ? 'bg-cyan-500/15 border border-cyan-500/30 text-white font-semibold'
                            : 'bg-slate-900/60 text-slate-300'
                        }`}
                      >
                        <span className="truncate">
                          #{idx + 1} · {entry.displayName}
                        </span>
                        <span className="font-mono tabular-nums text-amber-400 flex items-center gap-1 shrink-0">
                          <Trophy className="w-3 h-3" /> {entry.trophies}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              /* Optional Cloud Upgrade Card for Local Account Users */
              <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 flex flex-col gap-2.5">
                <div className="text-xs font-bold text-cyan-300 flex items-center gap-1.5">
                  <Cloud className="w-4 h-4" />
                  Đồng Bộ Đám Mây (Không Bắt Buộc)
                </div>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  Bạn đang chơi bằng tài khoản thường. Nếu muốn lưu dữ liệu lên đám mây hoặc vào Bảng Xếp Hạng toàn cầu, bạn có thể liên kết Gmail (vẫn giữ nguyên vàng, cúp và tàu hiện tại).
                </p>
                <button
                  type="button"
                  onClick={onGoogleSignIn}
                  disabled={isSyncing}
                  className="w-full py-2.5 rounded-xl bg-cyan-600/20 hover:bg-cyan-600/30 border border-cyan-500/40 text-cyan-200 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Mail className="w-3.5 h-3.5" />
                  {isSyncing ? 'Đang kết nối...' : 'Kết Nối Gmail Đám Mây'}
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

