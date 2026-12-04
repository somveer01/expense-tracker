import React, { useState } from 'react';
import { 
  ShoppingBag, 
  Plus, 
  Trash2, 
  Calendar, 
  Search, 
  Filter, 
  Wallet, 
  X,
  Edit3,
  Home,
  CreditCard,
  Flame,
  Droplets,
  Zap,
  Wifi,
  Coffee,
  HeartPulse,
  Film,
  MoreHorizontal,
  Check,
  TrendingDown,
  ArrowDownRight,
  GraduationCap,
  ShieldCheck,
  Smartphone,
  Wrench,
  Car
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DailyExpense } from '../types';

interface DailyExpensesManagerProps {
  isAddModalOpen?: boolean;
  setIsAddModalOpen?: (open: boolean) => void;
}

export const DailyExpensesManager: React.FC<DailyExpensesManagerProps> = ({
  isAddModalOpen: parentModalOpen,
  setIsAddModalOpen: parentSetModalOpen
}) => {
  const { 
    dailyExpenses, 
    addDailyExpense, 
    updateDailyExpense,
    deleteDailyExpense, 
    selectedMonth, 
    accounts, 
    getBudgetForMonth,
    survivalAnalysis,
    requestDeleteConfirm
  } = useApp();

  const [localModalOpen, setLocalModalOpen] = useState(false);
  const isModalOpen = parentModalOpen !== undefined ? parentModalOpen : localModalOpen;
  const setIsModalOpen = parentSetModalOpen || setLocalModalOpen;

  const [editingExpense, setEditingExpense] = useState<DailyExpense | null>(null);

  const currentBudget = getBudgetForMonth(selectedMonth);

  // Form State
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState<number | ''>('');
  const [categoryId, setCategoryId] = useState(currentBudget.categories[0]?.id || '');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [bankAccountId, setBankAccountId] = useState(accounts[0]?.id || '');
  const [deductFromAccount, setDeductFromAccount] = useState(true);
  const [notes, setNotes] = useState('');

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilterCategory, setSelectedFilterCategory] = useState<string>('all');
  const [selectedFilterAccountType, setSelectedFilterAccountType] = useState<string>('all');
  const [activeSubTab, setActiveSubTab] = useState<'report' | 'summary'>('report');

  const formatCurrency = (amt: number) => '₹' + amt.toLocaleString('en-IN');

  const getCategoryIcon = (name: string) => {
    const n = name.toLowerCase();
    if (n.includes('home') || n.includes('rent') || n.includes('flat')) return <Home className="w-4 h-4 text-amber-500" />;
    if (n.includes('fee') || n.includes('shivansh') || n.includes('school') || n.includes('college')) return <GraduationCap className="w-4 h-4 text-purple-500" />;
    if (n.includes('lic') || n.includes('insurance')) return <ShieldCheck className="w-4 h-4 text-teal-500" />;
    if (n.includes('recharge') || n.includes('mobile') || n.includes('phone')) return <Smartphone className="w-4 h-4 text-sky-500" />;
    if (n.includes('food') || n.includes('grocery') || n.includes('ration')) return <ShoppingBag className="w-4 h-4 text-emerald-500" />;
    if (n.includes('water')) return <Droplets className="w-4 h-4 text-cyan-500" />;
    if (n.includes('electric') || n.includes('bijli') || n.includes('power')) return <Zap className="w-4 h-4 text-yellow-500" />;
    if (n.includes('gas') || n.includes('lpg') || n.includes('fuel')) return <Flame className="w-4 h-4 text-rose-500" />;
    if (n.includes('medical') || n.includes('medicine') || n.includes('health') || n.includes('doctor')) return <HeartPulse className="w-4 h-4 text-red-500" />;
    if (n.includes('milk') || n.includes('dairy') || n.includes('doodh')) return <Coffee className="w-4 h-4 text-orange-500" />;
    if (n.includes('manti') || n.includes('maint') || n.includes('repair')) return <Wrench className="w-4 h-4 text-indigo-500" />;
    if (n.includes('traval') || n.includes('travel') || n.includes('petrol') || n.includes('car')) return <Car className="w-4 h-4 text-blue-500" />;
    if (n.includes('wifi') || n.includes('broadband') || n.includes('internet')) return <Wifi className="w-4 h-4 text-violet-500" />;
    if (n.includes('emi') || n.includes('loan')) return <CreditCard className="w-4 h-4 text-purple-500" />;
    if (n.includes('dining') || n.includes('entertainment')) return <Film className="w-4 h-4 text-pink-500" />;
    return <MoreHorizontal className="w-4 h-4 text-slate-400" />;
  };

  const getCategoryBg = (name: string) => {
    const n = name.toLowerCase();
    if (n.includes('home') || n.includes('rent')) return 'bg-amber-50 dark:bg-amber-950/40 border-amber-200/60 dark:border-amber-900/40 text-amber-600 dark:text-amber-400';
    if (n.includes('fee') || n.includes('shivansh')) return 'bg-purple-50 dark:bg-purple-950/40 border-purple-200/60 dark:border-purple-900/40 text-purple-600 dark:text-purple-400';
    if (n.includes('lic')) return 'bg-teal-50 dark:bg-teal-950/40 border-teal-200/60 dark:border-teal-900/40 text-teal-600 dark:text-teal-400';
    if (n.includes('recharge')) return 'bg-sky-50 dark:bg-sky-950/40 border-sky-200/60 dark:border-sky-900/40 text-sky-600 dark:text-sky-400';
    if (n.includes('food')) return 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200/60 dark:border-emerald-900/40 text-emerald-600 dark:text-emerald-400';
    if (n.includes('water')) return 'bg-cyan-50 dark:bg-cyan-950/40 border-cyan-200/60 dark:border-cyan-900/40 text-cyan-600 dark:text-cyan-400';
    if (n.includes('electric')) return 'bg-yellow-50 dark:bg-yellow-950/40 border-yellow-200/60 dark:border-yellow-900/40 text-yellow-600 dark:text-yellow-400';
    if (n.includes('gas')) return 'bg-rose-50 dark:bg-rose-950/40 border-rose-200/60 dark:border-rose-900/40 text-rose-600 dark:text-rose-400';
    if (n.includes('medical')) return 'bg-red-50 dark:bg-red-950/40 border-red-200/60 dark:border-red-900/40 text-red-600 dark:text-red-400';
    if (n.includes('milk')) return 'bg-orange-50 dark:bg-orange-950/40 border-orange-200/60 dark:border-orange-900/40 text-orange-600 dark:text-orange-400';
    if (n.includes('manti') || n.includes('maint')) return 'bg-indigo-50 dark:bg-indigo-950/40 border-indigo-200/60 dark:border-indigo-900/40 text-indigo-600 dark:text-indigo-400';
    if (n.includes('traval') || n.includes('travel')) return 'bg-blue-50 dark:bg-blue-950/40 border-blue-200/60 dark:border-blue-900/40 text-blue-600 dark:text-blue-400';
    if (n.includes('wifi')) return 'bg-violet-50 dark:bg-violet-950/40 border-violet-200/60 dark:border-violet-900/40 text-violet-600 dark:text-violet-400';
    if (n.includes('emi') || n.includes('loan')) return 'bg-purple-50 dark:bg-purple-950/40 border-purple-200/60 dark:border-purple-900/40 text-purple-600 dark:text-purple-400';
    return 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300';
  };

  const openAddModal = () => {
    setEditingExpense(null);
    setTitle('');
    setAmount('');
    setCategoryId(currentBudget.categories[0]?.id || '');
    setDate(new Date().toISOString().split('T')[0]);
    setBankAccountId(accounts[0]?.id || '');
    setDeductFromAccount(true);
    setNotes('');
    setIsModalOpen(true);
  };

  const startEditExpense = (exp: DailyExpense) => {
    setEditingExpense(exp);
    setTitle(exp.title);
    setAmount(exp.amount);
    setCategoryId(exp.categoryId);
    setDate(exp.date);
    setBankAccountId(exp.bankAccountId || accounts[0]?.id || '');
    setDeductFromAccount(true);
    setNotes(exp.notes || '');
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || amount === '') return;

    const cleanAmt = String(amount).replace(/[^0-9.-]+/g, '');
    const numAmt = parseFloat(cleanAmt);
    if (isNaN(numAmt) || numAmt <= 0) return;

    const effectiveCatId = categoryId || currentBudget.categories[0]?.id || 'cat-misc';
    const matchedCat = currentBudget.categories.find(c => c.id === effectiveCatId);
    const categoryName = matchedCat ? matchedCat.name : 'Daily Expense';

    if (editingExpense) {
      updateDailyExpense(editingExpense.id, {
        title: title.trim(),
        amount: numAmt,
        categoryId: effectiveCatId,
        categoryName,
        date: date || new Date().toISOString().split('T')[0],
        bankAccountId: bankAccountId || undefined,
        notes: notes.trim() || undefined
      }, deductFromAccount);
    } else {
      addDailyExpense({
        title: title.trim(),
        amount: numAmt,
        categoryId: effectiveCatId,
        categoryName,
        date: date || new Date().toISOString().split('T')[0],
        bankAccountId: bankAccountId || undefined,
        notes: notes.trim() || undefined
      }, deductFromAccount);
    }

    setIsModalOpen(false);
  };

  // Filter current month expenses
  const monthExpenses = dailyExpenses.filter(e => e.date.startsWith(selectedMonth));

  const filteredExpenses = monthExpenses.filter(exp => {
    const matchesSearch = exp.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          exp.categoryName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          (exp.notes && exp.notes.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesCategory = selectedFilterCategory === 'all' || exp.categoryId === selectedFilterCategory;
    const expAccount = exp.bankAccountId ? accounts.find(a => a.id === exp.bankAccountId) : undefined;
    const matchesAccountType = selectedFilterAccountType === 'all' || expAccount?.accountType === selectedFilterAccountType;
    return matchesSearch && matchesCategory && matchesAccountType;
  });

  const totalSpentThisMonth = monthExpenses.reduce((sum, e) => sum + e.amount, 0);
  const filteredTotal = filteredExpenses.reduce((sum, e) => sum + e.amount, 0);
  const budgetUtilization = survivalAnalysis.monthlyBurnRate > 0 
    ? Math.min(100, Math.round((totalSpentThisMonth / survivalAnalysis.monthlyBurnRate) * 100))
    : 0;

  // Build Category-wise Summary for selected month
  const categorySummary = (() => {
    const map = new Map<string, { id: string; name: string; total: number; count: number }>();
    currentBudget.categories.forEach(cat => {
      map.set(cat.id, { id: cat.id, name: cat.name, total: 0, count: 0 });
    });
    monthExpenses.forEach(exp => {
      const existing = map.get(exp.categoryId);
      if (existing) {
        existing.total += exp.amount;
        existing.count += 1;
      } else {
        map.set(exp.categoryId, {
          id: exp.categoryId,
          name: exp.categoryName,
          total: exp.amount,
          count: 1
        });
      }
    });
    return Array.from(map.values()).sort((a, b) => b.total - a.total);
  })();

  // Dynamic Account-Type-wise Expense Summary (only shows types with actual spending > 0)
  const accountTypeSummary = (() => {
    const labels: Record<string, string> = {
      savings: 'Savings Account',
      salary: 'Salary Account',
      cash: 'Cash',
      current: 'Current Account',
      fd: 'Fixed Deposit',
      wallet: 'Digital Wallet'
    };
    const map = new Map<string, { type: string; label: string; total: number; count: number }>();

    monthExpenses.forEach(exp => {
      if (!exp.bankAccountId) return;
      const acc = accounts.find(a => a.id === exp.bankAccountId);
      if (!acc) return;
      const typeKey = acc.accountType || 'savings';
      const existing = map.get(typeKey);
      if (existing) {
        existing.total += exp.amount;
        existing.count += 1;
      } else {
        map.set(typeKey, {
          type: typeKey,
          label: labels[typeKey] || typeKey,
          total: exp.amount,
          count: 1
        });
      }
    });

    return Array.from(map.values()).filter(item => item.total > 0).sort((a, b) => b.total - a.total);
  })();

  return (
    <div className="space-y-3.5">
      {/* Compact Header (Report Style) */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 p-3.5 sm:p-4 shadow-xs space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="p-1.5 rounded-xl bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20 shrink-0">
              <ShoppingBag className="w-4 h-4" />
            </span>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white tracking-tight truncate">
                  Daily Expense Report
                </h1>
                <span className="text-[10px] px-2 py-0.2 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold border border-slate-200 dark:border-slate-700 shrink-0">
                  {selectedMonth}
                </span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                {monthExpenses.length} entries • Tracked against monthly budget
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-3">
            <div className="text-left sm:text-right">
              <span className="text-[10px] text-slate-400 block font-semibold uppercase">Spent This Month</span>
              <div className="text-lg sm:text-xl font-black text-rose-600 dark:text-rose-400 tracking-tight">
                {formatCurrency(totalSpentThisMonth)}
              </div>
            </div>
            <button
              onClick={openAddModal}
              className="py-2 px-3.5 bg-indigo-600 hover:bg-indigo-500 active:scale-95 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 transition shadow-xs shrink-0 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Expense</span>
            </button>
          </div>
        </div>

        {/* Budget Burn Progress Bar */}
        <div className="pt-2.5 border-t border-slate-100 dark:border-slate-800/80 space-y-1">
          <div className="flex items-center justify-between text-[11px]">
            <span className="text-slate-600 dark:text-slate-400 flex items-center gap-1 font-medium">
              <TrendingDown className="w-3.5 h-3.5 text-rose-500" />
              Budget Utilization: <strong className="text-slate-900 dark:text-white font-bold">{budgetUtilization}%</strong>
            </span>
            <span className="text-slate-500 dark:text-slate-400">
              {formatCurrency(totalSpentThisMonth)} / {formatCurrency(survivalAnalysis.monthlyBurnRate)}
            </span>
          </div>
          <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
            <div 
              className={`h-full rounded-full transition-all duration-500 ${
                budgetUtilization > 90 ? 'bg-rose-500' : budgetUtilization > 70 ? 'bg-amber-500' : 'bg-indigo-500'
              }`}
              style={{ width: `${budgetUtilization}%` }}
            />
          </div>
        </div>
      </div>

      {/* Dynamic Account-Type-wise Spending Strip (Only shows types with expense > 0) */}
      {accountTypeSummary.length > 0 && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl p-3 shadow-xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <Wallet className="w-3.5 h-3.5 text-emerald-500" />
              Spent by Account Type ({selectedMonth})
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {accountTypeSummary.map(item => {
              const isSelected = selectedFilterAccountType === item.type;
              return (
                <button
                  type="button"
                  key={item.type}
                  onClick={() => {
                    setSelectedFilterAccountType(isSelected ? 'all' : item.type);
                    setActiveSubTab('report');
                  }}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs transition cursor-pointer ${
                    isSelected
                      ? 'ring-2 ring-indigo-500 border-indigo-500 bg-indigo-50 dark:bg-indigo-950/50'
                      : item.type === 'cash'
                      ? 'bg-amber-50/80 dark:bg-amber-950/30 border-amber-200/80 dark:border-amber-800/40 hover:border-amber-400'
                      : item.type === 'salary'
                      ? 'bg-indigo-50/80 dark:bg-indigo-950/30 border-indigo-200/80 dark:border-indigo-800/40 hover:border-indigo-400'
                      : 'bg-emerald-50/80 dark:bg-emerald-950/30 border-emerald-200/80 dark:border-emerald-800/40 hover:border-emerald-400'
                  }`}
                  title={`Click to view all ${item.label} transactions`}
                >
                  <span className="font-semibold text-slate-700 dark:text-slate-200">
                    {item.label}
                  </span>
                  <span className="font-black text-rose-600 dark:text-rose-400">
                    {formatCurrency(item.total)}
                  </span>
                  <span className="text-[10px] text-slate-400 font-medium">
                    ({item.count})
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* 2 Sub-Tabs: Daily Expense Report & Category-wise Summary */}
      <div className="grid grid-cols-2 gap-2 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl p-1.5 shadow-xs">
        <button
          type="button"
          onClick={() => setActiveSubTab('report')}
          className={`py-2 px-3 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer ${
            activeSubTab === 'report'
              ? 'bg-indigo-600 text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
          }`}
        >
          <span>Daily Expense Report</span>
          <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${
            activeSubTab === 'report' ? 'bg-white/20 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
          }`}>
            {monthExpenses.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSubTab('summary')}
          className={`py-2 px-3 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer ${
            activeSubTab === 'summary'
              ? 'bg-indigo-600 text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
          }`}
        >
          <span>Category-wise Summary</span>
          <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${
            activeSubTab === 'summary' ? 'bg-white/20 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
          }`}>
            {categorySummary.filter(c => c.total > 0).length}
          </span>
        </button>
      </div>

      {activeSubTab === 'report' ? (
        <>
          {/* Clean Filter Toolbar: Search + 'All' Button + Category Dropdown */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl p-3 shadow-xs space-y-2.5">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
              {/* Search Box */}
              <div className="relative flex-1">
                <Search className="absolute left-3 top-2.5 w-3.5 h-3.5 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by title, category, or note..."
                  className="w-full pl-8 pr-8 py-2 bg-slate-50 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/70 rounded-xl text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:bg-white dark:focus:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition"
                />
                {searchQuery && (
                  <button 
                    onClick={() => setSearchQuery('')}
                    className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* 'All' Option + Category Dropdown + Account Type Dropdown */}
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedFilterCategory('all');
                    setSelectedFilterAccountType('all');
                  }}
                  className={`px-3 py-2 rounded-xl text-xs font-bold transition cursor-pointer shrink-0 ${
                    selectedFilterCategory === 'all' && selectedFilterAccountType === 'all'
                      ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 shadow-xs'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  All ({monthExpenses.length})
                </button>

                <div className="relative flex-1 sm:w-44 min-w-[140px]">
                  <Filter className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-indigo-500 pointer-events-none" />
                  <select
                    value={selectedFilterCategory}
                    onChange={(e) => setSelectedFilterCategory(e.target.value)}
                    className="w-full pl-8 pr-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold text-slate-800 dark:text-slate-200 focus:outline-none focus:border-indigo-500 cursor-pointer"
                  >
                    <option value="all">All Categories</option>
                    {currentBudget.categories.map(c => {
                      const count = monthExpenses.filter(e => e.categoryId === c.id).length;
                      return (
                        <option key={c.id} value={c.id}>
                          {c.name} ({count})
                        </option>
                      );
                    })}
                  </select>
                </div>

                <div className="relative flex-1 sm:w-44 min-w-[140px]">
                  <Wallet className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-emerald-500 pointer-events-none" />
                  <select
                    value={selectedFilterAccountType}
                    onChange={(e) => setSelectedFilterAccountType(e.target.value)}
                    className="w-full pl-8 pr-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold text-slate-800 dark:text-slate-200 focus:outline-none focus:border-emerald-500 cursor-pointer"
                  >
                    <option value="all">All Account Types</option>
                    {accountTypeSummary.map(item => (
                      <option key={item.type} value={item.type}>
                        {item.label} ({item.count})
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 pt-1 border-t border-slate-100 dark:border-slate-800/70">
              <span>
                Showing <strong className="text-slate-900 dark:text-white">{filteredExpenses.length}</strong> of {monthExpenses.length} expenses
              </span>
              <span>
                Filtered Total: <strong className="text-rose-600 dark:text-rose-400 font-bold">{formatCurrency(filteredTotal)}</strong>
              </span>
            </div>
          </div>

          {/* Transaction Report List (Compact) */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl overflow-hidden shadow-xs">
            {filteredExpenses.length === 0 ? (
              <div className="p-8 text-center space-y-2.5">
                <div className="w-10 h-10 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-400 flex items-center justify-center mx-auto border border-slate-200/60 dark:border-slate-700/60">
                  <ShoppingBag className="w-5 h-5" />
                </div>
                <h3 className="text-sm font-bold text-slate-800 dark:text-white">No Expenses Found</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
                  {searchQuery || selectedFilterCategory !== 'all' 
                    ? 'No transactions match your current search or category filter.' 
                    : 'You have not recorded any daily expenses for this month yet.'}
                </p>
                <button
                  onClick={openAddModal}
                  className="mt-1 py-1.5 px-3.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl inline-flex items-center gap-1.5 transition shadow-xs cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Expense</span>
                </button>
              </div>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {filteredExpenses.map(exp => {
                  const account = accounts.find(a => a.id === exp.bankAccountId);
                  const catClass = getCategoryBg(exp.categoryName);

                  return (
                    <div 
                      key={exp.id} 
                      className="p-3 sm:p-3.5 hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition flex items-center justify-between gap-2.5 group"
                    >
                      {/* Left: Category Icon & Details */}
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 border ${catClass}`}>
                          {getCategoryIcon(exp.categoryName)}
                        </div>
                        <div className="min-w-0">
                          <h4 className="font-bold text-slate-900 dark:text-white text-xs sm:text-sm truncate">
                            {exp.title}
                          </h4>

                          <div className="flex flex-wrap items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                            <span className="font-semibold text-slate-700 dark:text-slate-300">
                              {exp.categoryName}
                            </span>
                            <span>•</span>
                            <span className="flex items-center gap-0.5 text-slate-400 text-[10px]">
                              <Calendar className="w-2.5 h-2.5" />
                              {exp.date}
                            </span>
                            {account && (
                              <>
                                <span>•</span>
                                <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-full border border-slate-200 dark:border-slate-700">
                                  <Wallet className="w-2.5 h-2.5 text-emerald-500" />
                                  {account.bankName}
                                </span>
                              </>
                            )}
                          </div>

                          {exp.notes && (
                            <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-1 truncate max-w-md">
                              "{exp.notes}"
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Right: Amount & Actions */}
                      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
                        <div className="text-right">
                          <div className="text-sm sm:text-base font-extrabold text-rose-600 dark:text-rose-400 tracking-tight flex items-center justify-end">
                            <ArrowDownRight className="w-3.5 h-3.5 mr-0.5" />
                            {formatCurrency(exp.amount)}
                          </div>
                        </div>

                        <div className="flex items-center gap-0.5">
                          <button
                            onClick={() => startEditExpense(exp)}
                            className="p-1.5 text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 rounded-lg hover:bg-indigo-50 dark:hover:bg-slate-800 transition cursor-pointer"
                            title="Edit Expense"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>

                          <button
                            onClick={() => {
                              requestDeleteConfirm({
                                title: 'Delete Expense',
                                message: `Are you sure you want to delete "${exp.title}" (${formatCurrency(exp.amount)})?`,
                                onConfirm: () => deleteDailyExpense(exp.id, true)
                              });
                            }}
                            className="p-1.5 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 rounded-lg hover:bg-rose-50 dark:hover:bg-slate-800 transition cursor-pointer"
                            title="Delete Expense"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </>
      ) : (
        /* Tab 2: Category-wise Summary */
        <div className="space-y-3">
          {/* Grand Total Strip */}
          <div className="bg-gradient-to-r from-rose-50/80 via-white to-slate-50 dark:from-rose-950/20 dark:via-slate-900 dark:to-slate-900 border border-rose-200/80 dark:border-rose-900/40 rounded-2xl p-3.5 sm:p-4 flex items-center justify-between shadow-xs">
            <div>
              <span className="text-[10px] font-bold text-rose-600 dark:text-rose-400 uppercase tracking-wide block">
                Total Spent ({selectedMonth})
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Across {monthExpenses.length} {monthExpenses.length === 1 ? 'expense' : 'expenses'}
              </span>
            </div>
            <div className="text-xl sm:text-2xl font-black text-rose-600 dark:text-rose-400 tracking-tight">
              {formatCurrency(totalSpentThisMonth)}
            </div>
          </div>

          {/* Compact Category Summary Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-3">
            {categorySummary.map(cat => {
              const sharePercent = totalSpentThisMonth > 0
                ? Math.round((cat.total / totalSpentThisMonth) * 100)
                : 0;
              const catClass = getCategoryBg(cat.name);

              return (
                <button
                  type="button"
                  key={cat.id}
                  onClick={() => {
                    setSelectedFilterCategory(cat.id);
                    setActiveSubTab('report');
                  }}
                  className="text-left bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 hover:border-indigo-400 dark:hover:border-indigo-600 rounded-2xl p-3.5 shadow-xs hover:shadow-sm transition flex flex-col justify-between gap-2.5 cursor-pointer group"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border ${catClass}`}>
                        {getCategoryIcon(cat.name)}
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-bold text-slate-900 dark:text-white text-sm truncate group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition">
                          {cat.name}
                        </h3>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                          {cat.count} {cat.count === 1 ? 'entry' : 'entries'}
                        </p>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <div className={`text-base font-black tracking-tight ${
                        cat.total > 0 ? 'text-rose-600 dark:text-rose-400' : 'text-slate-400 dark:text-slate-500'
                      }`}>
                        {formatCurrency(cat.total)}
                      </div>
                      <span className="text-[10px] text-slate-400 font-semibold">
                        {sharePercent}% of spent
                      </span>
                    </div>
                  </div>

                  <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-indigo-500 rounded-full transition-all duration-300"
                      style={{ width: `${sharePercent}%` }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Add / Edit Expense Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 dark:bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="relative w-full max-w-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-2xl space-y-4">
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-5 right-5 text-slate-400 hover:text-slate-800 dark:hover:text-white p-1 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center border border-indigo-200/80 dark:border-indigo-800/40">
                {editingExpense ? <Edit3 className="w-5 h-5" /> : <ShoppingBag className="w-5 h-5" />}
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  {editingExpense ? 'Modify Daily Expense' : 'Add Daily Expense'}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {editingExpense ? 'Update amount, category, or bank account' : 'Record day-to-day spending for tracking and runway calculation'}
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 pt-1">
              {/* Title */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Item or Purpose <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Vegetables, Grocery Store, LPG Gas Refill"
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-white focus:bg-white dark:focus:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition"
                />
              </div>

              {/* Amount & Date */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Amount Spent (₹) <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-2.5 text-slate-400 font-bold text-sm">₹</span>
                    <input
                      type="text"
                      required
                      value={amount}
                      onChange={(e) => setAmount(e.target.value === '' ? '' : Number(e.target.value.replace(/[^0-9.]/g, '')))}
                      placeholder="450"
                      className="w-full pl-8 pr-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-bold text-slate-900 dark:text-white focus:bg-white dark:focus:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Date of Expense
                  </label>
                  <input
                    type="date"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-white focus:bg-white dark:focus:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition cursor-pointer"
                  />
                </div>
              </div>

              {/* Category Picker */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Budget Category
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-36 overflow-y-auto p-1 border border-slate-200/80 dark:border-slate-700/80 rounded-xl bg-slate-50/50 dark:bg-slate-800/40">
                  {currentBudget.categories.map(cat => {
                    const isSelected = categoryId === cat.id;
                    return (
                      <button
                        type="button"
                        key={cat.id}
                        onClick={() => setCategoryId(cat.id)}
                        className={`p-2 rounded-xl text-left flex items-center gap-2 transition text-xs font-medium border ${
                          isSelected
                            ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                            : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-indigo-300'
                        }`}
                      >
                        <span className="shrink-0">{getCategoryIcon(cat.name)}</span>
                        <span className="truncate">{cat.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Bank Account Deduction */}
              {accounts.length > 0 && (
                <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                      <Wallet className="w-3.5 h-3.5 text-emerald-500" />
                      <span>Deduct From Bank Balance</span>
                    </label>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input 
                        type="checkbox" 
                        checked={deductFromAccount} 
                        onChange={(e) => setDeductFromAccount(e.target.checked)}
                        className="sr-only peer"
                      />
                      <div className="w-9 h-5 bg-slate-300 peer-focus:outline-none rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-emerald-600"></div>
                    </label>
                  </div>

                  {deductFromAccount && (
                    <select
                      value={bankAccountId}
                      onChange={(e) => setBankAccountId(e.target.value)}
                      className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white outline-none cursor-pointer"
                    >
                      {accounts.map(acc => (
                        <option key={acc.id} value={acc.id}>
                          {acc.bankName} (Balance: {formatCurrency(acc.balance)})
                        </option>
                      ))}
                    </select>
                  )}
                </div>
              )}

              {/* Notes */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Notes / Bill Details (Optional)
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. Paid via UPI, received 10% discount"
                  className="w-full px-3.5 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:bg-white dark:focus:bg-slate-800 focus:outline-none focus:border-indigo-500"
                />
              </div>

              {/* Actions */}
              <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-semibold rounded-xl transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 active:scale-95 text-white text-xs font-bold rounded-xl transition shadow-md shadow-indigo-600/20"
                >
                  {editingExpense ? 'Save Changes' : 'Record Expense'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
