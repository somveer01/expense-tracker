import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Fingerprint, Delete, Lock, KeyRound } from 'lucide-react';

interface AppLockScreenProps {
  storedPin: string;
  biometricEnabled: boolean;
  biometricCredId: string | null;
  onUnlock: () => void;
}

const base64UrlToUint8Array = (base64Url: string): Uint8Array => {
  const padding = '='.repeat((4 - (base64Url.length % 4)) % 4);
  const base64 = (base64Url + padding).replace(/-/g, '+').replace(/_/g, '/');
  const raw = atob(base64);
  const arr = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) {
    arr[i] = raw.charCodeAt(i);
  }
  return arr;
};

export const AppLockScreen: React.FC<AppLockScreenProps> = ({
  storedPin,
  biometricEnabled,
  biometricCredId,
  onUnlock
}) => {
  const hasBiometric = Boolean(biometricEnabled && biometricCredId && window.PublicKeyCredential);
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [biometricBusy, setBiometricBusy] = useState(false);
  const [showPinPad, setShowPinPad] = useState(!hasBiometric);
  const autoPromptedRef = useRef(false);

  const handleDigit = useCallback((digit: string) => {
    setError('');
    setPin(prev => {
      if (prev.length >= 4) return prev;
      const next = prev + digit;
      if (next.length === 4) {
        if (next === storedPin) {
          setTimeout(() => onUnlock(), 80);
        } else {
          setTimeout(() => {
            setError('Wrong PIN. Please try again.');
            setPin('');
          }, 150);
        }
      }
      return next;
    });
  }, [storedPin, onUnlock]);

  const handleBackspace = useCallback(() => {
    setError('');
    setPin(prev => prev.slice(0, -1));
  }, []);

  // Keyboard support on desktop (automatically switches to PIN pad if user types a digit)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (/^[0-9]$/.test(e.key)) {
        setShowPinPad(true);
        handleDigit(e.key);
      } else if (e.key === 'Backspace' && showPinPad) {
        handleBackspace();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleDigit, handleBackspace, showPinPad]);

  const handleBiometricUnlock = useCallback(async (isAuto = false) => {
    if (!biometricEnabled || !biometricCredId || !window.PublicKeyCredential) return;
    setBiometricBusy(true);
    setError('');
    try {
      const challenge = new Uint8Array(32);
      window.crypto.getRandomValues(challenge);
      const credIdBytes = base64UrlToUint8Array(biometricCredId);

      const assertion = await navigator.credentials.get({
        publicKey: {
          challenge,
          allowCredentials: [
            {
              id: credIdBytes as unknown as BufferSource,
              type: 'public-key',
              transports: ['internal']
            }
          ],
          userVerification: 'required',
          timeout: 60000
        }
      });

      if (assertion) {
        onUnlock();
      }
    } catch (err) {
      console.warn('Biometric unlock cancelled or failed:', err);
      if (!isAuto) {
        setError('Fingerprint not recognized or cancelled. Try again or use PIN.');
      }
    } finally {
      setBiometricBusy(false);
    }
  }, [biometricEnabled, biometricCredId, onUnlock]);

  // Auto-trigger Fingerprint prompt on mount when Biometric is enabled (default unlock method)
  useEffect(() => {
    if (hasBiometric && !autoPromptedRef.current) {
      autoPromptedRef.current = true;
      handleBiometricUnlock(true);
    }
  }, [hasBiometric, handleBiometricUnlock]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="App Lock Screen"
      className="fixed inset-0 z-[200] bg-slate-950 text-white flex flex-col items-center justify-center p-4 sm:p-5 overflow-y-auto min-h-[100dvh] select-none"
    >
      <div className="w-full max-w-xs flex flex-col items-center space-y-4 sm:space-y-5 my-auto py-2">
        {/* App Icon & Title */}
        <div className="flex flex-col items-center space-y-1.5 text-center">
          <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-violet-500 flex items-center justify-center shadow-lg shadow-indigo-500/30">
            {hasBiometric && !showPinPad ? (
              <Fingerprint className="w-6 h-6 sm:w-7 sm:h-7 text-white" />
            ) : (
              <Lock className="w-6 h-6 sm:w-7 sm:h-7 text-white" />
            )}
          </div>
          <div className="text-sm sm:text-base font-extrabold tracking-tight text-white">
            SurvivaTrack Locked
          </div>
          <p className="text-xs text-slate-400">
            {hasBiometric && !showPinPad
              ? 'Verify with Fingerprint / Face ID to unlock'
              : 'Enter your 4-digit PIN to view finances'}
          </p>
        </div>

        {/* Fixed-height error slot to prevent layout shift */}
        <div className="h-5 flex items-center justify-center">
          {error && (
            <p className="text-xs font-semibold text-rose-400 text-center">
              {error}
            </p>
          )}
        </div>

        {hasBiometric && !showPinPad ? (
          /* Default Fingerprint-First View when Biometric is enabled */
          <div className="w-full flex flex-col items-center space-y-3 pt-1">
            <button
              type="button"
              disabled={biometricBusy}
              onClick={() => handleBiometricUnlock(false)}
              className="w-full max-w-[260px] py-4 px-5 rounded-2xl bg-indigo-600 hover:bg-indigo-500 active:scale-[0.98] text-white text-sm font-bold flex flex-col items-center justify-center gap-2 shadow-lg shadow-indigo-600/30 transition cursor-pointer disabled:opacity-60"
            >
              <Fingerprint className={`w-9 h-9 ${biometricBusy ? 'animate-pulse' : ''}`} />
              <span>{biometricBusy ? 'Verifying Fingerprint...' : 'Unlock with Fingerprint'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setError('');
                setShowPinPad(true);
              }}
              className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-white text-xs font-semibold flex items-center gap-2 transition cursor-pointer"
            >
              <KeyRound className="w-3.5 h-3.5" />
              <span>Use 4-digit PIN instead</span>
            </button>
          </div>
        ) : (
          /* PIN Keypad View (default if no biometric, or optional fallback) */
          <>
            {/* 4-Dot PIN Indicator */}
            <div
              className="flex items-center justify-center gap-4 py-1"
              aria-label={`Entered ${pin.length} of 4 digits`}
            >
              {[0, 1, 2, 3].map(idx => (
                <div
                  key={idx}
                  className={`w-3.5 h-3.5 rounded-full transition-all duration-150 ${
                    idx < pin.length
                      ? 'bg-indigo-400 scale-110 shadow-sm shadow-indigo-400/50'
                      : 'bg-slate-800 border border-slate-700'
                  }`}
                />
              ))}
            </div>

            {/* Numeric Keypad */}
            <div className="grid grid-cols-3 gap-3 w-full max-w-[260px]">
              {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map(digit => (
                <button
                  key={digit}
                  type="button"
                  onClick={() => handleDigit(digit)}
                  className="h-14 rounded-2xl bg-slate-900 hover:bg-slate-800 active:scale-95 border border-slate-800 text-xl font-bold text-white transition cursor-pointer"
                >
                  {digit}
                </button>
              ))}

              {/* Bottom-Left: Fingerprint button (if enabled) or spacer */}
              {hasBiometric ? (
                <button
                  type="button"
                  disabled={biometricBusy}
                  onClick={() => handleBiometricUnlock(false)}
                  className="h-14 rounded-2xl bg-indigo-600/20 hover:bg-indigo-600/30 active:scale-95 border border-indigo-500/40 flex items-center justify-center text-indigo-300 transition cursor-pointer disabled:opacity-50"
                  title="Unlock with Fingerprint / Face ID"
                >
                  <Fingerprint className="w-6 h-6" />
                </button>
              ) : (
                <div className="h-14" />
              )}

              <button
                type="button"
                onClick={() => handleDigit('0')}
                className="h-14 rounded-2xl bg-slate-900 hover:bg-slate-800 active:scale-95 border border-slate-800 text-xl font-bold text-white transition cursor-pointer"
              >
                0
              </button>

              <button
                type="button"
                onClick={handleBackspace}
                className="h-14 rounded-2xl bg-slate-900 hover:bg-slate-800 active:scale-95 border border-slate-800 flex items-center justify-center text-slate-400 hover:text-white transition cursor-pointer"
                title="Backspace"
              >
                <Delete className="w-5 h-5" />
              </button>
            </div>

            {hasBiometric && (
              <button
                type="button"
                disabled={biometricBusy}
                onClick={() => handleBiometricUnlock(false)}
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 active:scale-95 text-white text-xs font-bold flex items-center gap-2 shadow-md shadow-indigo-600/25 transition cursor-pointer disabled:opacity-50"
              >
                <Fingerprint className="w-4 h-4" />
                <span>{biometricBusy ? 'Verifying...' : 'Unlock with Fingerprint'}</span>
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );
};
