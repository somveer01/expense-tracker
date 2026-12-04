import React, { useState } from 'react';
import {
  X,
  User,
  LogIn,
  LogOut,
  LayoutDashboard,
  Wallet,
  CalendarDays,
  ShoppingBag,
  HandCoins,
  CreditCard,
  Sparkles,
  Settings,
  ChevronDown,
  ChevronRight,
  HardDrive,
  Sliders,
  Sun,
  Moon,
  RefreshCw,
  RotateCcw,
  Trash2,
  ShieldAlert,
  Lock
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useApp } from '../context/AppContext';
import { useTheme } from '../context/ThemeContext';
import { forceUpdateApp } from '../utils/appUpdate';

interface LeftMenuDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onOpenAuth: () => void;
  onOpenSimulator: () => void;
  onOpenOfflineModal: () => void;
  onOpenThemeModal: () => void;
  onOpenLockModal: () => void;
  lockEnabled: boolean;
}

export const LeftMenuDrawer: React.FC<LeftMenuDrawerProps> = ({
  isOpen,
  onClose,
  activeTab,
  setActiveTab,
  onOpenAuth,
  onOpenSimulator,
  onOpenOfflineModal,
  onOpenThemeModal,
  onOpenLockModal,
  lockEnabled
}) => {
  const { user, isOnline, logout } = useAuth();
  const {
    survivalAnalysis,
    resetToSampleData,
    clearAllData,
    requestDeleteConfirm,
    showToast
  } = useApp();
  const { theme, toggleTheme } = useTheme();
  const [settingsExpanded, setSettingsExpanded] = useState(true);

  if (!isOpen) return null;

  const formatCurrency = (amt: number) => '₹' + amt.toLocaleString('en-IN');

  const goToTab = (tab: string) => {
    setActiveTab(tab);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex animate-in fade-in duration-150">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/55 dark:bg-black/75 backdrop-blur-xs"
        onClick={onClose}
      />

      {/* Left Slide-Over Panel */}
      <aside className="relative z-10 w-[84vw] max-w-xs h-full bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col animate-in slide-in-from-left duration-200">
        {/* Top Brand + Close */}
        <div className="px-4 py-3.5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-violet-500 flex items-center justify-center shadow-sm">
              <ShieldAlert className="w-4 h-4 text-white" />
            </div>
            <div>
              <span className="font-extrabold text-sm text-slate-900 dark:text-white tracking-tight block leading-none">
                SurvivaTrack
              </span>
              <span className="text-[10px] text-slate-400 font-medium">Menu & Settings</span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-800 dark:hover:text-white rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
            title="Close Menu"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-3.5 space-y-4">
          {/* Profile Card */}
          <div className="p-3 rounded-2xl bg-gradient-to-br from-indigo-50/90 via-white to-slate-50 dark:from-indigo-950/30 dark:via-slate-800/70 dark:to-slate-900 border border-indigo-200/70 dark:border-slate-700/80 space-y-2.5">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-bold shadow-xs shrink-0">
                <User className="w-5 h-5" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                  {user ? user.email || user.displayName || 'Signed In User' : 'Offline Profile'}
                </p>
                <div className="flex items-center gap-1.5 text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">
                  <span className={`w-1.5 h-1.5 rounded-full ${isOnline ? 'bg-emerald-500' : 'bg-amber-500'}`} />
                  <span>{user ? 'Synced Account' : 'Local Device Storage'}</span>
                </div>
              </div>
            </div>

            {user ? (
              <button
                type="button"
                onClick={() => {
                  logout();
                  onClose();
                }}
                className="w-full py-1.5 px-3 bg-white dark:bg-slate-800 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-rose-600 dark:text-rose-400 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenAuth();
                }}
                className="w-full py-1.5 px-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition shadow-xs cursor-pointer"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Sign In / Sync Profile</span>
              </button>
            )}
          </div>

          {/* Navigation & More Features */}
          <div className="space-y-1">
            <span className="px-2 text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
              Navigation & Tools
            </span>

            <button
              type="button"
              onClick={() => goToTab('dashboard')}
              className={`w-full px-3 py-2.5 rounded-xl flex items-center justify-between text-xs font-semibold transition cursor-pointer ${
                activeTab === 'dashboard'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <LayoutDashboard className="w-4 h-4" />
                <span>Overview</span>
              </span>
              <span className={`text-[10px] font-bold px-1.5 py-0.2 rounded-full ${
                activeTab === 'dashboard' ? 'bg-white/20 text-white' : 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400'
              }`}>
                {survivalAnalysis.monthsRemaining}m
              </span>
            </button>

            <button
              type="button"
              onClick={() => goToTab('accounts')}
              className={`w-full px-3 py-2.5 rounded-xl flex items-center justify-between text-xs font-semibold transition cursor-pointer ${
                activeTab === 'accounts'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Wallet className="w-4 h-4 text-emerald-500" />
                <span>Bank Accounts & Cash</span>
              </span>
              <span className={`text-[11px] font-bold ${activeTab === 'accounts' ? 'text-white' : 'text-emerald-600 dark:text-emerald-400'}`}>
                {formatCurrency(survivalAnalysis.totalCapital)}
              </span>
            </button>

            <button
              type="button"
              onClick={() => goToTab('budget')}
              className={`w-full px-3 py-2.5 rounded-xl flex items-center justify-between text-xs font-semibold transition cursor-pointer ${
                activeTab === 'budget'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <CalendarDays className="w-4 h-4 text-indigo-500" />
                <span>Monthly Budget</span>
              </span>
              <span className={`text-[11px] font-bold ${activeTab === 'budget' ? 'text-white' : 'text-slate-500 dark:text-slate-400'}`}>
                {formatCurrency(survivalAnalysis.monthlyBurnRate)}
              </span>
            </button>

            <button
              type="button"
              onClick={() => goToTab('expenses')}
              className={`w-full px-3 py-2.5 rounded-xl flex items-center justify-between text-xs font-semibold transition cursor-pointer ${
                activeTab === 'expenses'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <ShoppingBag className="w-4 h-4 text-rose-500" />
                <span>Daily Expenses</span>
              </span>
            </button>

            <button
              type="button"
              onClick={() => goToTab('lent')}
              className={`w-full px-3 py-2.5 rounded-xl flex items-center justify-between text-xs font-semibold transition cursor-pointer ${
                activeTab === 'lent'
                  ? 'bg-amber-600 text-white shadow-xs'
                  : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <HandCoins className="w-4 h-4 text-amber-500" />
                <span>Money Lent (Receivables)</span>
              </span>
              <span className={`text-[11px] font-bold ${activeTab === 'lent' ? 'text-white' : 'text-amber-600 dark:text-amber-400'}`}>
                {formatCurrency(survivalAnalysis.totalReceivables)}
              </span>
            </button>

            <button
              type="button"
              onClick={() => goToTab('debts')}
              className={`w-full px-3 py-2.5 rounded-xl flex items-center justify-between text-xs font-semibold transition cursor-pointer ${
                activeTab === 'debts'
                  ? 'bg-purple-600 text-white shadow-xs'
                  : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <CreditCard className="w-4 h-4 text-purple-500" />
                <span>Debts & EMIs (Payables)</span>
              </span>
              <span className={`text-[11px] font-bold ${activeTab === 'debts' ? 'text-white' : 'text-purple-600 dark:text-purple-400'}`}>
                {formatCurrency(survivalAnalysis.totalPayables)}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenSimulator();
              }}
              className="w-full px-3 py-2.5 rounded-xl flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70 transition cursor-pointer"
            >
              <span className="flex items-center gap-2.5">
                <Sparkles className="w-4 h-4 text-indigo-500" />
                <span>Layoff Survival Simulator</span>
              </span>
            </button>
          </div>

          {/* Dedicated Settings Section */}
          <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-1">
            <button
              type="button"
              onClick={() => setSettingsExpanded(!settingsExpanded)}
              className="w-full px-2 py-1.5 flex items-center justify-between text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider hover:text-slate-800 dark:hover:text-white cursor-pointer"
            >
              <span className="flex items-center gap-1.5">
                <Settings className="w-3.5 h-3.5" />
                <span>Settings</span>
              </span>
              {settingsExpanded ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
            </button>

            {settingsExpanded && (
              <div className="space-y-1 pt-0.5">
                {/* App Lock (PIN / Fingerprint) */}
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenLockModal();
                  }}
                  className="w-full px-3 py-2 rounded-xl flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70 transition cursor-pointer"
                >
                  <span className="flex items-center gap-2.5">
                    <Lock className={`w-4 h-4 ${lockEnabled ? 'text-emerald-500' : 'text-indigo-500'}`} />
                    <span>App Lock (PIN / Fingerprint)</span>
                  </span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    lockEnabled
                      ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                  }`}>
                    {lockEnabled ? 'Active' : 'Off'}
                  </span>
                </button>

                {/* Light / Dark Mode */}
                <button
                  type="button"
                  onClick={toggleTheme}
                  className="w-full px-3 py-2 rounded-xl flex items-center justify-between text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70 transition cursor-pointer"
                >
                  <span className="flex items-center gap-2.5">
                    {theme === 'dark' ? (
                      <Sun className="w-4 h-4 text-amber-400" />
                    ) : (
                      <Moon className="w-4 h-4 text-indigo-500" />
                    )}
                    <span>Appearance</span>
                  </span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                    {theme === 'dark' ? 'Dark' : 'Light'}
                  </span>
                </button>

                {/* Theme & Font Settings */}
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenThemeModal();
                  }}
                  className="w-full px-3 py-2 rounded-xl flex items-center gap-2.5 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70 transition cursor-pointer"
                >
                  <Sliders className="w-4 h-4 text-slate-500" />
                  <span>Theme & Font Size</span>
                </button>

                {/* Backup & Restore */}
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenOfflineModal();
                  }}
                  className="w-full px-3 py-2 rounded-xl flex items-center gap-2.5 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70 transition cursor-pointer"
                >
                  <HardDrive className="w-4 h-4 text-emerald-500" />
                  <span>Backup & Restore Data</span>
                </button>

                {/* Update App (Clear Cache) */}
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    forceUpdateApp();
                  }}
                  className="w-full px-3 py-2 rounded-xl flex items-center gap-2.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400 bg-emerald-50/70 dark:bg-emerald-950/30 hover:bg-emerald-100/70 dark:hover:bg-emerald-950/50 transition cursor-pointer"
                >
                  <RefreshCw className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  <span>Update App (Clear Cache)</span>
                </button>

                {/* Load Sample Data */}
                <button
                  type="button"
                  onClick={() => {
                    resetToSampleData();
                    showToast('Demo sample data loaded!');
                    onClose();
                  }}
                  className="w-full px-3 py-2 rounded-xl flex items-center gap-2.5 text-xs font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/70 transition cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4 text-slate-400" />
                  <span>Load Demo Sample Data</span>
                </button>

                {/* Clear All Data */}
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    requestDeleteConfirm({
                      title: 'Clear All Data?',
                      message: 'This will remove all accounts, budgets, expenses, debts, and lent records from this device.',
                      onConfirm: () => {
                        clearAllData();
                        showToast('All data cleared.', 'error');
                      }
                    });
                  }}
                  className="w-full px-3 py-2 rounded-xl flex items-center gap-2.5 text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition cursor-pointer"
                >
                  <Trash2 className="w-4 h-4 text-rose-500" />
                  <span>Clear All Data</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </aside>
    </div>
  );
};
