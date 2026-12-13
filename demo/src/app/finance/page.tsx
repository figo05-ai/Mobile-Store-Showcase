'use client';

import React, { useState, useMemo } from 'react';
import { useStore } from '@/context/StoreContext';
import {
  Landmark,
  Wallet,
  Building,
  ArrowRightLeft,
  MinusCircle,
  TrendingUp,
  Receipt,
  Search,
  CheckCircle2,
  AlertCircle,
  FileText,
  Plus,
} from 'lucide-react';
import { Card, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { formatCurrency, formatDateTime } from '@/utils/formatters';

export default function FinancePage() {
  const { state, transferTreasuryFunds, logExpense } = useStore();

  const [isTransferModalOpen, setIsTransferModalOpen] = useState(false);
  const [isExpenseModalOpen, setIsExpenseModalOpen] = useState(false);

  // Transfer Form State
  const [fromTreasuryId, setFromTreasuryId] = useState('treasury-drawer-1');
  const [toTreasuryId, setToTreasuryId] = useState('treasury-safe-main');
  const [transferAmount, setTransferAmount] = useState('3000');
  const [transferNotes, setTransferNotes] = useState('توريد سيولة فائضة من درج الكاشير إلى الخزينة المركزية');
  const [transferError, setTransferError] = useState('');

  // Expense Form State
  const [expenseCategory, setExpenseCategory] = useState('ضيافة وبوفيه ونظافة');
  const [expenseAmount, setExpenseAmount] = useState('250');
  const [expenseTreasuryId, setExpenseTreasuryId] = useState('treasury-drawer-1');
  const [expenseDescription, setExpenseDescription] = useState('شراء مستلزمات ضيافة وبوفيه للفرع');
  const [expenseError, setExpenseError] = useState('');

  // Transactions Filter
  const [selectedTreasuryFilter, setSelectedTreasuryFilter] = useState('all');

  const totalLiquidAssets = useMemo(() => {
    return state.treasuries.reduce((sum, t) => sum + t.balance, 0);
  }, [state.treasuries]);

  const filteredTransactions = useMemo(() => {
    return state.treasuryTransactions.filter((tx) => {
      return (
        selectedTreasuryFilter === 'all' || tx.treasury_id === selectedTreasuryFilter
      );
    });
  }, [state.treasuryTransactions, selectedTreasuryFilter]);

  const handleTransferSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setTransferError('');
    try {
      const amt = parseFloat(transferAmount) || 0;
      transferTreasuryFunds(fromTreasuryId, toTreasuryId, amt, transferNotes);
      setIsTransferModalOpen(false);
      setTransferAmount('');
    } catch (err: unknown) {
      setTransferError(err instanceof Error ? err.message : 'فشل تنفيذ التحويل.');
    }
  };

  const handleExpenseSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setExpenseError('');
    try {
      const amt = parseFloat(expenseAmount) || 0;
      const t = state.treasuries.find((tr) => tr.id === expenseTreasuryId);
      logExpense(expenseCategory, amt, expenseTreasuryId, expenseDescription);
      setIsExpenseModalOpen(false);
      setExpenseAmount('');
    } catch (err: unknown) {
      setExpenseError(err instanceof Error ? err.message : 'فشل تسجيل المصروف.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Title & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-800">
        <div>
          <h1 className="text-2xl font-black text-white flex items-center gap-2.5">
            <Landmark className="w-6 h-6 text-cyan-400" />
            <span>الخزائن المالية والحسابات (Treasuries & Finance)</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            إدارة النقدية متعددة الصناديق: درج الكاشير، الخزينة الرئيسية، وحسابات البنك.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            size="md"
            onClick={() => setIsTransferModalOpen(true)}
            className="gap-2 shrink-0"
          >
            <ArrowRightLeft className="w-4 h-4 text-cyan-400" />
            <span>تحويل بين الخزائن</span>
          </Button>

          <Button
            variant="secondary"
            size="md"
            onClick={() => setIsExpenseModalOpen(true)}
            className="gap-2 shrink-0"
          >
            <MinusCircle className="w-4 h-4 text-rose-400" />
            <span>تسجيل مصروف</span>
          </Button>
        </div>
      </div>

      {/* Total Liquidity & Treasuries Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* Total Liquidity */}
        <Card className="border-cyan-900/40 bg-gradient-to-br from-slate-900 via-slate-900 to-cyan-950/30">
          <span className="text-xs font-semibold text-slate-400 block">إجمالي السيولة المالية</span>
          <div className="text-2xl font-black text-white font-mono mt-2">
            {formatCurrency(totalLiquidAssets)}
          </div>
          <span className="text-[11px] text-cyan-400 mt-1 block">
            موزعة على {state.treasuries.length} خزائن وحسابات
          </span>
        </Card>

        {/* Treasury 1: Shop Drawer */}
        {state.treasuries.map((treasury) => {
          const isDrawer = treasury.type === 'cash_drawer';
          const isSafe = treasury.type === 'main_safe';
          const isBank = treasury.type === 'bank_account';

          return (
            <Card
              key={treasury.id}
              hoverEffect
              className={`space-y-3 ${
                isDrawer
                  ? 'border-emerald-900/40'
                  : isSafe
                  ? 'border-amber-900/40'
                  : 'border-cyan-900/40'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-300 truncate">
                  {treasury.name.split('(')[0]}
                </span>
                <div
                  className={`p-1.5 rounded-lg border ${
                    isDrawer
                      ? 'bg-emerald-950 text-emerald-400 border-emerald-800'
                      : isSafe
                      ? 'bg-amber-950 text-amber-400 border-amber-800'
                      : 'bg-cyan-950 text-cyan-400 border-cyan-800'
                  }`}
                >
                  {isDrawer ? (
                    <Wallet className="w-4 h-4" />
                  ) : isSafe ? (
                    <Building className="w-4 h-4" />
                  ) : (
                    <Landmark className="w-4 h-4" />
                  )}
                </div>
              </div>

              <div>
                <div className="text-xl font-black text-white font-mono">
                  {formatCurrency(treasury.balance)}
                </div>
                <span className="text-[10px] text-slate-500 font-mono block mt-0.5">
                  {treasury.type.toUpperCase()} | {treasury.currency}
                </span>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Transactions Ledger */}
      <Card className="border-slate-800 p-0 overflow-hidden">
        <div className="p-4 bg-slate-950 border-b border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="font-bold text-white text-sm">سجل حركات الخزينة والتحصيلات</h3>
            <p className="text-[11px] text-slate-400 mt-0.5">
              تدقيق فوري لكل إيداع وصرف وتحويل بنكي أو نقدي.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400">تصفية حسب الخزينة:</span>
            <select
              value={selectedTreasuryFilter}
              onChange={(e) => setSelectedTreasuryFilter(e.target.value)}
              className="bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1 text-xs text-slate-200"
            >
              <option value="all">كافة الخزائن ({state.treasuryTransactions.length})</option>
              {state.treasuries.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name.split('(')[0]}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-right text-xs">
            <thead>
              <tr className="bg-slate-950/60 border-b border-slate-800 text-slate-400">
                <th className="p-3.5 font-semibold">كود الحركة</th>
                <th className="p-3.5 font-semibold">الخزينة المستهدفة</th>
                <th className="p-3.5 font-semibold">نوع الحركة</th>
                <th className="p-3.5 font-semibold">المبلغ</th>
                <th className="p-3.5 font-semibold">البيان والوصف</th>
                <th className="p-3.5 font-semibold">التاريخ والوقت</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {filteredTransactions.map((tx) => {
                const isPositive = tx.type === 'deposit' || tx.type === 'transfer_in';

                return (
                  <tr key={tx.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="p-3.5 font-mono font-bold text-cyan-400">{tx.id}</td>
                    <td className="p-3.5 text-white font-medium">{tx.treasury_name}</td>
                    <td className="p-3.5">
                      <Badge
                        variant={
                          tx.type === 'deposit'
                            ? 'success'
                            : tx.type === 'withdrawal'
                            ? 'danger'
                            : tx.type === 'transfer_in'
                            ? 'info'
                            : 'warning'
                        }
                        size="sm"
                      >
                        {tx.type === 'deposit'
                          ? 'إيداع نقدي (+)'
                          : tx.type === 'withdrawal'
                          ? 'صرف نقدي (-)'
                          : tx.type === 'transfer_in'
                          ? 'تحويل وارد (+)'
                          : 'تحويل صادر (-)'}
                      </Badge>
                    </td>
                    <td
                      className={`p-3.5 font-mono font-bold text-sm ${
                        isPositive ? 'text-emerald-400' : 'text-rose-400'
                      }`}
                    >
                      {isPositive ? '+' : '-'} {formatCurrency(tx.amount)}
                    </td>
                    <td className="p-3.5 text-slate-300 max-w-xs">{tx.description}</td>
                    <td className="p-3.5 font-mono text-[11px] text-slate-500">
                      {tx.created_at}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Internal Transfer Modal */}
      <Modal
        isOpen={isTransferModalOpen}
        onClose={() => setIsTransferModalOpen(false)}
        title="تحويل أموال بين الخزائن والحسابات"
        subtitle="تسوية وتحويل السيولة النقدية مع التحديث المزدوج الفوري"
        maxWidth="md"
      >
        <form onSubmit={handleTransferSubmit} className="space-y-4">
          {transferError && (
            <div className="p-3 bg-rose-950/60 border border-rose-800 rounded-xl text-xs text-rose-300">
              {transferError}
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">من خزينة:</label>
              <select
                value={fromTreasuryId}
                onChange={(e) => setFromTreasuryId(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-xs text-slate-200"
              >
                {state.treasuries.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name.split('(')[0]} (رصيد: {t.balance} ج.م)
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">إلى خزينة:</label>
              <select
                value={toTreasuryId}
                onChange={(e) => setToTreasuryId(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-xs text-slate-200"
              >
                {state.treasuries.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name.split('(')[0]} (رصيد: {t.balance} ج.م)
                  </option>
                ))}
              </select>
            </div>
          </div>

          <Input
            label="مبلغ التحويل (ج.م) *"
            type="number"
            min="1"
            value={transferAmount}
            onChange={(e) => setTransferAmount(e.target.value)}
            required
            className="font-mono text-base font-bold text-cyan-400"
          />

          <Input
            label="ملاحظات التحويل والسبب"
            value={transferNotes}
            onChange={(e) => setTransferNotes(e.target.value)}
          />

          <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
            <Button
              type="button"
              variant="secondary"
              size="md"
              onClick={() => setIsTransferModalOpen(false)}
            >
              إلغاء
            </Button>
            <Button type="submit" variant="primary" size="md">
              تأكيد التحويل المزدوج
            </Button>
          </div>
        </form>
      </Modal>

      {/* Log Expense Modal */}
      <Modal
        isOpen={isExpenseModalOpen}
        onClose={() => setIsExpenseModalOpen(false)}
        title="تسجيل مصروف تشغيلي (Store Expense)"
        subtitle="صرف من الخزينة أو درج الكاشير مع التأثير الفوري على حساب الأرباح"
        maxWidth="md"
      >
        <form onSubmit={handleExpenseSubmit} className="space-y-4">
          {expenseError && (
            <div className="p-3 bg-rose-950/60 border border-rose-800 rounded-xl text-xs text-rose-300">
              {expenseError}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">بند المصروف</label>
            <select
              value={expenseCategory}
              onChange={(e) => setExpenseCategory(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-xs text-slate-200"
            >
              <option value="ضيافة وبوفيه ونظافة">ضيافة وبوفيه ومستلزمات نظافة</option>
              <option value="كهرباء ومرافق عامة">كهرباء وإنترنت ومرافق</option>
              <option value="أدوات مكتبية ومطبوعات">أدوات مكتبية وبكر فواتير حراري</option>
              <option value="صيانة دورية للمحل">صيانة دورية وتجهيزات المحل</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">الخزينة المسدد منها</label>
              <select
                value={expenseTreasuryId}
                onChange={(e) => setExpenseTreasuryId(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-xs text-slate-200"
              >
                {state.treasuries.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name.split('(')[0]} ({t.balance} ج.م)
                  </option>
                ))}
              </select>
            </div>

            <Input
              label="المبلغ (ج.م) *"
              type="number"
              min="1"
              value={expenseAmount}
              onChange={(e) => setExpenseAmount(e.target.value)}
              required
              className="font-mono text-base font-bold text-rose-400"
            />
          </div>

          <Input
            label="البيان والتفاصيل"
            value={expenseDescription}
            onChange={(e) => setExpenseDescription(e.target.value)}
            required
          />

          <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
            <Button
              type="button"
              variant="secondary"
              size="md"
              onClick={() => setIsExpenseModalOpen(false)}
            >
              إلغاء
            </Button>
            <Button type="submit" variant="danger" size="md">
              خصم المصروف وحفظ
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
