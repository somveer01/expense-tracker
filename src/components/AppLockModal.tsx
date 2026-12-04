import React, { useState, useEffect } from 'react';
import { X, Lock, Fingerprint, ShieldCheck, KeyRound, Check, Clock } from 'lucide-react';
import { useApp } from '../context/AppContext';

export type AutoLockTimeout = 'immediate' | '60' | '300' | '900' | 'never';

interface AppLockModalProps {
  isOpen: boolean;
  onClose: () => void;
  lockEnabled: boolean;
  biometricEnabled: boolean;
  autoLockTimeout: AutoLockTimeout;
  onEnablePin: (pin: string) => void;
  onDisableLock: () => void;
  onToggleBiometric: (enabled: boolean, credId?: string) => void;
  onChangeAutoLockTimeout: (timeout: AutoLockTimeout) => void;
  onLockNow: () => void;
}

const uint8ArrayToBase64Url = (bytes: Uint8Array): string => {
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
};

export const AppLockModal: React.FC<AppLockModalProps> = ({
  isOpen,
  onClose,
  lockEnabled,
  biometricEnabled,
  autoLockTimeout,
  onEnablePin,
  onDisableLock,
  onToggleBiometric,
  onChangeAutoLockTimeout,
  onLockNow
}) => {
  const { showToast } = useApp();
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [pinError, setPinError] = useState('');
  const [biometricSupported, setBiometricSupported] = useState(false);
  const [registeringBio, setRegisteringBio] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setNewPin('');
    setConfirmPin('');
    setPinError('');

    if (window.PublicKeyCredential && PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable) {
      PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable()
        .then(avail => setBiometricSupported(avail))
        .catch(() => setBiometricSupported(false));
    } else {
      setBiometricSupported(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSavePin = (e: React.FormEvent) => {
    e.preventDefault();
    setPinError('');
    if (!/^\d{4}$/.test(newPin)) {
      setPinError('Please enter a 4-digit numeric PIN.');
      return;
    }
    if (newPin !== confirmPin) {
      setPinError('PINs do not match.');
      return;
    }
    onEnablePin(newPin);
    setNewPin('');
    setConfirmPin('');
    showToast(lockEnabled ? '4-Digit PIN updated!' : 'App PIN Lock enabled!');
  };

  const handleEnableBiometric = async () => {
    if (biometricEnabled) {
      onToggleBiometric(false);
      showToast('Fingerprint unlock disabled.', 'info');
      return;
    }

    if (!biometricSupported) {
      showToast('Fingerprint / Biometric sensor is not available on this browser.', 'error');
      return;
    }

    setRegisteringBio(true);
    try {
      const challenge = new Uint8Array(32);
      window.crypto.getRandomValues(challenge);
      const userId = new Uint8Array(16);
      window.crypto.getRandomValues(userId);

      const credential = (await navigator.credentials.create({
        publicKey: {
          challenge,
          rp: {
            name: 'SurvivaTrack Expense App'
          },
          user: {
            id: userId,
            name: 'local-user@survivatrack',
            displayName: 'SurvivaTrack User'
          },
          pubKeyCredParams: [
            { type: 'public-key', alg: -7 },
            { type: 'public-key', alg: -257 }
          ],
          authenticatorSelection: {
            authenticatorAttachment: 'platform',
            userVerification: 'required',
            residentKey: 'preferred'
          },
          timeout: 60000
        }
      })) as PublicKeyCredential | null;

      if (credential && credential.rawId) {
        const credId = uint8ArrayToBase64Url(new Uint8Array(credential.rawId));
        onToggleBiometric(true, credId);
        showToast('Fingerprint / Biometric unlock enabled!');
      }
    } catch (err) {
      console.warn('Biometric setup failed:', err);
      showToast('Biometric setup cancelled or not supported on this device.', 'error');
    } finally {
      setRegisteringBio(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 dark:bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-md max-h-[90vh] overflow-y-auto bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 sm:p-6 shadow-2xl space-y-4">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-800 dark:hover:text-white p-1 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="flex items-center gap-3">
          <div className={`w-11 h-11 rounded-2xl flex items-center justify-center border ${
            lockEnabled
              ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800/40'
              : 'bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 border-indigo-200 dark:border-indigo-800/40'
          }`}>
            <Lock className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
              App Lock (PIN & Fingerprint)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {lockEnabled ? 'Protected • Asks PIN/Fingerprint when opened' : 'Secure your financial data'}
            </p>
          </div>
        </div>

        {/* Current Status & Quick Lock / Disable */}
        {lockEnabled && (
          <div className="p-3 rounded-2xl bg-emerald-50/80 dark:bg-emerald-950/30 border border-emerald-200/80 dark:border-emerald-800/40 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-bold text-emerald-700 dark:text-emerald-300">
              <ShieldCheck className="w-4 h-4" />
              <span>App Lock is Active</span>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onLockNow();
                }}
                className="px-2.5 py-1 bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] font-bold rounded-lg cursor-pointer"
              >
                Lock Now
              </button>
              <button
                type="button"
                onClick={() => {
                  onDisableLock();
                  showToast('App Lock disabled.', 'info');
                }}
                className="px-2.5 py-1 bg-white dark:bg-slate-800 hover:bg-rose-50 text-rose-600 dark:text-rose-400 border border-slate-200 dark:border-slate-700 text-[11px] font-bold rounded-lg cursor-pointer"
              >
                Turn Off
              </button>
            </div>
          </div>
        )}

        {/* Set / Change 4-Digit PIN Form */}
        <form onSubmit={handleSavePin} className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80 space-y-3">
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800 dark:text-white">
            <KeyRound className="w-3.5 h-3.5 text-indigo-500" />
            <span>{lockEnabled ? 'Change 4-Digit PIN' : 'Set 4-Digit PIN'}</span>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block text-[10px] font-semibold text-slate-500 dark:text-slate-400 mb-1">Enter 4-Digit PIN</label>
              <input
                type="password"
                autoComplete="new-password"
                inputMode="numeric"
                maxLength={4}
                value={newPin}
                onChange={(e) => setNewPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
                placeholder="••••"
                className="w-full px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-bold text-center tracking-[0.4em] text-slate-900 dark:text-white focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[10px] font-semibold text-slate-500 dark:text-slate-400 mb-1">Confirm PIN</label>
              <input
                type="password"
                autoComplete="new-password"
                inputMode="numeric"
                maxLength={4}
                value={confirmPin}
                onChange={(e) => setConfirmPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
                placeholder="••••"
                className="w-full px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-bold text-center tracking-[0.4em] text-slate-900 dark:text-white focus:border-indigo-500 focus:outline-none"
              />
            </div>
          </div>

          {pinError && <p className="text-[11px] font-semibold text-rose-500">{pinError}</p>}

          <button
            type="submit"
            className="w-full py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 transition cursor-pointer"
          >
            <Check className="w-3.5 h-3.5" />
            <span>{lockEnabled ? 'Update PIN' : 'Enable PIN Lock'}</span>
          </button>
        </form>

        {/* Fingerprint / Biometric Toggle (requires PIN enabled first as fallback) */}
        <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-indigo-100 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
              <Fingerprint className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <span className="text-xs font-bold text-slate-800 dark:text-white block">
                Fingerprint / Biometric
              </span>
              <span className="text-[10px] text-slate-500 dark:text-slate-400 block truncate">
                {!lockEnabled
                  ? 'Set a 4-digit PIN first to enable'
                  : biometricSupported
                  ? 'Use device fingerprint / Face ID'
                  : 'Not available on this browser'}
              </span>
            </div>
          </div>

          <button
            type="button"
            disabled={!lockEnabled || !biometricSupported || registeringBio}
            onClick={handleEnableBiometric}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition shrink-0 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
              biometricEnabled
                ? 'bg-emerald-600 text-white hover:bg-emerald-500'
                : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-300 dark:hover:bg-slate-600'
            }`}
          >
            {registeringBio ? 'Wait...' : biometricEnabled ? 'Enabled' : 'Enable'}
          </button>
        </div>

        {/* Auto-Lock Timer Setting */}
        <div className={`p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80 space-y-2.5 ${!lockEnabled ? 'opacity-50' : ''}`}>
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-100 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
              <Clock className="w-4 h-4" />
            </div>
            <div>
              <span className="text-xs font-bold text-slate-800 dark:text-white block">
                Auto-Lock Timer
              </span>
              <span className="text-[10px] text-slate-500 dark:text-slate-400 block">
                {lockEnabled ? 'Lock automatically after inactivity or app switch' : 'Enable PIN lock first to set timer'}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-1.5">
            {([
              { value: 'immediate', label: 'Immediate' },
              { value: '60', label: '1 Min' },
              { value: '300', label: '5 Min' },
              { value: '900', label: '15 Min' },
              { value: 'never', label: 'App Open Only' }
            ] as { value: AutoLockTimeout; label: string }[]).map(opt => {
              const active = autoLockTimeout === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  disabled={!lockEnabled}
                  onClick={() => {
                    onChangeAutoLockTimeout(opt.value);
                    showToast(`Auto-lock set to: ${opt.label}`);
                  }}
                  className={`py-1.5 px-2 rounded-xl text-[11px] font-bold transition cursor-pointer disabled:cursor-not-allowed ${
                    active
                      ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-600/25'
                      : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-indigo-400'
                  } ${opt.value === 'never' ? 'col-span-2' : ''}`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
