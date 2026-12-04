import React, { useState } from 'react';
import { 
  HandCoins, 
  Plus, 
  Trash2, 
  Edit3, 
  ArrowDownLeft, 
  User, 
  Phone, 
  X, 
  Wallet,
  CheckCircle2
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { MoneyLent } from '../types';

interface ReceiptDraft {
  id: string;
  amount: number | '';
  accountId: string;
  date: string;
}

export const MoneyLentManager: React.FC = () => {
  const { 
    moneyLent, 
    accounts,
    addMoneyLent, 
    recordLentRepayments, 
    updateMoneyLent, 
    deleteMoneyLent, 
    survivalAnalysis, 
    requestDeleteConfirm 
  } = useApp();

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<MoneyLent | null>(null);

  // Add/Edit Form State (Simple: just Name, Total Given, Date)
  const [borrowerName, setBorrowerName] = useState('');
  const [totalAmount, setTotalAmount] = useState<number | ''>('');
  const [amountReceived, setAmountReceived] = useState<number | ''>(0);
  const [lentDate, setLentDate] = useState(new Date().toISOString().split('T')[0]);
  const [phone, setPhone] = useState('');
  const [notes, setNotes] = useState('');

  // Multi-Receipt Modal State
  const [repaymentItem, setRepaymentItem] = useState<MoneyLent | null>(null);
  const [receiptDrafts, setReceiptDrafts] = useState<ReceiptDraft[]>([]);

  const formatCurrency = (amt: number) => '₹' + amt.toLocaleString('en-IN');

  const openAddModal = () => {
    setEditingItem(null);
    setBorrowerName('');
    setTotalAmount('');
    setAmountReceived(0);
    setLentDate(new Date().toISOString().split('T')[0]);
    setPhone('');
    setNotes('');
    setIsAddModalOpen(true);
  };

  const openEditModal = (item: MoneyLent) => {
    setEditingItem(item);
    setBorrowerName(item.borrowerName);
    setTotalAmount(item.totalAmount);
    setAmountReceived(item.amountReceived);
    setLentDate(item.lentDate);
    setPhone(item.phone || '');
    setNotes(item.notes || '');
    setIsAddModalOpen(true);
  };

  const openRepaymentModal = (item: MoneyLent) => {
    setRepaymentItem(item);
    setReceiptDrafts([
      {
        id: 'draft-' + Date.now(),
        amount: '',
        accountId: accounts[0]?.id || '',
        date: new Date().toISOString().split('T')[0]
      }
    ]);
  };

  const parseNum = (v: any) => {
    const clean = String(v).replace(/[^0-9.-]+/g, '');
    const n = parseFloat(clean);
    return isNaN(n) ? 0 : n;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!borrowerName.trim() || totalAmount === '') return;

    const parsedTotal = parseNum(totalAmount);
    const parsedReceived = parseNum(amountReceived);

    if (editingItem) {
      updateMoneyLent(editingItem.id, {
        borrowerName: borrowerName.trim(),
        totalAmount: parsedTotal,
        amountReceived: parsedReceived,
        lentDate,
        phone: phone || undefined,
        notes: notes || undefined
      });
    } else {
      addMoneyLent({
        borrowerName: borrowerName.trim(),
        totalAmount: parsedTotal,
        amountReceived: parsedReceived,
        lentDate,
        phone: phone || undefined,
        notes: notes || undefined
      });
    }

    setIsAddModalOpen(false);
  };

  const addDraftRow = () => {
    setReceiptDrafts(prev => [
      ...prev,
      {
        id: 'draft-' + Date.now() + '-' + prev.length,
        amount: '',
        accountId: accounts[0]?.id || '',
        date: new Date().toISOString().split('T')[0]
      }
    ]);
  };

  const updateDraftRow = (id: string, patch: Partial<ReceiptDraft>) => {
    setReceiptDrafts(prev => prev.map(d => (d.id === id ? { ...d, ...patch } : d)));
  };

  const removeDraftRow = (id: string) => {
    setReceiptDrafts(prev => (prev.length > 1 ? prev.filter(d => d.id !== id) : prev));
  };

  const totalDraftAmount = receiptDrafts.reduce((sum, d) => sum + parseNum(d.amount), 0);

  const handleRecordRepayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!repaymentItem) return;

    const validEntries = receiptDrafts
      .map(d => ({
        amount: parseNum(d.amount),
        accountId: d.accountId || undefined,
        date: d.date
      }))
      .filter(d => d.amount > 0);

    if (validEntries.length === 0) return;

    recordLentRepayments(repaymentItem.id, validEntries);
    setRepaymentItem(null);
    setReceiptDrafts([]);
  };

  const totalOriginalLent = moneyLent.reduce((acc, m) => acc + m.totalAmount, 0);
  const totalReceivedBack = moneyLent.reduce((acc, m) => acc + m.amountReceived, 0);

  return (
    <div className="space-y-3.5">
      {/* Compact Header (Matching AccountsManager) */}
      <div className="flex items-center justify-between gap-3 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl p-3.5 sm:p-4 shadow-xs">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="p-1.5 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 shrink-0">
            <HandCoins className="w-4 h-4" />
          </span>
          <div className="min-w-0">
            <h1 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white tracking-tight truncate">
              Money Lent
            </h1>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
              {moneyLent.length} {moneyLent.length === 1 ? 'record' : 'records'} • Receive in parts anytime
            </p>
          </div>
        </div>

        <button
          onClick={openAddModal}
          className="py-2 px-3.5 bg-indigo-600 hover:bg-indigo-500 active:scale-95 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 transition shadow-xs shrink-0 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Record</span>
        </button>
      </div>

      {/* Simple 3-Column Summary Strip: Total Lent, Recovered, Remaining Left */}
      <div className="grid grid-cols-3 gap-2 sm:gap-3">
        <div className="bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl p-3 sm:p-3.5 shadow-xs">
          <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide block">
            Total Lent
          </span>
          <div className="text-sm sm:text-lg font-black text-slate-900 dark:text-white tracking-tight mt-0.5 truncate">
            {formatCurrency(totalOriginalLent)}
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl p-3 sm:p-3.5 shadow-xs">
          <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide block">
            Recovered
          </span>
          <div className="text-sm sm:text-lg font-black text-emerald-600 dark:text-emerald-400 tracking-tight mt-0.5 truncate">
            {formatCurrency(totalReceivedBack)}
          </div>
        </div>

        <div className="bg-gradient-to-br from-amber-50/80 via-white to-slate-50 dark:from-amber-950/20 dark:via-slate-900 dark:to-slate-900 border border-amber-200/80 dark:border-amber-900/40 rounded-2xl p-3 sm:p-3.5 shadow-xs">
          <span className="text-[10px] font-bold text-amber-600 dark:text-amber-400 uppercase tracking-wide block">
            Total Left
          </span>
          <div className="text-sm sm:text-lg font-black text-amber-600 dark:text-amber-400 tracking-tight mt-0.5 truncate">
            {formatCurrency(survivalAnalysis.totalReceivables)}
          </div>
        </div>
      </div>

      {/* Compact Cards Grid (Matching AccountsManager Theme) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-3">
        {moneyLent.map(item => {
          const recoveryPercent = item.totalAmount > 0 
            ? Math.min(100, Math.round((item.amountReceived / item.totalAmount) * 100))
            : 0;
          const isSettled = item.remainingAmount === 0;
          const cardGradient = isSettled
            ? 'from-emerald-50/80 via-white to-slate-50 dark:from-emerald-950/20 dark:via-slate-900 dark:to-slate-900 border-emerald-200/80 dark:border-emerald-900/40'
            : 'from-amber-50/80 via-white to-slate-50 dark:from-amber-950/20 dark:via-slate-900 dark:to-slate-900 border-amber-200/80 dark:border-amber-900/40';

          return (
            <div 
              key={item.id} 
              className={`rounded-2xl p-3.5 shadow-xs hover:shadow-sm transition-all duration-150 bg-gradient-to-br border ${cardGradient} flex flex-col justify-between gap-2.5 group`}
            >
              {/* Top Row: Icon, Name, Status, Edit/Delete */}
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-8 h-8 rounded-xl bg-white dark:bg-slate-800 flex items-center justify-center shadow-xs border border-slate-200/60 dark:border-slate-700/60 shrink-0">
                    <User className={`w-4 h-4 ${isSettled ? 'text-emerald-500' : 'text-amber-500'}`} />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <h3 className="font-bold text-slate-900 dark:text-white text-sm leading-tight truncate">
                        {item.borrowerName}
                      </h3>
                      <span className={`text-[9px] font-bold px-1.5 py-0.2 rounded-full shrink-0 ${
                        isSettled 
                          ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                          : item.amountReceived > 0 
                          ? 'bg-indigo-100 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300'
                          : 'bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300'
                      }`}>
                        {isSettled ? 'Settled' : item.amountReceived > 0 ? 'Partial' : 'Pending'}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                      <span>Given: {item.lentDate}</span>
                      {item.phone && (
                        <span className="flex items-center gap-0.5 truncate">
                          • <Phone className="w-2.5 h-2.5" /> {item.phone}
                        </span>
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
                        title: 'Remove Money Lent Record',
                        message: `Are you sure you want to remove record for "${item.borrowerName}"?`,
                        onConfirm: () => deleteMoneyLent(item.id)
                      });
                    }}
                    className="p-1.5 text-slate-400 hover:text-rose-500 rounded-lg hover:bg-white/80 dark:hover:bg-slate-800 transition cursor-pointer"
                    title="Delete"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Middle Row: Remaining Left & Receive Button */}
              <div className="pt-2 border-t border-slate-200/60 dark:border-slate-800/80 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className={`text-lg sm:text-xl font-black tracking-tight ${
                    isSettled ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'
                  }`}>
                    {formatCurrency(item.remainingAmount)}
                    <span className="text-[10px] font-semibold text-slate-400 ml-1">left</span>
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                    Given: {formatCurrency(item.totalAmount)} • Recv: {formatCurrency(item.amountReceived)}
                  </div>
                </div>

                {!isSettled && (
                  <button
                    onClick={() => openRepaymentModal(item)}
                    className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-white text-xs font-bold rounded-xl flex items-center gap-1 transition shadow-xs shrink-0 cursor-pointer"
                    title="Receive partial or full payment"
                  >
                    <ArrowDownLeft className="w-3.5 h-3.5" />
                    <span>Receive</span>
                  </button>
                )}
              </div>

              {/* Recovery Progress Bar */}
              <div className="flex items-center gap-2 text-[11px]">
                <div className="flex-1 h-1.5 bg-slate-200/80 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div 
                    className={`h-full rounded-full transition-all duration-300 ${isSettled ? 'bg-emerald-500' : 'bg-amber-500'}`}
                    style={{ width: `${recoveryPercent}%` }}
                  />
                </div>
                <span className="text-slate-500 dark:text-slate-400 font-semibold shrink-0">
                  {recoveryPercent}% Recovered
                </span>
              </div>

              {/* Received Parts History (Unlimited partial receipts) */}
              {item.repayments && item.repayments.length > 0 && (
                <div className="pt-2 border-t border-slate-200/60 dark:border-slate-800/60 space-y-1">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide block">
                    Received Parts ({item.repayments.length})
                  </span>
                  <div className="space-y-1 max-h-32 overflow-y-auto pr-0.5">
                    {item.repayments.map((rep, idx) => (
                      <div 
                        key={rep.id} 
                        className="flex items-center justify-between text-[11px] bg-white/80 dark:bg-slate-800/70 px-2 py-1 rounded-lg border border-slate-200/60 dark:border-slate-700/60"
                      >
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span className="font-bold text-indigo-600 dark:text-indigo-400 shrink-0">
                            #{idx + 1}
                          </span>
                          <CheckCircle2 className="w-3 h-3 text-emerald-500 shrink-0" />
                          <span className="font-bold text-emerald-600 dark:text-emerald-400 shrink-0">
                            {formatCurrency(rep.amount)}
                          </span>
                          {rep.accountName && (
                            <span className="text-slate-500 dark:text-slate-400 truncate">
                              → {rep.accountName}
                            </span>
                          )}
                        </div>
                        <span className="text-[10px] text-slate-400 shrink-0 ml-1">
                          {rep.date}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          );
        })}

        {/* Compact Add Record Card (Matching AccountsManager) */}
        <button
          type="button"
          onClick={openAddModal}
          className="border-2 border-dashed border-slate-200 dark:border-slate-800 hover:border-indigo-400 dark:hover:border-indigo-500/50 rounded-2xl p-4 flex items-center justify-center gap-2.5 text-center cursor-pointer transition group bg-white/40 dark:bg-slate-900/30 hover:bg-white dark:hover:bg-slate-900/60 min-h-[120px]"
        >
          <div className="w-9 h-9 rounded-xl bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center group-hover:scale-105 transition shrink-0">
            <Plus className="w-5 h-5" />
          </div>
          <div className="text-left">
            <p className="font-bold text-slate-800 dark:text-slate-200 text-xs sm:text-sm">Add Lent Record</p>
            <p className="text-[11px] text-slate-400">Record money given to someone</p>
          </div>
        </button>
      </div>

      {/* Add / Edit Lent Modal (Simple) */}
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
              {editingItem ? 'Edit Lent Record' : 'Record Money Lent'}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Person's Name</label>
                <input
                  type="text"
                  required
                  value={borrowerName}
                  onChange={(e) => setBorrowerName(e.target.value)}
                  placeholder="e.g. Ramesh (Friend)"
                  className="w-full px-3.5 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-white focus:bg-white dark:focus:bg-slate-800 focus:border-indigo-500 outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Total Given (₹)</label>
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
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Date Given</label>
                  <input
                    type="date"
                    required
                    value={lentDate}
                    onChange={(e) => setLentDate(e.target.value)}
                    className="w-full px-3.5 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-white focus:bg-white dark:focus:bg-slate-800 focus:border-indigo-500 outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Already Received (₹)</label>
                  <input
                    type="number"
                    min={0}
                    value={amountReceived}
                    onChange={(e) => setAmountReceived(e.target.value === '' ? '' : Number(e.target.value))}
                    placeholder="0"
                    className="w-full px-3.5 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-white focus:bg-white dark:focus:bg-slate-800 focus:border-indigo-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Phone (Optional)</label>
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="98XXXXXXXX"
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
                  placeholder="e.g. Given without interest..."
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
                  {editingItem ? 'Save Changes' : 'Save Record'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Multi-Receipt Modal (Receive 1 or multiple parts into Bank/Cash) */}
      {repaymentItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 dark:bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="relative w-full max-w-md max-h-[90vh] overflow-y-auto bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 sm:p-6 shadow-2xl">
            <button
              onClick={() => setRepaymentItem(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-800 dark:hover:text-white p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <X className="w-5 h-5" />
            </button>

            <h2 className="text-base font-bold text-slate-900 dark:text-white mb-1">Receive Payment (In Parts or Full)</h2>
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-3 pb-2.5 border-b border-slate-100 dark:border-slate-800">
              <span><strong>{repaymentItem.borrowerName}</strong></span>
              <span>
                Balance Left: <strong className="text-amber-600 dark:text-amber-400">{formatCurrency(repaymentItem.remainingAmount)}</strong>
              </span>
            </div>

            <form onSubmit={handleRecordRepayment} className="space-y-3">
              <div className="space-y-2.5 max-h-64 overflow-y-auto pr-0.5">
                {receiptDrafts.map((draft, idx) => (
                  <div key={draft.id} className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400">
                        Receipt #{(repaymentItem.repayments?.length || 0) + idx + 1}
                      </span>
                      <div className="flex items-center gap-2">
                        {idx === 0 && receiptDrafts.length === 1 && (
                          <button
                            type="button"
                            onClick={() => updateDraftRow(draft.id, { amount: repaymentItem.remainingAmount })}
                            className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer"
                          >
                            Full ({formatCurrency(repaymentItem.remainingAmount)})
                          </button>
                        )}
                        {receiptDrafts.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeDraftRow(draft.id)}
                            className="text-slate-400 hover:text-rose-500 cursor-pointer"
                            title="Remove"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[10px] font-semibold text-slate-500 dark:text-slate-400 mb-0.5">Amount (₹)</label>
                        <input
                          type="number"
                          required
                          min={1}
                          value={draft.amount}
                          onChange={(e) => updateDraftRow(draft.id, { amount: e.target.value === '' ? '' : Number(e.target.value) })}
                          placeholder="e.g. 10000"
                          className="w-full px-2.5 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-bold text-slate-900 dark:text-white focus:border-indigo-500 focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] font-semibold text-slate-500 dark:text-slate-400 mb-0.5">Date</label>
                        <input
                          type="date"
                          required
                          value={draft.date}
                          onChange={(e) => updateDraftRow(draft.id, { date: e.target.value })}
                          className="w-full px-2.5 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:border-indigo-500 focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] font-semibold text-slate-500 dark:text-slate-400 mb-0.5 flex items-center gap-1">
                        <Wallet className="w-3 h-3 text-emerald-500" />
                        <span>Received In (Bank / Cash)</span>
                      </label>
                      <select
                        value={draft.accountId}
                        onChange={(e) => updateDraftRow(draft.id, { accountId: e.target.value })}
                        className="w-full px-2.5 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white font-semibold focus:border-indigo-500 focus:outline-none cursor-pointer"
                      >
                        {accounts.map(acc => (
                          <option key={acc.id} value={acc.id}>
                            [{acc.accountType === 'cash' ? 'Cash' : 'Bank'}] {acc.bankName} ({formatCurrency(acc.balance)})
                          </option>
                        ))}
                        <option value="">Don't add to any account</option>
                      </select>
                    </div>
                  </div>
                ))}
              </div>

              {/* Add Another Part Button */}
              <button
                type="button"
                onClick={addDraftRow}
                className="w-full py-2 border border-dashed border-indigo-300 dark:border-indigo-700/60 hover:border-indigo-500 text-indigo-600 dark:text-indigo-400 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 hover:bg-indigo-50/50 dark:hover:bg-indigo-950/30 transition cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Another Part (Multiple Receive)</span>
              </button>

              {/* Live After-Receipt Summary */}
              {totalDraftAmount > 0 && (
                <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200/70 dark:border-emerald-800/40 text-xs">
                  <span className="text-emerald-700 dark:text-emerald-300 font-semibold">
                    Receiving: <strong>{formatCurrency(totalDraftAmount)}</strong>
                  </span>
                  <span className="text-slate-600 dark:text-slate-300 font-semibold">
                    New Balance: <strong>{formatCurrency(Math.max(0, repaymentItem.remainingAmount - totalDraftAmount))}</strong>
                  </span>
                </div>
              )}

              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setRepaymentItem(null)}
                  className="px-4 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 text-xs font-semibold rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-xl transition shadow-sm cursor-pointer"
                >
                  Confirm Receive
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
