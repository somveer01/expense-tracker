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
  Calendar,
  CheckCircle2
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { LentRepaymentEntry, MoneyLent } from '../types';

export const MoneyLentManager: React.FC = () => {
  const { 
    moneyLent, 
    accounts,
    addMoneyLent, 
    recordLentRepayment, 
    updateMoneyLent, 
    deleteMoneyLent, 
    survivalAnalysis, 
    requestDeleteConfirm 
  } = useApp();

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<MoneyLent | null>(null);

  // Form State
  const [borrowerName, setBorrowerName] = useState('');
  const [totalAmount, setTotalAmount] = useState<number | ''>('');
  const [amountReceived, setAmountReceived] = useState<number | ''>(0);
  const [lentDate, setLentDate] = useState(new Date().toISOString().split('T')[0]);
  const [phone, setPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [plannedInstallments, setPlannedInstallments] = useState<LentRepaymentEntry[]>([]);

  // Repayment Modal
  const [repaymentItem, setRepaymentItem] = useState<MoneyLent | null>(null);
  const [repaymentAmount, setRepaymentAmount] = useState<number | ''>('');
  const [repaymentAccountId, setRepaymentAccountId] = useState<string>('');
  const [repaymentDate, setRepaymentDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [repaymentInstallmentId, setRepaymentInstallmentId] = useState<string | undefined>(undefined);

  const formatCurrency = (amt: number) => '₹' + amt.toLocaleString('en-IN');

  const openAddModal = () => {
    setEditingItem(null);
    setBorrowerName('');
    setTotalAmount('');
    setAmountReceived(0);
    setLentDate(new Date().toISOString().split('T')[0]);
    setPhone('');
    setNotes('');
    setPlannedInstallments([]);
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
    setPlannedInstallments(item.repayments ? [...item.repayments] : []);
    setIsAddModalOpen(true);
  };

  const openRepaymentModal = (item: MoneyLent, installment?: LentRepaymentEntry) => {
    setRepaymentItem(item);
    setRepaymentAmount(installment ? installment.amount : item.remainingAmount);
    setRepaymentAccountId(accounts[0]?.id || '');
    setRepaymentDate(installment ? installment.date : new Date().toISOString().split('T')[0]);
    setRepaymentInstallmentId(installment?.id);
  };

  const parseNum = (v: any) => {
    const clean = String(v).replace(/[^0-9.-]+/g, '');
    const n = parseFloat(clean);
    return isNaN(n) ? 0 : n;
  };

  const handleSplitInstallments = (count: number) => {
    const total = parseNum(totalAmount);
    const received = parseNum(amountReceived);
    const remainingToSplit = Math.max(0, total - received);
    const baseAmt = remainingToSplit > 0 ? Math.floor(remainingToSplit / count) : 0;
    const remainder = remainingToSplit > 0 ? remainingToSplit - baseAmt * count : 0;

    const paidOnes = plannedInstallments.filter(r => r.status !== 'pending');
    const baseDate = new Date(lentDate || new Date().toISOString().split('T')[0]);

    const newPending: LentRepaymentEntry[] = Array.from({ length: count }, (_, idx) => {
      const d = new Date(baseDate);
      d.setMonth(d.getMonth() + idx + 1);
      return {
        id: `plan-${Date.now()}-${idx}`,
        amount: idx === count - 1 ? baseAmt + remainder : baseAmt,
        date: d.toISOString().split('T')[0],
        status: 'pending'
      };
    });

    setPlannedInstallments([...paidOnes, ...newPending]);
  };

  const handleAddSingleInstallment = () => {
    const baseDate = new Date(lentDate || new Date().toISOString().split('T')[0]);
    baseDate.setMonth(baseDate.getMonth() + plannedInstallments.length + 1);
    setPlannedInstallments(prev => [
      ...prev,
      {
        id: `plan-${Date.now()}`,
        amount: 0,
        date: baseDate.toISOString().split('T')[0],
        status: 'pending'
      }
    ]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!borrowerName.trim() || totalAmount === '') return;

    const parsedTotal = parseNum(totalAmount);
    const parsedReceived = parseNum(amountReceived);
    const cleanedInstallments = plannedInstallments.filter(p => p.amount > 0);

    if (editingItem) {
      updateMoneyLent(editingItem.id, {
        borrowerName: borrowerName.trim(),
        totalAmount: parsedTotal,
        amountReceived: parsedReceived,
        lentDate,
        phone: phone || undefined,
        notes: notes || undefined,
        repayments: cleanedInstallments.length > 0 ? cleanedInstallments : undefined
      });
    } else {
      addMoneyLent({
        borrowerName: borrowerName.trim(),
        totalAmount: parsedTotal,
        amountReceived: parsedReceived,
        lentDate,
        phone: phone || undefined,
        notes: notes || undefined,
        repayments: cleanedInstallments.length > 0 ? cleanedInstallments : undefined
      });
    }

    setIsAddModalOpen(false);
  };

  const handleRecordRepayment = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedAmt = parseNum(repaymentAmount);
    if (!repaymentItem || parsedAmt <= 0) return;

    recordLentRepayment(
      repaymentItem.id,
      parsedAmt,
      repaymentAccountId || undefined,
      repaymentDate,
      repaymentInstallmentId
    );
    setRepaymentItem(null);
    setRepaymentAmount('');
    setRepaymentInstallmentId(undefined);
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
              {moneyLent.length} {moneyLent.length === 1 ? 'record' : 'records'} • Track given & installments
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
                      <span>{item.lentDate}</span>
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
                    Lent: {formatCurrency(item.totalAmount)} • Recv: {formatCurrency(item.amountReceived)}
                  </div>
                </div>

                {!isSettled && (
                  <button
                    onClick={() => openRepaymentModal(item)}
                    className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-white text-xs font-bold rounded-xl flex items-center gap-1 transition shadow-xs shrink-0 cursor-pointer"
                    title="Record payment received"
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

              {/* Installments Schedule & History (Planned + Received) */}
              {item.repayments && item.repayments.length > 0 && (
                <div className="pt-2 border-t border-slate-200/60 dark:border-slate-800/60 space-y-1">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide block">
                    Installments ({item.repayments.filter(r => r.status !== 'pending').length}/{item.repayments.length})
                  </span>
                  <div className="space-y-1 max-h-36 overflow-y-auto pr-0.5">
                    {item.repayments.map((rep, idx) => {
                      const isPending = rep.status === 'pending';
                      return (
                        <div 
                          key={rep.id} 
                          className={`flex items-center justify-between text-[11px] px-2 py-1 rounded-lg border ${
                            isPending
                              ? 'bg-amber-50/70 dark:bg-amber-950/30 border-amber-200/70 dark:border-amber-800/40'
                              : 'bg-white/80 dark:bg-slate-800/70 border-slate-200/60 dark:border-slate-700/60'
                          }`}
                        >
                          <div className="flex items-center gap-1.5 min-w-0">
                            <span className={`font-bold shrink-0 ${isPending ? 'text-amber-600 dark:text-amber-400' : 'text-indigo-600 dark:text-indigo-400'}`}>
                              #{idx + 1}
                            </span>
                            {!isPending && <CheckCircle2 className="w-3 h-3 text-emerald-500 shrink-0" />}
                            <span className={`font-bold shrink-0 ${isPending ? 'text-slate-800 dark:text-slate-200' : 'text-emerald-600 dark:text-emerald-400'}`}>
                              {formatCurrency(rep.amount)}
                            </span>
                            {rep.accountName && (
                              <span className="text-slate-500 dark:text-slate-400 truncate">
                                → {rep.accountName}
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0 ml-1">
                            <span className="text-[10px] text-slate-400">
                              {rep.date}
                            </span>
                            {isPending && !isSettled && (
                              <button
                                type="button"
                                onClick={() => openRepaymentModal(item, rep)}
                                className="px-1.5 py-0.5 bg-emerald-600 hover:bg-emerald-500 text-white text-[9px] font-bold rounded-md cursor-pointer transition"
                                title="Mark this installment received"
                              >
                                Receive
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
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
            <p className="text-[11px] text-slate-400">Record money & 4-date schedule</p>
          </div>
        </button>
      </div>

      {/* Add / Edit Lent Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 dark:bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="relative w-full max-w-md max-h-[90vh] overflow-y-auto bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 sm:p-6 shadow-2xl">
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

              {/* Return Schedule / Installments (e.g. 4 dates) */}
              <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-indigo-500" />
                    Return Dates / Installments
                  </span>
                  <div className="flex items-center gap-1">
                    {[2, 3, 4].map(cnt => (
                      <button
                        key={cnt}
                        type="button"
                        onClick={() => handleSplitInstallments(cnt)}
                        className="px-2 py-0.5 text-[10px] font-bold bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800/50 rounded-lg hover:bg-indigo-100 cursor-pointer"
                        title={`Split into ${cnt} installments`}
                      >
                        {cnt}x
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={handleAddSingleInstallment}
                      className="px-2 py-0.5 text-[10px] font-bold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/50 rounded-lg hover:bg-emerald-100 cursor-pointer"
                    >
                      + Date
                    </button>
                  </div>
                </div>

                {plannedInstallments.length === 0 ? (
                  <p className="text-[11px] text-slate-400">
                    Tap <strong>4x</strong> to auto-split into 4 dates, or <strong>+ Date</strong> to add custom dates.
                  </p>
                ) : (
                  <div className="space-y-1.5 max-h-40 overflow-y-auto pr-0.5">
                    {plannedInstallments.map((inst, idx) => (
                      <div key={inst.id} className="flex items-center gap-1.5">
                        <span className="text-[10px] font-bold text-slate-400 w-5 shrink-0">#{idx + 1}</span>
                        <input
                          type="number"
                          min={0}
                          disabled={inst.status === 'paid'}
                          value={inst.amount === 0 ? '' : inst.amount}
                          onChange={(e) => {
                            const val = e.target.value === '' ? 0 : Number(e.target.value);
                            setPlannedInstallments(prev => prev.map(p => p.id === inst.id ? { ...p, amount: val } : p));
                          }}
                          placeholder="₹ Amount"
                          className="w-24 px-2 py-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-bold text-slate-900 dark:text-white disabled:opacity-60"
                        />
                        <input
                          type="date"
                          disabled={inst.status === 'paid'}
                          value={inst.date}
                          onChange={(e) => {
                            const val = e.target.value;
                            setPlannedInstallments(prev => prev.map(p => p.id === inst.id ? { ...p, date: val } : p));
                          }}
                          className="flex-1 px-2 py-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-xs text-slate-900 dark:text-white disabled:opacity-60"
                        />
                        {inst.status !== 'paid' && (
                          <button
                            type="button"
                            onClick={() => setPlannedInstallments(prev => prev.filter(p => p.id !== inst.id))}
                            className="p-1 text-slate-400 hover:text-rose-500 cursor-pointer"
                            title="Remove"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Already Repaid (₹)</label>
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
                  placeholder="e.g. Lent for emergency expenses..."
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

      {/* Record Repayment Modal (With Account / Cash Selection & Auto-Add to Balance) */}
      {repaymentItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 dark:bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="relative w-full max-w-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 sm:p-6 shadow-2xl">
            <button
              onClick={() => setRepaymentItem(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-800 dark:hover:text-white p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <X className="w-5 h-5" />
            </button>

            <h2 className="text-base font-bold text-slate-900 dark:text-white mb-1">Record Payment Received</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
              <strong>{repaymentItem.borrowerName}</strong> • Remaining: <strong className="text-amber-600 dark:text-amber-400">{formatCurrency(repaymentItem.remainingAmount)}</strong>
            </p>

            <form onSubmit={handleRecordRepayment} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Amount Received (₹)</label>
                <input
                  type="number"
                  required
                  min={1}
                  max={repaymentItem.remainingAmount}
                  value={repaymentAmount}
                  onChange={(e) => setRepaymentAmount(e.target.value === '' ? '' : Number(e.target.value))}
                  placeholder={`Max ${repaymentItem.remainingAmount}`}
                  className="w-full px-3.5 py-2 bg-slate-50 dark:bg-slate-800 border border-indigo-500 rounded-xl text-base font-bold text-slate-900 dark:text-white focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setRepaymentAmount(repaymentItem.remainingAmount)}
                  className="mt-1.5 w-full py-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs rounded-xl border border-slate-200 dark:border-slate-700 font-medium cursor-pointer"
                >
                  Full Balance ({formatCurrency(repaymentItem.remainingAmount)})
                </button>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1 flex items-center gap-1">
                  <Wallet className="w-3.5 h-3.5 text-emerald-500" />
                  <span>Received In (Bank Account or Cash)</span>
                </label>
                <select
                  value={repaymentAccountId}
                  onChange={(e) => setRepaymentAccountId(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm text-slate-900 dark:text-white font-semibold focus:outline-none focus:border-indigo-500 cursor-pointer"
                >
                  {accounts.map(acc => (
                    <option key={acc.id} value={acc.id}>
                      [{acc.accountType === 'cash' ? 'Cash' : 'Bank'}] {acc.bankName} ({formatCurrency(acc.balance)})
                    </option>
                  ))}
                  <option value="">Don't add to any account</option>
                </select>
                <p className="text-[10px] text-slate-400 mt-1">
                  Selected account / cash balance will automatically increase.
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Received Date</label>
                <input
                  type="date"
                  required
                  value={repaymentDate}
                  onChange={(e) => setRepaymentDate(e.target.value)}
                  className="w-full px-3.5 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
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
