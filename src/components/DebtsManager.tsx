import React, { useState } from 'react';
import { 
  CreditCard, 
  Plus, 
  Trash2, 
  Edit3, 
  ArrowUpRight, 
  CheckCircle2, 
  X, 
  Landmark, 
  Users,
  Wallet
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DebtLoan } from '../types';

export const DebtsManager: React.FC = () => {
  const { 
    debts, 
    accounts,
    selectedMonth,
    getBudgetForMonth,
    addDebt, 
    recordDebtPayment, 
    updateDebt, 
    deleteDebt, 
    survivalAnalysis, 
    requestDeleteConfirm 
  } = useApp();

  const currentBudget = getBudgetForMonth(selectedMonth);

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<DebtLoan | null>(null);

  // Add/Edit Form State
  const [lenderName, setLenderName] = useState('');
  const [type, setType] = useState<DebtLoan['type']>('personal_loan');
  const [totalAmount, setTotalAmount] = useState<number | ''>('');
  const [amountRepaid, setAmountRepaid] = useState<number | ''>(0);
  const [monthlyEMI, setMonthlyEMI] = useState<number | ''>('');
  const [dueDay, setDueDay] = useState<number | ''>(5);
  const [notes, setNotes] = useState('');

  // Record EMI Modal State
  const [paymentItem, setPaymentItem] = useState<DebtLoan | null>(null);
  const [paymentAmount, setPaymentAmount] = useState<number | ''>('');
  const [paymentAccountId, setPaymentAccountId] = useState<string>('');
  const [paymentDate, setPaymentDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [addToExpenses, setAddToExpenses] = useState<boolean>(true);
  const [expenseCategoryId, setExpenseCategoryId] = useState<string>('');

  const formatCurrency = (amt: number) => '₹' + amt.toLocaleString('en-IN');

  const openAddModal = () => {
    setEditingItem(null);
    setLenderName('');
    setType('personal_loan');
    setTotalAmount('');
    setAmountRepaid(0);
    setMonthlyEMI('');
    setDueDay(5);
    setNotes('');
    setIsAddModalOpen(true);
  };

  const openEditModal = (item: DebtLoan) => {
    setEditingItem(item);
    setLenderName(item.lenderName);
    setType(item.type);
    setTotalAmount(item.totalAmount);
    setAmountRepaid(item.amountRepaid);
    setMonthlyEMI(item.monthlyEMI || '');
    setDueDay(item.dueDay || 5);
    setNotes(item.notes || '');
    setIsAddModalOpen(true);
  };

  const openPaymentModal = (item: DebtLoan) => {
    setPaymentItem(item);
    setPaymentAmount(item.monthlyEMI || item.remainingAmount);
    setPaymentAccountId(accounts[0]?.id || '');
    setPaymentDate(new Date().toISOString().split('T')[0]);
    setAddToExpenses(true);
    const defaultEmiCat =
      currentBudget.categories.find(c => c.name.toLowerCase().includes('emi')) ||
      currentBudget.categories[0];
    setExpenseCategoryId(defaultEmiCat?.id || '');
  };

  const parseNum = (v: any) => {
    const clean = String(v).replace(/[^0-9.-]+/g, '');
    const n = parseFloat(clean);
    return isNaN(n) ? 0 : n;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!lenderName.trim() || totalAmount === '') return;

    const parsedTotal = parseNum(totalAmount);
    const parsedRepaid = parseNum(amountRepaid);
    const parsedEMI = monthlyEMI !== '' ? parseNum(monthlyEMI) : undefined;
    const parsedDueDay = dueDay !== '' ? parseNum(dueDay) : undefined;

    if (editingItem) {
      updateDebt(editingItem.id, {
        lenderName: lenderName.trim(),
        type,
        totalAmount: parsedTotal,
        amountRepaid: parsedRepaid,
        monthlyEMI: parsedEMI,
        dueDay: parsedDueDay,
        notes: notes || undefined
      });
    } else {
      addDebt({
        lenderName: lenderName.trim(),
        type,
        totalAmount: parsedTotal,
        amountRepaid: parsedRepaid,
        monthlyEMI: parsedEMI,
        dueDay: parsedDueDay,
        notes: notes || undefined
      });
    }

    setIsAddModalOpen(false);
  };

  const handleRecordPayment = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedAmt = parseNum(paymentAmount);
    if (!paymentItem || parsedAmt <= 0) return;

    recordDebtPayment(paymentItem.id, parsedAmt, {
      accountId: paymentAccountId || undefined,
      date: paymentDate,
      addToExpenses,
      categoryId: expenseCategoryId || undefined
    });
    setPaymentItem(null);
    setPaymentAmount('');
  };

  const totalBorrowed = debts.reduce((sum, d) => sum + d.totalAmount, 0);
  const totalRepaid = debts.reduce((sum, d) => sum + d.amountRepaid, 0);
  const totalMonthlyEMIs = debts
    .filter(d => d.status !== 'closed')
    .reduce((sum, d) => sum + (Number(d.monthlyEMI) || 0), 0);

  const getTypeLabel = (t: DebtLoan['type']) => {
    switch (t) {
      case 'personal_loan': return 'Personal Loan';
      case 'home_loan': return 'Home Loan';
      case 'car_bike_loan': return 'Car/Bike Loan';
      case 'credit_card': return 'Credit Card';
      case 'borrowed_friend_family': return 'Friend/Family';
      default: return 'Other Debt';
    }
  };

  return (
    <div className="space-y-3.5">
      {/* Compact Header (Matching AccountsManager & MoneyLentManager) */}
      <div className="flex items-center justify-between gap-3 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl p-3.5 sm:p-4 shadow-xs">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="p-1.5 rounded-xl bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20 shrink-0">
            <CreditCard className="w-4 h-4" />
          </span>
          <div className="min-w-0">
            <h1 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white tracking-tight truncate">
              Debts & EMI
            </h1>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
              {debts.length} {debts.length === 1 ? 'loan' : 'loans'} • Monthly EMI: {formatCurrency(totalMonthlyEMIs)}
            </p>
          </div>
        </div>

        <button
          onClick={openAddModal}
          className="py-2 px-3.5 bg-indigo-600 hover:bg-indigo-500 active:scale-95 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 transition shadow-xs shrink-0 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Loan</span>
        </button>
      </div>

      {/* Simple 3-Column Summary Strip: Total Borrowed, Repaid, Total Left */}
      <div className="grid grid-cols-3 gap-2 sm:gap-3">
        <div className="bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl p-3 sm:p-3.5 shadow-xs">
          <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide block">
            Total Borrowed
          </span>
          <div className="text-sm sm:text-lg font-black text-slate-900 dark:text-white tracking-tight mt-0.5 truncate">
            {formatCurrency(totalBorrowed)}
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl p-3 sm:p-3.5 shadow-xs">
          <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide block">
            Repaid
          </span>
          <div className="text-sm sm:text-lg font-black text-emerald-600 dark:text-emerald-400 tracking-tight mt-0.5 truncate">
            {formatCurrency(totalRepaid)}
          </div>
        </div>

        <div className="bg-gradient-to-br from-purple-50/80 via-white to-slate-50 dark:from-purple-950/20 dark:via-slate-900 dark:to-slate-900 border border-purple-200/80 dark:border-purple-900/40 rounded-2xl p-3 sm:p-3.5 shadow-xs">
          <span className="text-[10px] font-bold text-purple-600 dark:text-purple-400 uppercase tracking-wide block">
            Total Left
          </span>
          <div className="text-sm sm:text-lg font-black text-purple-600 dark:text-purple-400 tracking-tight mt-0.5 truncate">
            {formatCurrency(survivalAnalysis.totalPayables)}
          </div>
        </div>
      </div>

      {/* Compact Cards Grid (Matching AccountsManager Theme) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-3">
        {debts.map(item => {
          const isClosed = item.remainingAmount === 0;
          const repaidPercent = item.totalAmount > 0 
            ? Math.min(100, Math.round((item.amountRepaid / item.totalAmount) * 100))
            : 0;
          const cardGradient = isClosed
            ? 'from-emerald-50/80 via-white to-slate-50 dark:from-emerald-950/20 dark:via-slate-900 dark:to-slate-900 border-emerald-200/80 dark:border-emerald-900/40'
            : 'from-purple-50/80 via-white to-slate-50 dark:from-purple-950/20 dark:via-slate-900 dark:to-slate-900 border-purple-200/80 dark:border-purple-900/40';

          return (
            <div 
              key={item.id} 
              className={`rounded-2xl p-3.5 shadow-xs hover:shadow-sm transition-all duration-150 bg-gradient-to-br border ${cardGradient} flex flex-col justify-between gap-2.5 group`}
            >
              {/* Top Row: Icon, Name, Type/Closed badge, Edit/Delete */}
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-8 h-8 rounded-xl bg-white dark:bg-slate-800 flex items-center justify-center shadow-xs border border-slate-200/60 dark:border-slate-700/60 shrink-0">
                    {item.type === 'borrowed_friend_family' ? (
                      <Users className={`w-4 h-4 ${isClosed ? 'text-emerald-500' : 'text-purple-500'}`} />
                    ) : (
                      <Landmark className={`w-4 h-4 ${isClosed ? 'text-emerald-500' : 'text-purple-500'}`} />
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <h3 className="font-bold text-slate-900 dark:text-white text-sm leading-tight truncate">
                        {item.lenderName}
                      </h3>
                      <span className={`text-[9px] font-bold px-1.5 py-0.2 rounded-full shrink-0 ${
                        isClosed
                          ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                          : 'bg-purple-100 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300'
                      }`}>
                        {isClosed ? 'Closed' : getTypeLabel(item.type)}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                      {item.monthlyEMI ? (
                        <span className="font-semibold text-amber-600 dark:text-amber-400">
                          EMI: {formatCurrency(item.monthlyEMI)}/mo
                        </span>
                      ) : (
                        <span>Flexible repayment</span>
                      )}
                      {item.dueDay && (
                        <span>• Due {item.dueDay}th</span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-0.5 shrink-0">
                  <button
                    onClick={() => openEditModal(item)}
                    className="p-1.5 text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 rounded-lg hover:bg-white/80 dark:hover:bg-slate-800 transition cursor-pointer"
                    title="Edit Record"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => {
                      requestDeleteConfirm({
                        title: 'Remove Debt / Loan',
                        message: `Are you sure you want to remove record for "${item.lenderName}"?`,
                        onConfirm: () => deleteDebt(item.id)
                      });
                    }}
                    className="p-1.5 text-slate-400 hover:text-rose-500 rounded-lg hover:bg-white/80 dark:hover:bg-slate-800 transition cursor-pointer"
                    title="Delete"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Middle Row: Remaining Left & Record EMI Button */}
              <div className="pt-2 border-t border-slate-200/60 dark:border-slate-800/80 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className={`text-lg sm:text-xl font-black tracking-tight ${
                    isClosed ? 'text-emerald-600 dark:text-emerald-400' : 'text-purple-600 dark:text-purple-400'
                  }`}>
                    {formatCurrency(item.remainingAmount)}
                    <span className="text-[10px] font-semibold text-slate-400 ml-1">left</span>
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                    Total: {formatCurrency(item.totalAmount)} • Paid: {formatCurrency(item.amountRepaid)}
                  </div>
                </div>

                {!isClosed && (
                  <button
                    onClick={() => openPaymentModal(item)}
                    className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 active:scale-95 text-white text-xs font-bold rounded-xl flex items-center gap-1 transition shadow-xs shrink-0 cursor-pointer"
                    title="Pay EMI & deduct from Bank/Cash"
                  >
                    <ArrowUpRight className="w-3.5 h-3.5" />
                    <span>Pay EMI</span>
                  </button>
                )}
              </div>

              {/* Repaid Progress Bar */}
              <div className="flex items-center gap-2 text-[11px]">
                <div className="flex-1 h-1.5 bg-slate-200/80 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div 
                    className={`h-full rounded-full transition-all duration-300 ${isClosed ? 'bg-emerald-500' : 'bg-purple-500'}`}
                    style={{ width: `${repaidPercent}%` }}
                  />
                </div>
                <span className="text-slate-500 dark:text-slate-400 font-semibold shrink-0">
                  {repaidPercent}% Repaid
                </span>
              </div>

              {/* EMI Payment History */}
              {item.payments && item.payments.length > 0 && (
                <div className="pt-2 border-t border-slate-200/60 dark:border-slate-800/60 space-y-1">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide block">
                    Paid History ({item.payments.length})
                  </span>
                  <div className="space-y-1 max-h-24 overflow-y-auto pr-0.5">
                    {item.payments.map((pay, idx) => (
                      <div 
                        key={pay.id} 
                        className="flex items-center justify-between text-[11px] bg-white/80 dark:bg-slate-800/70 px-2 py-1 rounded-lg border border-slate-200/60 dark:border-slate-700/60"
                      >
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span className="font-bold text-purple-600 dark:text-purple-400 shrink-0">
                            #{idx + 1}
                          </span>
                          <CheckCircle2 className="w-3 h-3 text-emerald-500 shrink-0" />
                          <span className="font-bold text-slate-800 dark:text-slate-200 shrink-0">
                            {formatCurrency(pay.amount)}
                          </span>
                          {pay.accountName && (
                            <span className="text-slate-500 dark:text-slate-400 truncate">
                              ← {pay.accountName}
                            </span>
                          )}
                        </div>
                        <span className="text-[10px] text-slate-400 shrink-0 ml-1">
                          {pay.date}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          );
        })}

        {/* Compact Add Debt Card (Matching AccountsManager & MoneyLentManager) */}
        <button
          type="button"
          onClick={openAddModal}
          className="border-2 border-dashed border-slate-200 dark:border-slate-800 hover:border-indigo-400 dark:hover:border-indigo-500/50 rounded-2xl p-4 flex items-center justify-center gap-2.5 text-center cursor-pointer transition group bg-white/40 dark:bg-slate-900/30 hover:bg-white dark:hover:bg-slate-900/60 min-h-[120px]"
        >
          <div className="w-9 h-9 rounded-xl bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center group-hover:scale-105 transition shrink-0">
            <Plus className="w-5 h-5" />
          </div>
          <div className="text-left">
            <p className="font-bold text-slate-800 dark:text-slate-200 text-xs sm:text-sm">Add Debt or Loan</p>
            <p className="text-[11px] text-slate-400">Bank EMI, Credit Card, Borrowing</p>
          </div>
        </button>
      </div>

      {/* Add / Edit Debt Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 dark:bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="relative w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 sm:p-6 shadow-2xl">
            <button
              onClick={() => setIsAddModalOpen(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-800 dark:hover:text-white p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <X className="w-5 h-5" />
            </button>

            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4">
              {editingItem ? 'Edit Debt / Loan' : 'Add Debt or Loan'}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Lender or Bank Name</label>
                <input
                  type="text"
                  required
                  value={lenderName}
                  onChange={(e) => setLenderName(e.target.value)}
                  placeholder="e.g. HDFC Bike Loan, Uncle, Credit Card"
                  className="w-full px-3.5 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-white focus:bg-white dark:focus:bg-slate-800 focus:border-indigo-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Debt Type</label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value as any)}
                  className="w-full px-3.5 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-white focus:bg-white dark:focus:bg-slate-800 focus:border-indigo-500 outline-none"
                >
                  <option value="personal_loan">Personal Loan</option>
                  <option value="car_bike_loan">Vehicle / Two-Wheeler Loan</option>
                  <option value="home_loan">Home Loan</option>
                  <option value="credit_card">Credit Card Outstanding</option>
                  <option value="borrowed_friend_family">Borrowed from Friends / Family</option>
                  <option value="other">Other Debt</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Total Principal (₹)</label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={totalAmount}
                    onChange={(e) => setTotalAmount(e.target.value === '' ? '' : Number(e.target.value))}
                    placeholder="50000"
                    className="w-full px-3.5 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-bold text-slate-900 dark:text-white focus:bg-white dark:focus:bg-slate-800 focus:border-indigo-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Already Repaid (₹)</label>
                  <input
                    type="number"
                    min={0}
                    value={amountRepaid}
                    onChange={(e) => setAmountRepaid(e.target.value === '' ? '' : Number(e.target.value))}
                    placeholder="0"
                    className="w-full px-3.5 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-white focus:bg-white dark:focus:bg-slate-800 focus:border-indigo-500 outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Monthly EMI (₹)</label>
                  <input
                    type="number"
                    min={0}
                    value={monthlyEMI}
                    onChange={(e) => setMonthlyEMI(e.target.value === '' ? '' : Number(e.target.value))}
                    placeholder="3500"
                    className="w-full px-3.5 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-white focus:bg-white dark:focus:bg-slate-800 focus:border-indigo-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Due Day (1-31)</label>
                  <input
                    type="number"
                    min={1}
                    max={31}
                    value={dueDay}
                    onChange={(e) => setDueDay(e.target.value === '' ? '' : Number(e.target.value))}
                    placeholder="5"
                    className="w-full px-3.5 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-white focus:bg-white dark:focus:bg-slate-800 focus:border-indigo-500 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Notes (Optional)</label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. 12 months EMI tenure remaining..."
                  className="w-full px-3.5 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-white focus:bg-white dark:focus:bg-slate-800 focus:border-indigo-500 outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 text-xs font-semibold rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl transition shadow-sm cursor-pointer"
                >
                  {editingItem ? 'Save Changes' : 'Save Loan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Record EMI Payment Modal (Deducts from Bank/Cash + Optionally logs to Daily Expenses) */}
      {paymentItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 dark:bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="relative w-full max-w-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 sm:p-6 shadow-2xl">
            <button
              onClick={() => setPaymentItem(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-800 dark:hover:text-white p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <X className="w-5 h-5" />
            </button>

            <h2 className="text-base font-bold text-slate-900 dark:text-white mb-1">Pay EMI / Repayment</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
              <strong>{paymentItem.lenderName}</strong> • Left: <strong className="text-purple-600 dark:text-purple-400">{formatCurrency(paymentItem.remainingAmount)}</strong>
            </p>

            <form onSubmit={handleRecordPayment} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Payment Amount (₹)</label>
                <input
                  type="number"
                  required
                  min={1}
                  max={paymentItem.remainingAmount}
                  value={paymentAmount}
                  onChange={(e) => setPaymentAmount(e.target.value === '' ? '' : Number(e.target.value))}
                  placeholder={`₹ ${paymentItem.monthlyEMI || paymentItem.remainingAmount}`}
                  className="w-full px-3.5 py-2 bg-slate-50 dark:bg-slate-800 border border-indigo-500 rounded-xl text-base font-bold text-slate-900 dark:text-white focus:outline-none"
                />
                <div className="flex gap-2 mt-1.5">
                  {paymentItem.monthlyEMI && (
                    <button
                      type="button"
                      onClick={() => setPaymentAmount(paymentItem.monthlyEMI!)}
                      className="flex-1 py-1 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-[11px] rounded-lg border border-slate-200 dark:border-slate-700 font-medium cursor-pointer"
                    >
                      EMI ({formatCurrency(paymentItem.monthlyEMI)})
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setPaymentAmount(paymentItem.remainingAmount)}
                    className="flex-1 py-1 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-[11px] rounded-lg border border-slate-200 dark:border-slate-700 font-medium cursor-pointer"
                  >
                    Full ({formatCurrency(paymentItem.remainingAmount)})
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1 flex items-center gap-1">
                  <Wallet className="w-3.5 h-3.5 text-rose-500" />
                  <span>Pay From (Deduct from Bank / Cash)</span>
                </label>
                <select
                  value={paymentAccountId}
                  onChange={(e) => setPaymentAccountId(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm text-slate-900 dark:text-white font-semibold focus:outline-none focus:border-indigo-500 cursor-pointer"
                >
                  {accounts.map(acc => (
                    <option key={acc.id} value={acc.id}>
                      [{acc.accountType === 'cash' ? 'Cash' : 'Bank'}] {acc.bankName} ({formatCurrency(acc.balance)})
                    </option>
                  ))}
                  <option value="">Don't deduct from any account</option>
                </select>
                <p className="text-[10px] text-slate-400 mt-1">
                  Selected account balance will automatically decrease.
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Payment Date</label>
                <input
                  type="date"
                  required
                  value={paymentDate}
                  onChange={(e) => setPaymentDate(e.target.value)}
                  className="w-full px-3.5 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              {/* Also add to Daily Expenses toggle */}
              <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                    Also add to Daily Expenses
                  </span>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={addToExpenses}
                      onChange={(e) => setAddToExpenses(e.target.checked)}
                      className="sr-only peer"
                    />
                    <div className="w-9 h-5 bg-slate-300 rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-indigo-600"></div>
                  </label>
                </div>

                {addToExpenses && (
                  <select
                    value={expenseCategoryId}
                    onChange={(e) => setExpenseCategoryId(e.target.value)}
                    className="w-full px-2.5 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white outline-none cursor-pointer"
                  >
                    {currentBudget.categories.map(cat => (
                      <option key={cat.id} value={cat.id}>
                        Category: {cat.name}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setPaymentItem(null)}
                  className="px-4 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 text-xs font-semibold rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl transition shadow-sm cursor-pointer"
                >
                  Confirm Payment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
