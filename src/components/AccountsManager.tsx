import React, { useState } from 'react';
import { 
  Building2, 
  Plus, 
  Trash2, 
  Edit3, 
  Wallet, 
  Coins, 
  Check, 
  X,
  CreditCard,
  Landmark,
  PiggyBank,
  Smartphone,
  ArrowUpRight,
  ArrowDownLeft,
  ChevronDown,
  ChevronUp,
  User,
  Calendar
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BankAccount } from '../types';

interface AccountsManagerProps {
  isAddModalOpen?: boolean;
  setIsAddModalOpen?: (open: boolean) => void;
}

export const AccountsManager: React.FC<AccountsManagerProps> = ({
  isAddModalOpen: parentAddModalOpen,
  setIsAddModalOpen: parentSetAddModalOpen
}) => {
  const { accounts, moneyLent, addAccount, updateAccount, recordAccountReceipt, updateAccountReceipt, deleteAccountReceipt, deleteAccount, survivalAnalysis, requestDeleteConfirm } = useApp();

  const [internalModalOpen, setInternalModalOpen] = useState(false);
  const isModalOpen = parentAddModalOpen !== undefined ? parentAddModalOpen : internalModalOpen;
  const setIsModalOpen = parentSetAddModalOpen || setInternalModalOpen;

  const [editingAccount, setEditingAccount] = useState<BankAccount | null>(null);

  // Form State
  const [bankName, setBankName] = useState('');
  const [accountType, setAccountType] = useState<BankAccount['accountType']>('savings');
  const [accountNumberLast4, setAccountNumberLast4] = useState('');
  const [balance, setBalance] = useState<number | ''>('');

  // Inline Quick Balance Edit
  const [quickEditId, setQuickEditId] = useState<string | null>(null);
  const [quickBalance, setQuickBalance] = useState<number | ''>('');

  // Receive Money Modal
  const [receivingAccount, setReceivingAccount] = useState<BankAccount | null>(null);
  const [receiveAmount, setReceiveAmount] = useState<number | ''>('');
  const [receivedFrom, setReceivedFrom] = useState('');
  const [receiveDate, setReceiveDate] = useState(new Date().toISOString().split('T')[0]);
  const [receiveNote, setReceiveNote] = useState('');

  // Expandable Breakup Div per Account & Inline Receipt Edit
  const [expandedBreakupId, setExpandedBreakupId] = useState<string | null>(null);
  const [editingReceiptId, setEditingReceiptId] = useState<string | null>(null);
  const [editRecFrom, setEditRecFrom] = useState('');
  const [editRecAmount, setEditRecAmount] = useState<number | ''>('');
  const [editRecDate, setEditRecDate] = useState('');

  const formatCurrency = (amt: number) => '₹' + amt.toLocaleString('en-IN');

  const openAddModal = () => {
    setEditingAccount(null);
    setBankName('');
    setAccountType('savings');
    setAccountNumberLast4('');
    setBalance('');
    setIsModalOpen(true);
  };

  const openEditModal = (acc: BankAccount) => {
    setEditingAccount(acc);
    setBankName(acc.bankName);
    setAccountType(acc.accountType);
    setAccountNumberLast4(acc.accountNumberLast4 || '');
    setBalance(acc.balance);
    setIsModalOpen(true);
  };

  const parseNumber = (val: any): number => {
    if (typeof val === 'number') return val;
    const clean = String(val).replace(/[^0-9.-]+/g, '');
    const num = parseFloat(clean);
    return isNaN(num) ? 0 : num;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bankName.trim() || balance === '') return;

    const parsedBalance = parseNumber(balance);

    if (editingAccount) {
      updateAccount(editingAccount.id, {
        bankName: bankName.trim(),
        accountType,
        accountNumberLast4: accountNumberLast4.trim() || undefined,
        balance: parsedBalance
      });
    } else {
      addAccount({
        bankName: bankName.trim(),
        accountType,
        accountNumberLast4: accountNumberLast4.trim() || undefined,
        balance: parsedBalance
      });
    }

    setIsModalOpen(false);
  };

  const handleQuickBalanceSave = (id: string) => {
    if (quickBalance !== '') {
      updateAccount(id, { balance: parseNumber(quickBalance) });
    }
    setQuickEditId(null);
  };

  const handleReceiveSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!receivingAccount) return;
    const amt = parseNumber(receiveAmount);
    if (amt <= 0) return;

    recordAccountReceipt(
      receivingAccount.id,
      amt,
      receivedFrom.trim() || 'Deposit',
      receiveDate || new Date().toISOString().split('T')[0],
      receiveNote
    );
    setReceivingAccount(null);
    setReceiveAmount('');
    setReceivedFrom('');
    setReceiveNote('');
  };

  const getAccountIcon = (type: BankAccount['accountType']) => {
    switch (type) {
      case 'cash':
        return <Coins className="w-5 h-5 text-amber-500" />;
      case 'salary':
        return <Landmark className="w-5 h-5 text-indigo-500" />;
      case 'current':
        return <Building2 className="w-5 h-5 text-blue-500" />;
      case 'fd':
        return <PiggyBank className="w-5 h-5 text-purple-500" />;
      case 'wallet':
        return <Smartphone className="w-5 h-5 text-rose-500" />;
      case 'savings':
      default:
        return <Wallet className="w-5 h-5 text-emerald-500" />;
    }
  };

  const getAccountCardBg = (type: BankAccount['accountType']) => {
    switch (type) {
      case 'salary':
        return 'from-indigo-50/80 via-white to-slate-50 dark:from-indigo-950/20 dark:via-slate-900 dark:to-slate-900 border-indigo-200/80 dark:border-indigo-900/40';
      case 'cash':
        return 'from-amber-50/80 via-white to-slate-50 dark:from-amber-950/20 dark:via-slate-900 dark:to-slate-900 border-amber-200/80 dark:border-amber-900/40';
      case 'fd':
        return 'from-purple-50/80 via-white to-slate-50 dark:from-purple-950/20 dark:via-slate-900 dark:to-slate-900 border-purple-200/80 dark:border-purple-900/40';
      case 'current':
        return 'from-blue-50/80 via-white to-slate-50 dark:from-blue-950/20 dark:via-slate-900 dark:to-slate-900 border-blue-200/80 dark:border-blue-900/40';
      default:
        return 'from-emerald-50/80 via-white to-slate-50 dark:from-emerald-950/20 dark:via-slate-900 dark:to-slate-900 border-emerald-200/80 dark:border-emerald-900/40';
    }
  };

  const bankAccounts = accounts.filter(a => a.accountType !== 'cash');
  const cashAccounts = accounts.filter(a => a.accountType === 'cash');
  const bankBalanceTotal = bankAccounts.reduce((sum, a) => sum + (Number(a.balance) || 0), 0);
  const cashTotal = cashAccounts.reduce((sum, a) => sum + (Number(a.balance) || 0), 0);

  return (
    <div className="space-y-3.5">
      {/* Compact Header */}
      <div className="flex items-center justify-between gap-3 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl p-3.5 sm:p-4 shadow-xs">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="p-1.5 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 shrink-0">
            <Wallet className="w-4 h-4" />
          </span>
          <div className="min-w-0">
            <h1 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white tracking-tight truncate">
              Bank Accounts & Cash
            </h1>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
              {accounts.length} active {accounts.length === 1 ? 'account' : 'accounts'} • Simple balance overview
            </p>
          </div>
        </div>

        <button
          onClick={openAddModal}
          className="py-2 px-3.5 bg-indigo-600 hover:bg-indigo-500 active:scale-95 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 transition shadow-xs shrink-0 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Account</span>
        </button>
      </div>

      {/* Simple 3-Column Summary Strip: Bank Balance, Cash, Total Remaining */}
      <div className="grid grid-cols-3 gap-2 sm:gap-3">
        <div className="bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl p-3 sm:p-3.5 shadow-xs">
          <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide block">
            Bank ({bankAccounts.length})
          </span>
          <div className="text-sm sm:text-lg font-black text-indigo-600 dark:text-indigo-400 tracking-tight mt-0.5 truncate">
            {formatCurrency(bankBalanceTotal)}
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl p-3 sm:p-3.5 shadow-xs">
          <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide block">
            Cash ({cashAccounts.length})
          </span>
          <div className="text-sm sm:text-lg font-black text-amber-600 dark:text-amber-400 tracking-tight mt-0.5 truncate">
            {formatCurrency(cashTotal)}
          </div>
        </div>

        <div className="bg-gradient-to-br from-emerald-50/80 via-white to-slate-50 dark:from-emerald-950/20 dark:via-slate-900 dark:to-slate-900 border border-emerald-200/80 dark:border-emerald-900/40 rounded-2xl p-3 sm:p-3.5 shadow-xs">
          <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wide block">
            Total Left
          </span>
          <div className="text-sm sm:text-lg font-black text-emerald-600 dark:text-emerald-400 tracking-tight mt-0.5 truncate">
            {formatCurrency(survivalAnalysis.totalCapital)}
          </div>
        </div>
      </div>

      {/* Compact Accounts Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-3">
        {accounts.map(acc => {
          const isQuickEditing = quickEditId === acc.id;
          const cardGradient = getAccountCardBg(acc.accountType);

          return (
            <div 
              key={acc.id} 
              className={`rounded-2xl p-3.5 shadow-xs hover:shadow-sm transition-all duration-150 bg-gradient-to-br border ${cardGradient} flex flex-col justify-between gap-2.5 group`}
            >
              {/* Top Row: Icon, Name, Type, Actions */}
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-8 h-8 rounded-xl bg-white dark:bg-slate-800 flex items-center justify-center shadow-xs border border-slate-200/60 dark:border-slate-700/60 shrink-0">
                    {getAccountIcon(acc.accountType)}
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-bold text-slate-900 dark:text-white text-sm leading-tight truncate">
                      {acc.bankName}
                    </h3>
                    <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      <span className="capitalize font-medium">{acc.accountType}</span>
                      {acc.accountNumberLast4 && (
                        <span>• {acc.accountNumberLast4}</span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-0.5 shrink-0">
                  <button
                    onClick={() => openEditModal(acc)}
                    className="p-1.5 text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 rounded-lg hover:bg-white/80 dark:hover:bg-slate-800 transition cursor-pointer"
                    title="Edit Account"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => {
                      requestDeleteConfirm({
                        title: 'Remove Bank Account',
                        message: `Are you sure you want to remove "${acc.bankName}"?`,
                        onConfirm: () => deleteAccount(acc.id)
                      });
                    }}
                    className="p-1.5 text-slate-400 hover:text-rose-500 rounded-lg hover:bg-white/80 dark:hover:bg-slate-800 transition cursor-pointer"
                    title="Delete Account"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Bottom Row: Balance & Quick Edit */}
              <div className="pt-2 border-t border-slate-200/60 dark:border-slate-800/80">
                {isQuickEditing ? (
                  <div className="flex items-center gap-1.5">
                    <div className="relative flex-1">
                      <span className="absolute left-2.5 top-1.5 text-xs text-slate-400 font-bold">₹</span>
                      <input
                        type="number"
                        autoFocus
                        value={quickBalance}
                        onChange={(e) => setQuickBalance(e.target.value === '' ? '' : Number(e.target.value))}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleQuickBalanceSave(acc.id);
                          if (e.key === 'Escape') setQuickEditId(null);
                        }}
                        className="w-full pl-6 pr-2 py-1 bg-white dark:bg-slate-900 border border-indigo-500 rounded-lg text-sm font-bold text-slate-900 dark:text-white focus:outline-none"
                      />
                    </div>
                    <button
                      onClick={() => handleQuickBalanceSave(acc.id)}
                      className="p-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg transition cursor-pointer"
                      title="Save"
                    >
                      <Check className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => setQuickEditId(null)}
                      className="p-1.5 bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-lg transition cursor-pointer"
                      title="Cancel"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => setExpandedBreakupId(expandedBreakupId === acc.id ? null : acc.id)}
                        className="text-left group/bal cursor-pointer min-w-0"
                        title="Click to view received money breakup"
                      >
                        <div className="text-lg sm:text-xl font-black text-emerald-600 dark:text-emerald-400 tracking-tight flex items-center gap-1">
                          <span>{formatCurrency(acc.balance)}</span>
                          {expandedBreakupId === acc.id ? (
                            <ChevronUp className="w-3.5 h-3.5 text-slate-400" />
                          ) : (
                            <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                          )}
                        </div>
                        <span className="text-[10px] text-slate-400 group-hover/bal:text-indigo-500 transition block">
                          {(() => {
                            const directCount = acc.receipts?.length || 0;
                            const lentCount = moneyLent.reduce(
                              (c, m) => c + (m.repayments?.filter(r => r.accountId === acc.id && r.status !== 'pending').length || 0),
                              0
                            );
                            const totalCount = directCount + lentCount;
                            return totalCount > 0 ? `${totalCount} received • Tap for breakup` : 'Tap amount for breakup';
                          })()}
                        </span>
                      </button>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            setReceivingAccount(acc);
                            setReceiveAmount('');
                            setReceivedFrom('');
                            setReceiveDate(new Date().toISOString().split('T')[0]);
                            setReceiveNote('');
                          }}
                          className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-white text-[11px] font-bold rounded-lg flex items-center gap-1 transition shadow-xs cursor-pointer"
                          title="Receive / Add money into this account"
                        >
                          <ArrowDownLeft className="w-3 h-3" />
                          <span>Receive</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setQuickEditId(acc.id);
                            setQuickBalance(acc.balance);
                          }}
                          className="text-[11px] text-indigo-600 dark:text-indigo-400 hover:underline font-semibold cursor-pointer"
                        >
                          Edit
                        </button>
                      </div>
                    </div>

                    {/* Expandable Breakup Div on Amount Click */}
                    {expandedBreakupId === acc.id && (() => {
                      const receipts = acc.receipts || [];
                      const lentRecoveries = moneyLent.flatMap(m =>
                        (m.repayments || [])
                          .filter(r => r.accountId === acc.id && r.status !== 'pending')
                          .map(r => ({
                            id: r.id,
                            borrowerName: m.borrowerName,
                            amount: r.amount,
                            date: r.date
                          }))
                      );
                      const receiptsTotal = receipts.reduce((sum, r) => sum + r.amount, 0);
                      const lentTotal = lentRecoveries.reduce((sum, r) => sum + r.amount, 0);
                      const openingOrOther = acc.balance - receiptsTotal - lentTotal;

                      return (
                        <div className="p-2.5 rounded-xl bg-white/90 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/80 space-y-2 animate-in fade-in duration-150">
                          <div className="flex items-center justify-between text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide border-b border-slate-100 dark:border-slate-700/60 pb-1">
                            <span>Balance Breakup</span>
                            <span className="text-emerald-600 dark:text-emerald-400">
                              Total: {formatCurrency(acc.balance)}
                            </span>
                          </div>

                          {receipts.length === 0 && lentRecoveries.length === 0 ? (
                            <p className="text-[11px] text-slate-400 py-1">
                              No received entries logged yet. Tap <strong>Receive</strong> to record who gave money & date.
                            </p>
                          ) : (
                            <div className="space-y-1.5 max-h-52 overflow-y-auto pr-0.5">
                              {receipts.map((rec) => {
                                const isEditingRec = editingReceiptId === rec.id;

                                if (isEditingRec) {
                                  return (
                                    <div
                                      key={rec.id}
                                      className="p-2 rounded-lg bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-300 dark:border-indigo-700/60 space-y-1.5"
                                    >
                                      <div className="grid grid-cols-2 gap-1.5">
                                        <input
                                          type="text"
                                          value={editRecFrom}
                                          onChange={(e) => setEditRecFrom(e.target.value)}
                                          placeholder="Received From"
                                          className="px-2 py-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-md text-[11px] font-semibold text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                                        />
                                        <input
                                          type="number"
                                          min={1}
                                          value={editRecAmount}
                                          onChange={(e) => setEditRecAmount(e.target.value === '' ? '' : Number(e.target.value))}
                                          placeholder="₹ Amount"
                                          className="px-2 py-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-md text-[11px] font-bold text-slate-900 dark:text-white text-right focus:outline-none focus:border-indigo-500"
                                        />
                                      </div>
                                      <div className="flex items-center justify-between gap-1.5">
                                        <input
                                          type="date"
                                          value={editRecDate}
                                          onChange={(e) => setEditRecDate(e.target.value)}
                                          className="px-2 py-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-md text-[10px] text-slate-700 dark:text-slate-200 focus:outline-none focus:border-indigo-500"
                                        />
                                        <div className="flex items-center gap-1">
                                          <button
                                            type="button"
                                            onClick={() => {
                                              const amt = parseNumber(editRecAmount);
                                              if (amt > 0 && editRecFrom.trim()) {
                                                updateAccountReceipt(acc.id, rec.id, {
                                                  receivedFrom: editRecFrom.trim(),
                                                  amount: amt,
                                                  date: editRecDate || rec.date
                                                });
                                              }
                                              setEditingReceiptId(null);
                                            }}
                                            className="p-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded-md cursor-pointer"
                                            title="Save"
                                          >
                                            <Check className="w-3 h-3" />
                                          </button>
                                          <button
                                            type="button"
                                            onClick={() => setEditingReceiptId(null)}
                                            className="p-1 bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-md cursor-pointer"
                                            title="Cancel"
                                          >
                                            <X className="w-3 h-3" />
                                          </button>
                                        </div>
                                      </div>
                                    </div>
                                  );
                                }

                                return (
                                  <div
                                    key={rec.id}
                                    className="flex items-center justify-between gap-2 text-[11px] bg-slate-50 dark:bg-slate-900/60 px-2 py-1.5 rounded-lg border border-slate-100 dark:border-slate-800"
                                  >
                                    <div className="min-w-0 flex-1">
                                      <div className="font-semibold text-slate-800 dark:text-slate-200 truncate flex items-center gap-1">
                                        <User className="w-3 h-3 text-indigo-500 shrink-0" />
                                        <span className="truncate">{rec.receivedFrom}</span>
                                      </div>
                                      <div className="text-[10px] text-slate-400 flex items-center gap-1">
                                        <Calendar className="w-2.5 h-2.5 shrink-0" />
                                        <span>{rec.date}</span>
                                        {rec.note && <span className="truncate">• {rec.note}</span>}
                                      </div>
                                    </div>

                                    <div className="flex items-center gap-1.5 shrink-0">
                                      <span className="font-bold text-emerald-600 dark:text-emerald-400">
                                        +{formatCurrency(rec.amount)}
                                      </span>
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setEditingReceiptId(rec.id);
                                          setEditRecFrom(rec.receivedFrom);
                                          setEditRecAmount(rec.amount);
                                          setEditRecDate(rec.date);
                                        }}
                                        className="p-1 text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 rounded-md hover:bg-white dark:hover:bg-slate-800 cursor-pointer"
                                        title="Edit entry"
                                      >
                                        <Edit3 className="w-3 h-3" />
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => {
                                          requestDeleteConfirm({
                                            title: 'Delete Received Entry',
                                            message: `Delete "${rec.receivedFrom}" (${formatCurrency(rec.amount)})? This will also subtract it from "${acc.bankName}".`,
                                            onConfirm: () => deleteAccountReceipt(acc.id, rec.id)
                                          });
                                        }}
                                        className="p-1 text-slate-400 hover:text-rose-500 rounded-md hover:bg-white dark:hover:bg-slate-800 cursor-pointer"
                                        title="Delete wrong entry"
                                      >
                                        <Trash2 className="w-3 h-3" />
                                      </button>
                                    </div>
                                  </div>
                                );
                              })}

                              {/* Recovered Money Lent (Receivables returned to this account) */}
                              {lentRecoveries.map((lr) => (
                                <div
                                  key={lr.id}
                                  className="flex items-center justify-between gap-2 text-[11px] bg-amber-50/70 dark:bg-amber-950/20 px-2 py-1.5 rounded-lg border border-amber-200/70 dark:border-amber-800/40"
                                >
                                  <div className="min-w-0 flex-1">
                                    <div className="font-semibold text-slate-800 dark:text-slate-200 truncate flex items-center gap-1">
                                      <User className="w-3 h-3 text-amber-500 shrink-0" />
                                      <span className="truncate">{lr.borrowerName}</span>
                                      <span className="text-[9px] font-bold px-1.5 py-0.2 rounded-full bg-amber-100 dark:bg-amber-900/50 text-amber-700 dark:text-amber-300 shrink-0">
                                        Lent Back
                                      </span>
                                    </div>
                                    <div className="text-[10px] text-slate-400 flex items-center gap-1">
                                      <Calendar className="w-2.5 h-2.5 shrink-0" />
                                      <span>{lr.date}</span>
                                    </div>
                                  </div>
                                  <span className="font-bold text-emerald-600 dark:text-emerald-400 shrink-0">
                                    +{formatCurrency(lr.amount)}
                                  </span>
                                </div>
                              ))}

                              {openingOrOther !== 0 && (
                                <div className="flex items-center justify-between text-[10px] text-slate-500 dark:text-slate-400 px-2 pt-1 border-t border-slate-100 dark:border-slate-800">
                                  <span>Opening / Other Balance</span>
                                  <span className="font-bold">{formatCurrency(openingOrOther)}</span>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })()}
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {/* Compact Add Account Card */}
        <button
          type="button"
          onClick={openAddModal}
          className="border-2 border-dashed border-slate-200 dark:border-slate-800 hover:border-indigo-400 dark:hover:border-indigo-500/50 rounded-2xl p-4 flex items-center justify-center gap-2.5 text-center cursor-pointer transition group bg-white/40 dark:bg-slate-900/30 hover:bg-white dark:hover:bg-slate-900/60 min-h-[104px]"
        >
          <div className="w-9 h-9 rounded-xl bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center group-hover:scale-105 transition shrink-0">
            <Plus className="w-5 h-5" />
          </div>
          <div className="text-left">
            <p className="font-bold text-slate-800 dark:text-slate-200 text-xs sm:text-sm">Add Bank or Cash</p>
            <p className="text-[11px] text-slate-400">PNB, HDFC, SBI, Cash</p>
          </div>
        </button>
      </div>

      {/* Add / Edit Account Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 dark:bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="relative w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-2xl space-y-4">
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-5 right-5 text-slate-400 hover:text-slate-800 dark:hover:text-white p-1 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center border border-emerald-200/80 dark:border-emerald-800/40">
                <Wallet className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  {editingAccount ? 'Edit Bank Account' : 'Add Bank Account or Cash'}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Update balances to calculate exact survival runway
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 pt-1">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Bank or Reserve Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={bankName}
                  onChange={(e) => setBankName(e.target.value)}
                  placeholder="e.g. HDFC Bank, PNB, Cash in Hand"
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-white focus:bg-white dark:focus:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition"
                />
              </div>

              {/* Account Type Selector Chips */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Account Type
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'savings', label: 'Savings', icon: Wallet },
                    { id: 'salary', label: 'Salary', icon: Landmark },
                    { id: 'cash', label: 'Cash', icon: Coins },
                    { id: 'current', label: 'Current', icon: Building2 },
                    { id: 'fd', label: 'Fixed Dep', icon: PiggyBank },
                    { id: 'wallet', label: 'Wallet', icon: Smartphone }
                  ].map(item => {
                    const isSelected = accountType === item.id;
                    const IconComponent = item.icon;
                    return (
                      <button
                        type="button"
                        key={item.id}
                        onClick={() => setAccountType(item.id as any)}
                        className={`p-2 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition ${
                          isSelected
                            ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                            : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-indigo-300'
                        }`}
                      >
                        <IconComponent className="w-3.5 h-3.5" />
                        <span>{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Last 4 Digits (Optional)
                  </label>
                  <input
                    type="text"
                    maxLength={4}
                    value={accountNumberLast4}
                    onChange={(e) => setAccountNumberLast4(e.target.value.replace(/[^0-9]/g, ''))}
                    placeholder="4589"
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-white focus:bg-white dark:focus:bg-slate-800 focus:outline-none focus:border-indigo-500 transition"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Available Balance (₹) <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-2.5 text-slate-400 font-bold text-sm">₹</span>
                    <input
                      type="number"
                      required
                      min={0}
                      value={balance}
                      onChange={(e) => setBalance(e.target.value === '' ? '' : Number(e.target.value))}
                      placeholder="50,000"
                      className="w-full pl-7 pr-3 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-bold text-slate-900 dark:text-white focus:bg-white dark:focus:bg-slate-800 focus:outline-none focus:border-indigo-500 transition"
                    />
                  </div>
                </div>
              </div>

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
                  {editingAccount ? 'Save Changes' : 'Add Account'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Receive Money Into Account Modal */}
      {receivingAccount && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 dark:bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="relative w-full max-w-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 sm:p-6 shadow-2xl">
            <button
              onClick={() => setReceivingAccount(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-800 dark:hover:text-white p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <h2 className="text-base font-bold text-slate-900 dark:text-white mb-1">Receive Money</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
              Add funds to <strong>{receivingAccount.bankName}</strong> • Current: <strong className="text-emerald-600 dark:text-emerald-400">{formatCurrency(receivingAccount.balance)}</strong>
            </p>

            <form onSubmit={handleReceiveSubmit} className="space-y-3.5">
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Amount (₹) <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-2.5 text-slate-400 font-bold text-sm">₹</span>
                    <input
                      type="number"
                      required
                      autoFocus
                      min={1}
                      value={receiveAmount}
                      onChange={(e) => setReceiveAmount(e.target.value === '' ? '' : Number(e.target.value))}
                      placeholder="15000"
                      className="w-full pl-7 pr-2.5 py-2 bg-slate-50 dark:bg-slate-800 border border-emerald-500 rounded-xl text-sm font-bold text-slate-900 dark:text-white focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Date <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="date"
                    required
                    value={receiveDate}
                    onChange={(e) => setReceiveDate(e.target.value)}
                    className="w-full px-2.5 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Received From (Kisne Diya) <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={receivedFrom}
                  onChange={(e) => setReceivedFrom(e.target.value)}
                  placeholder="e.g. Salary, Ramesh, Client, Cash Deposit"
                  className="w-full px-3.5 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Note (Optional)
                </label>
                <input
                  type="text"
                  value={receiveNote}
                  onChange={(e) => setReceiveNote(e.target.value)}
                  placeholder="e.g. UPI transfer, Bonus"
                  className="w-full px-3.5 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              {parseNumber(receiveAmount) > 0 && (
                <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200/70 dark:border-emerald-800/40 text-xs">
                  <span className="text-emerald-700 dark:text-emerald-300 font-semibold">
                    Adding: <strong>+{formatCurrency(parseNumber(receiveAmount))}</strong>
                  </span>
                  <span className="text-slate-600 dark:text-slate-300 font-semibold">
                    New Balance: <strong>{formatCurrency(receivingAccount.balance + parseNumber(receiveAmount))}</strong>
                  </span>
                </div>
              )}

              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setReceivingAccount(null)}
                  className="px-4 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 text-xs font-semibold rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl transition shadow-sm cursor-pointer flex items-center gap-1"
                >
                  <ArrowDownLeft className="w-3.5 h-3.5" />
                  <span>Add to Balance</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
