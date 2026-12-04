import React, { useState, useEffect, useRef } from 'react';
import { Navbar } from './components/Navbar';
import { Dashboard } from './components/Dashboard';
import { AccountsManager } from './components/AccountsManager';
import { MonthlyBudgetManager } from './components/MonthlyBudgetManager';
import { DailyExpensesManager } from './components/DailyExpensesManager';
import { MoneyLentManager } from './components/MoneyLentManager';
import { DebtsManager } from './components/DebtsManager';
import { MiniRunwayBanner } from './components/MiniRunwayBanner';
import { AuthModal } from './components/AuthModal';
import { SurvivalSimulatorModal } from './components/SurvivalSimulatorModal';
import { OfflineBackupModal } from './components/OfflineBackupModal';
import { ThemeSettingsModal } from './components/ThemeSettingsModal';
import { LeftMenuDrawer } from './components/LeftMenuDrawer';
import { AppLockScreen } from './components/AppLockScreen';
import { AppLockModal, AutoLockTimeout } from './components/AppLockModal';
import { 
  ShieldCheck, 
  WifiOff, 
  HardDrive,
  LayoutDashboard,
  Wallet,
  CalendarDays,
  ShoppingBag,
  MoreHorizontal,
  CheckCircle2,
  AlertCircle,
  Info,
  X,
  Plus,
  Trash2
} from 'lucide-react';
import { useAuth } from './context/AuthContext';
import { useApp } from './context/AppContext';

export const App: React.FC = () => {
  const { isOnline } = useAuth();
  const { toast, showToast, deleteConfirm, closeDeleteConfirm, survivalAnalysis } = useApp();
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isSimulatorOpen, setIsSimulatorOpen] = useState(false);
  const [isOfflineModalOpen, setIsOfflineModalOpen] = useState(false);
  const [isThemeModalOpen, setIsThemeModalOpen] = useState(false);
  const [isAddExpenseOpen, setIsAddExpenseOpen] = useState(false);
  const [isAddAccountOpen, setIsAddAccountOpen] = useState(false);
  const [isMobileMoreOpen, setIsMobileMoreOpen] = useState(false);
  const [isLockModalOpen, setIsLockModalOpen] = useState(false);

  // App Lock State (4-Digit PIN + Biometric + Auto-Lock Timer)
  const [storedPin, setStoredPin] = useState<string>(() => localStorage.getItem('surviva_app_pin') || '');
  const [lockEnabled, setLockEnabled] = useState<boolean>(() => localStorage.getItem('surviva_lock_enabled') === 'true');
  const [biometricEnabled, setBiometricEnabled] = useState<boolean>(() => localStorage.getItem('surviva_biometric_enabled') === 'true');
  const [biometricCredId, setBiometricCredId] = useState<string | null>(() => localStorage.getItem('surviva_biometric_cred_id'));
  const [autoLockTimeout, setAutoLockTimeout] = useState<AutoLockTimeout>(() => {
    const saved = localStorage.getItem('surviva_auto_lock_timeout');
    if (saved === 'immediate' || saved === '60' || saved === '300' || saved === '900' || saved === 'never') {
      return saved;
    }
    return '60';
  });
  const [isLocked, setIsLocked] = useState<boolean>(() => {
    return localStorage.getItem('surviva_lock_enabled') === 'true' && Boolean(localStorage.getItem('surviva_app_pin'));
  });
  const lastActiveRef = useRef<number>(Date.now());

  const handleEnablePin = (pin: string) => {
    setStoredPin(pin);
    setLockEnabled(true);
    localStorage.setItem('surviva_app_pin', pin);
    localStorage.setItem('surviva_lock_enabled', 'true');
  };

  const handleDisableLock = () => {
    setLockEnabled(false);
    setBiometricEnabled(false);
    setIsLocked(false);
    localStorage.setItem('surviva_lock_enabled', 'false');
    localStorage.setItem('surviva_biometric_enabled', 'false');
  };

  const handleToggleBiometric = (enabled: boolean, credId?: string) => {
    setBiometricEnabled(enabled);
    localStorage.setItem('surviva_biometric_enabled', enabled ? 'true' : 'false');
    if (credId) {
      setBiometricCredId(credId);
      localStorage.setItem('surviva_biometric_cred_id', credId);
    }
  };

  const handleChangeAutoLockTimeout = (timeout: AutoLockTimeout) => {
    setAutoLockTimeout(timeout);
    localStorage.setItem('surviva_auto_lock_timeout', timeout);
    lastActiveRef.current = Date.now();
  };

  // Auto-Lock Timer (inactivity + background/tab switch)
  useEffect(() => {
    if (!lockEnabled || !storedPin || isLocked || autoLockTimeout === 'never') {
      return;
    }

    if (autoLockTimeout === 'immediate') {
      const handleVisibility = () => {
        if (document.visibilityState === 'hidden' && !isLockModalOpen) {
          setIsLocked(true);
        }
      };
      document.addEventListener('visibilitychange', handleVisibility);
      return () => document.removeEventListener('visibilitychange', handleVisibility);
    }

    const timeoutMs = Number(autoLockTimeout) * 1000;
    let timerId: number;

    const resetTimer = () => {
      lastActiveRef.current = Date.now();
      window.clearTimeout(timerId);
      timerId = window.setTimeout(() => {
        setIsLocked(true);
      }, timeoutMs);
    };

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        if (Date.now() - lastActiveRef.current >= timeoutMs) {
          setIsLocked(true);
        } else {
          resetTimer();
        }
      }
    };

    resetTimer();
    const events = ['pointerdown', 'keydown', 'touchstart', 'scroll'] as const;
    events.forEach(ev => window.addEventListener(ev, resetTimer, { passive: true }));
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      window.clearTimeout(timerId);
      events.forEach(ev => window.removeEventListener(ev, resetTimer));
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [lockEnabled, storedPin, isLocked, autoLockTimeout, isLockModalOpen]);

  // Capture PWA install prompt
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);

  useEffect(() => {
    const handleBeforeInstall = (e: any) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    return () => window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
  }, []);

  const formatCurrency = (amt: number) => '₹' + amt.toLocaleString('en-IN');

  if (isLocked && lockEnabled && storedPin) {
    return (
      <AppLockScreen
        storedPin={storedPin}
        biometricEnabled={biometricEnabled}
        biometricCredId={biometricCredId}
        onUnlock={() => setIsLocked(false)}
      />
    );
  }

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-hidden bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col font-sans selection:bg-indigo-500 selection:text-white transition-colors duration-200">
      {/* Offline Status Banner */}
      {!isOnline && (
        <div className="bg-amber-500 text-slate-950 text-xs py-2 px-3 sm:px-4 font-bold flex items-center justify-between shadow-lg sticky top-0 z-50 w-full max-w-full">
          <div className="flex items-center gap-2 mx-auto sm:mx-0 min-w-0">
            <WifiOff className="w-4 h-4 shrink-0" />
            <span className="truncate">
              ⚡ Offline Mode: Changes are saved safely to your device!
            </span>
          </div>
          <button
            onClick={() => setIsOfflineModalOpen(true)}
            className="hidden sm:flex items-center gap-1 bg-slate-950 text-amber-300 px-2.5 py-0.5 rounded-lg text-[11px] font-semibold hover:bg-slate-900 transition shrink-0"
          >
            <HardDrive className="w-3 h-3" />
            <span>Backup Data</span>
          </button>
        </div>
      )}

      {/* Top Header & Navigation */}
      <Navbar
        onOpenAuth={() => setIsAuthOpen(true)}
        onOpenSimulator={() => setIsSimulatorOpen(true)}
        onOpenOfflineModal={() => setIsOfflineModalOpen(true)}
        onOpenThemeModal={() => setIsThemeModalOpen(true)}
        onOpenLeftDrawer={() => setIsMobileMoreOpen(true)}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 lg:px-8 pt-4 sm:pt-6 pb-24 sm:pb-12 min-w-0">
        {/* Compact Runway Banner on Sub-Tabs */}
        {activeTab !== 'dashboard' && activeTab !== 'budget' && activeTab !== 'accounts' && activeTab !== 'lent' && activeTab !== 'debts' && (
          <MiniRunwayBanner 
            setActiveTab={setActiveTab}
            onOpenSimulator={() => setIsSimulatorOpen(true)}
          />
        )}

        {activeTab === 'dashboard' && (
          <Dashboard
            setActiveTab={setActiveTab}
            onOpenSimulator={() => setIsSimulatorOpen(true)}
            onOpenAddExpense={() => {
              setActiveTab('expenses');
              setIsAddExpenseOpen(true);
            }}
            onOpenAddAccount={() => {
              setActiveTab('accounts');
              setIsAddAccountOpen(true);
            }}
          />
        )}

        {activeTab === 'accounts' && (
          <AccountsManager 
            isAddModalOpen={isAddAccountOpen}
            setIsAddModalOpen={setIsAddAccountOpen}
          />
        )}

        {activeTab === 'budget' && (
          <MonthlyBudgetManager />
        )}

        {activeTab === 'expenses' && (
          <DailyExpensesManager
            isAddModalOpen={isAddExpenseOpen}
            setIsAddModalOpen={setIsAddExpenseOpen}
          />
        )}

        {activeTab === 'lent' && (
          <MoneyLentManager />
        )}

        {activeTab === 'debts' && (
          <DebtsManager />
        )}
      </main>

      {/* Native Mobile Bottom Navigation Bar */}
      <nav className="sm:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-slate-900/95 border-t border-slate-200/80 dark:border-slate-800 backdrop-blur-lg px-2 py-1.5 flex items-center justify-around shadow-2xl transition-colors">
        {/* 1. Dashboard */}
        <button
          onClick={() => setActiveTab('dashboard')}
          className={`flex flex-col items-center gap-0.5 py-1 px-2.5 rounded-xl transition ${
            activeTab === 'dashboard' 
              ? 'text-indigo-600 dark:text-indigo-400 font-bold' 
              : 'text-slate-500 dark:text-slate-400'
          }`}
        >
          <div className="relative">
            <LayoutDashboard className="w-5 h-5" />
            {survivalAnalysis.totalCapital > 0 && (
              <span className="absolute -top-1 -right-3 text-[8px] font-black bg-indigo-600 text-white px-1 rounded-full leading-tight">
                {survivalAnalysis.monthsRemaining}m
              </span>
            )}
          </div>
          <span className="text-[10px]">Overview</span>
        </button>

        {/* 2. Capital / Accounts */}
        <button
          onClick={() => setActiveTab('accounts')}
          className={`flex flex-col items-center gap-0.5 py-1 px-2.5 rounded-xl transition ${
            activeTab === 'accounts' 
              ? 'text-indigo-600 dark:text-indigo-400 font-bold' 
              : 'text-slate-500 dark:text-slate-400'
          }`}
        >
          <Wallet className="w-5 h-5" />
          <span className="text-[10px]">Accounts</span>
        </button>

        {/* 3. Central Quick Add Floating Pill Button */}
        <button
          onClick={() => {
            setActiveTab('expenses');
            setIsAddExpenseOpen(true);
          }}
          className="flex flex-col items-center -mt-5"
          title="Add Daily Expense"
        >
          <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-indigo-600 to-violet-600 text-white flex items-center justify-center shadow-lg shadow-indigo-600/30 active:scale-95 transition">
            <Plus className="w-6 h-6 stroke-[2.5]" />
          </div>
          <span className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 mt-0.5">Add</span>
        </button>

        {/* 4. Budget */}
        <button
          onClick={() => setActiveTab('budget')}
          className={`flex flex-col items-center gap-0.5 py-1 px-2.5 rounded-xl transition ${
            activeTab === 'budget' 
              ? 'text-indigo-600 dark:text-indigo-400 font-bold' 
              : 'text-slate-500 dark:text-slate-400'
          }`}
        >
          <CalendarDays className="w-5 h-5" />
          <span className="text-[10px]">Budget</span>
        </button>

        {/* 5. More Menu */}
        <button
          onClick={() => setIsMobileMoreOpen(true)}
          className={`flex flex-col items-center gap-0.5 py-1 px-2.5 rounded-xl transition ${
            (activeTab === 'lent' || activeTab === 'debts') 
              ? 'text-indigo-600 dark:text-indigo-400 font-bold' 
              : 'text-slate-500 dark:text-slate-400'
          }`}
        >
          <MoreHorizontal className="w-5 h-5" />
          <span className="text-[10px]">More</span>
        </button>
      </nav>

      <LeftMenuDrawer
        isOpen={isMobileMoreOpen}
        onClose={() => setIsMobileMoreOpen(false)}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenAuth={() => setIsAuthOpen(true)}
        onOpenSimulator={() => setIsSimulatorOpen(true)}
        onOpenOfflineModal={() => setIsOfflineModalOpen(true)}
        onOpenThemeModal={() => setIsThemeModalOpen(true)}
        onOpenLockModal={() => setIsLockModalOpen(true)}
        lockEnabled={lockEnabled}
      />

      {/* Desktop Footer */}
      <footer className="border-t border-slate-200/80 dark:border-slate-900 bg-white dark:bg-slate-950/80 py-6 text-center text-xs text-slate-500 hidden sm:block transition-colors">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400 font-medium">
            <ShieldCheck className="w-4 h-4 text-indigo-500" />
            <span>SurvivaTrack • Modern Layoff Survival Runway App</span>
          </div>
          <div className="text-slate-500 text-[11px] flex items-center gap-3">
            <button
              onClick={() => setIsThemeModalOpen(true)}
              className="hover:text-slate-800 dark:hover:text-slate-300 underline"
            >
              Theme & Font Settings
            </button>
            <span>•</span>
            <button
              onClick={() => setIsOfflineModalOpen(true)}
              className="hover:text-slate-800 dark:hover:text-slate-300 underline"
            >
              Offline Backup
            </button>
            <span>•</span>
            <span>100% Offline & Private</span>
          </div>
        </div>
      </footer>

      {/* Global Modals */}
      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
      />

      <SurvivalSimulatorModal
        isOpen={isSimulatorOpen}
        onClose={() => setIsSimulatorOpen(false)}
      />

      <OfflineBackupModal
        isOpen={isOfflineModalOpen}
        onClose={() => setIsOfflineModalOpen(false)}
        deferredInstallPrompt={deferredPrompt}
      />

      <AppLockModal
        isOpen={isLockModalOpen}
        onClose={() => setIsLockModalOpen(false)}
        lockEnabled={lockEnabled}
        biometricEnabled={biometricEnabled}
        autoLockTimeout={autoLockTimeout}
        onEnablePin={handleEnablePin}
        onDisableLock={handleDisableLock}
        onToggleBiometric={handleToggleBiometric}
        onChangeAutoLockTimeout={handleChangeAutoLockTimeout}
        onLockNow={() => setIsLocked(true)}
      />

      <ThemeSettingsModal
        isOpen={isThemeModalOpen}
        onClose={() => setIsThemeModalOpen(false)}
      />

      {/* Global Toast Notification (Centered with vivid theme) */}
      {toast && (
        <div className="fixed top-5 sm:top-7 left-1/2 -translate-x-1/2 z-[130] w-[92vw] max-w-md pointer-events-none flex justify-center animate-in fade-in slide-in-from-top-4 zoom-in-95 duration-200">
          <div className={`pointer-events-auto w-full flex items-center justify-between gap-3 px-4 py-3 rounded-2xl shadow-2xl border text-xs sm:text-sm font-semibold backdrop-blur-md transition-all ${
            toast.type === 'error'
              ? 'bg-rose-600 text-white border-rose-400/50 shadow-rose-950/30'
              : toast.type === 'info'
              ? 'bg-indigo-600 text-white border-indigo-400/50 shadow-indigo-950/30'
              : 'bg-emerald-600 text-white border-emerald-400/50 shadow-emerald-950/30'
          }`}>
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="p-1 rounded-xl bg-white/20 shrink-0">
                {toast.type === 'error' ? (
                  <AlertCircle className="w-4 h-4 text-white" />
                ) : toast.type === 'info' ? (
                  <Info className="w-4 h-4 text-white" />
                ) : (
                  <CheckCircle2 className="w-4 h-4 text-white" />
                )}
              </div>
              <span className="truncate">{toast.msg}</span>
            </div>
            <button
              type="button"
              onClick={() => showToast('', 'info')}
              className="p-1 rounded-lg hover:bg-white/20 text-white/80 hover:text-white transition shrink-0 cursor-pointer"
              title="Dismiss"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Global Delete Confirmation Dialog (Centered) */}
      {deleteConfirm && deleteConfirm.isOpen && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-black/60 dark:bg-black/80 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="relative w-full max-w-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 sm:p-6 shadow-2xl text-center space-y-4 animate-in zoom-in-95 duration-150">
            <div className="w-14 h-14 rounded-2xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200/80 dark:border-rose-900/60 flex items-center justify-center text-rose-600 dark:text-rose-400 mx-auto shadow-sm">
              <Trash2 className="w-7 h-7" />
            </div>

            <div className="space-y-1">
              <h3 className="text-base sm:text-lg font-black text-slate-900 dark:text-white">
                {deleteConfirm.title}
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                {deleteConfirm.message}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-2">
              <button
                type="button"
                onClick={closeDeleteConfirm}
                className="py-2.5 px-4 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-300 rounded-2xl text-xs sm:text-sm font-bold transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  deleteConfirm.onConfirm();
                  closeDeleteConfirm();
                }}
                className="py-2.5 px-4 bg-rose-600 hover:bg-rose-500 active:scale-95 text-white rounded-2xl text-xs sm:text-sm font-bold shadow-md shadow-rose-600/30 transition flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
                <span>Delete</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
