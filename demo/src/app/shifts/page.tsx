'use client';

import React, { useState } from 'react';
import { useStore } from '@/context/StoreContext';
import {
  Clock,
  Coins,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  ArrowUpRight,
  ArrowDownLeft,
  Calendar,
  User,
  FileCheck,
  Building2,
  Plus,
} from 'lucide-react';
import { Card, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { formatCurrency, formatDateTime } from '@/utils/formatters';

export default function ShiftsPage() {
  const { state, selectedBranch, activeShift, openShift, closeShift } = useStore();

  const [isOpenShiftModalOpen, setIsOpenShiftModalOpen] = useState(false);
  const [isCloseShiftModalOpen, setIsCloseShiftModalOpen] = useState(false);

  // New Shift inputs
  const [newCashierName, setNewCashierName] = useState('أحمد كاشير (Ahmed)');
  const [newOpeningCash, setNewOpeningCash] = useState('1000');

  // Close Shift inputs
  const [actualCashCount, setActualCashCount] = useState<string>('');
  const [closingNotes, setClosingNotes] = useState('');

  // Handle Open Shift
  const handleOpenShiftSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const float = parseFloat(newOpeningCash) || 0;
    openShift(newCashierName.trim(), float);
    setIsOpenShiftModalOpen(false);
  };

  // Handle Close Shift
  const handleCloseShiftSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeShift) return;
    const actual = parseFloat(actualCashCount) || 0;
    closeShift(activeShift.id, actual, closingNotes);
    setIsCloseShiftModalOpen(false);
    setActualCashCount('');
    setClosingNotes('');
  };

  const numActual = parseFloat(actualCashCount) || 0;
  const expectedCash = activeShift?.expected_closing_cash || 0;
  const variance = numActual - expectedCash;

  return (
    <div className="space-y-6">
      {/* Page Title & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-800">
        <div>
          <h1 className="text-2xl font-black text-white flex items-center gap-2.5">
            <Clock className="w-6 h-6 text-cyan-400" />
            <span>ورديات الكاشير والمطابقة النقدية (Shift Reconciliation)</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            متابعة السيولة النقدية بدرج الكاشير، عهدة الافتتاح، وحساب العجز أو الزيادة آلياً.
          </p>
        </div>

        {!activeShift ? (
          <Button
            variant="primary"
            size="md"
            onClick={() => setIsOpenShiftModalOpen(true)}
            className="gap-2 shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>افتتاح وردية جديدة</span>
          </Button>
        ) : (
          <Button
            variant="gold"
            size="md"
            onClick={() => {
              setActualCashCount(activeShift.expected_closing_cash.toString());
              setIsCloseShiftModalOpen(true);
            }}
            className="gap-2 shrink-0"
          >
            <FileCheck className="w-4 h-4" />
            <span>مطابقة وإغلاق الوردية الحالية</span>
          </Button>
        )}
      </div>

      {/* Active Shift Dashboard */}
      {activeShift ? (
        <Card className="border-cyan-900/50 bg-gradient-to-br from-slate-900 via-slate-900 to-cyan-950/20 space-y-6 p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-800">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-cyan-950 rounded-2xl border border-cyan-800 text-cyan-400">
                <Coins className="w-6 h-6 animate-bounce" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-lg font-black text-white">
                    الوردية الجارية #{activeShift.shift_number}
                  </h2>
                  <Badge variant="success" size="sm">
                    مفتوحة ونشطة
                  </Badge>
                </div>
                <p className="text-xs text-slate-400 mt-0.5">
                  الكاشير المسؤول: <strong className="text-slate-200">{activeShift.cashier_name}</strong> | بدأت: {activeShift.opened_at}
                </p>
              </div>
            </div>

            <div className="text-left">
              <span className="text-xs text-slate-400 block">الرصيد النقدي المتوقع بالدرج الآن</span>
              <span className="text-2xl font-black text-amber-400 font-mono">
                {formatCurrency(activeShift.expected_closing_cash)}
              </span>
            </div>
          </div>

          {/* Mathematical Reconciliation Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Opening Float */}
            <div className="p-4 bg-slate-950/80 border border-slate-800 rounded-xl space-y-1">
              <span className="text-xs text-slate-400 font-medium">عهدة رصيد الافتتاح (+)</span>
              <div className="text-lg font-bold font-mono text-white">
                {formatCurrency(activeShift.opening_cash)}
              </div>
              <span className="text-[10px] text-slate-500">المبلغ الأولي بالدرج</span>
            </div>

            {/* Cash Sales */}
            <div className="p-4 bg-slate-950/80 border border-slate-800 rounded-xl space-y-1">
              <span className="text-xs text-slate-400 font-medium">المبيعات النقدية (+)</span>
              <div className="text-lg font-bold font-mono text-emerald-400">
                {formatCurrency(activeShift.cash_sales_total)}
              </div>
              <span className="text-[10px] text-slate-500">تحصيلات الكاشير النقدية</span>
            </div>

            {/* Repair Inflows */}
            <div className="p-4 bg-slate-950/80 border border-slate-800 rounded-xl space-y-1">
              <span className="text-xs text-slate-400 font-medium">عربونات وتحصيل الصيانة (+)</span>
              <div className="text-lg font-bold font-mono text-cyan-400">
                {formatCurrency(
                  activeShift.repair_deposits_total + activeShift.repair_collections_total
                )}
              </div>
              <span className="text-[10px] text-slate-500">عربونات: {activeShift.repair_deposits_total} ج.م</span>
            </div>

            {/* Cash Outflows / Expenses */}
            <div className="p-4 bg-slate-950/80 border border-slate-800 rounded-xl space-y-1">
              <span className="text-xs text-slate-400 font-medium">مصروفات مسددة من الدرج (-)</span>
              <div className="text-lg font-bold font-mono text-rose-400">
                {formatCurrency(activeShift.expenses_total)}
              </div>
              <span className="text-[10px] text-slate-500">ضيافة ومصروفات نثرية</span>
            </div>
          </div>

          {/* Visa sales note */}
          <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl flex items-center justify-between text-xs text-slate-400">
            <span>
              💡 مبيعات الفيزا / البطاقات الإلكترونية خلال الوردية:{' '}
              <strong className="text-cyan-400 font-mono">
                {formatCurrency(activeShift.card_sales_total)}
              </strong>
            </span>
            <span className="text-[11px] text-slate-500">
              (تودع مباشرة بحساب البنك ولا تدخل في العد النقدي للدرج)
            </span>
          </div>
        </Card>
      ) : (
        <Card className="border-slate-800 text-center py-12 space-y-4">
          <div className="p-4 bg-slate-900 rounded-full w-16 h-16 flex items-center justify-center mx-auto text-slate-500">
            <Clock className="w-8 h-8" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white">لا توجد وردية كاشير مفتوحة حالياً</h3>
            <p className="text-xs text-slate-400 max-w-md mx-auto mt-1">
              يجب افتتاح وردية جديدة وتحديد رصيد العهدة الأولي لتمكين عمليات البيع والتحصيل النقدي.
            </p>
          </div>
          <Button variant="primary" size="md" onClick={() => setIsOpenShiftModalOpen(true)}>
            افتتاح وردية الآن
          </Button>
        </Card>
      )}

      {/* Historical Shifts Table */}
      <Card className="border-slate-800 p-0 overflow-hidden">
        <div className="p-4 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
          <h3 className="font-bold text-white text-sm">سجل الورديات السابقة والمطابقات</h3>
          <span className="text-xs text-slate-400">تدقيق العجز والزيادة</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-right text-xs">
            <thead>
              <tr className="bg-slate-950/60 border-b border-slate-800 text-slate-400">
                <th className="p-3.5 font-semibold">رقم الوردية</th>
                <th className="p-3.5 font-semibold">الكاشير</th>
                <th className="p-3.5 font-semibold">الحالة</th>
                <th className="p-3.5 font-semibold">عهدة البداية</th>
                <th className="p-3.5 font-semibold">المبيعات النقدية</th>
                <th className="p-3.5 font-semibold">الرصيد المتوقع</th>
                <th className="p-3.5 font-semibold">العد الفعلي</th>
                <th className="p-3.5 font-semibold">الفارق (العجز/الزيادة)</th>
                <th className="p-3.5 font-semibold">الوقت</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {state.shifts.map((shift) => (
                <tr key={shift.id} className="hover:bg-slate-800/40 transition-colors">
                  <td className="p-3.5 font-mono font-bold text-cyan-400">
                    #{shift.shift_number}
                  </td>
                  <td className="p-3.5 text-white font-medium">{shift.cashier_name}</td>
                  <td className="p-3.5">
                    <Badge variant={shift.status === 'open' ? 'success' : 'default'} size="sm">
                      {shift.status === 'open' ? 'مفتوحة' : 'مغلقة'}
                    </Badge>
                  </td>
                  <td className="p-3.5 font-mono text-slate-400">
                    {formatCurrency(shift.opening_cash)}
                  </td>
                  <td className="p-3.5 font-mono text-emerald-400">
                    {formatCurrency(shift.cash_sales_total)}
                  </td>
                  <td className="p-3.5 font-mono text-slate-300">
                    {formatCurrency(shift.expected_closing_cash)}
                  </td>
                  <td className="p-3.5 font-mono font-bold text-white">
                    {shift.actual_closing_cash !== undefined
                      ? formatCurrency(shift.actual_closing_cash)
                      : '—'}
                  </td>
                  <td className="p-3.5 font-mono">
                    {shift.variance !== undefined ? (
                      shift.variance === 0 ? (
                        <Badge variant="success" size="sm">
                          متطابق (0)
                        </Badge>
                      ) : shift.variance < 0 ? (
                        <Badge variant="danger" size="sm">
                          عجز ({formatCurrency(shift.variance)})
                        </Badge>
                      ) : (
                        <Badge variant="warning" size="sm">
                          زيادة (+{formatCurrency(shift.variance)})
                        </Badge>
                      )
                    ) : (
                      <span className="text-slate-600">قيد التشغيل</span>
                    )}
                  </td>
                  <td className="p-3.5 text-[11px] text-slate-500 font-mono">
                    {shift.opened_at}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Open Shift Modal */}
      <Modal
        isOpen={isOpenShiftModalOpen}
        onClose={() => setIsOpenShiftModalOpen(false)}
        title="افتتاح وردية كاشير جديدة"
        subtitle="تسجيل عهدة بداية اليوم وتفعيل الصندوق"
        maxWidth="sm"
      >
        <form onSubmit={handleOpenShiftSubmit} className="space-y-4">
          <Input
            label="اسم الكاشير المسؤول"
            value={newCashierName}
            onChange={(e) => setNewCashierName(e.target.value)}
            required
          />

          <Input
            label="مبلغ عهدة الافتتاح بالدرج (ج.م)"
            type="number"
            min="0"
            value={newOpeningCash}
            onChange={(e) => setNewOpeningCash(e.target.value)}
            required
            className="font-mono text-lg font-bold text-emerald-400"
          />

          <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
            <Button
              type="button"
              variant="secondary"
              size="md"
              onClick={() => setIsOpenShiftModalOpen(false)}
            >
              إلغاء
            </Button>
            <Button type="submit" variant="primary" size="md">
              تأكيد الافتتاح
            </Button>
          </div>
        </form>
      </Modal>

      {/* Close Shift Reconciliation Modal */}
      <Modal
        isOpen={isCloseShiftModalOpen}
        onClose={() => setIsCloseShiftModalOpen(false)}
        title="إغلاق ومطابقة الوردية النقدية (Shift Settlement)"
        subtitle="جرد النقدية بالدرج واحتساب العجز أو الزيادة"
        maxWidth="md"
      >
        <form onSubmit={handleCloseShiftSubmit} className="space-y-4">
          {/* Summary Box */}
          <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl space-y-2 text-xs">
            <div className="flex justify-between text-slate-400">
              <span>رقم الوردية:</span>
              <span className="font-bold text-white">#{activeShift?.shift_number}</span>
            </div>
            <div className="flex justify-between text-slate-400">
              <span>الكاشير:</span>
              <span className="font-bold text-white">{activeShift?.cashier_name}</span>
            </div>
            <div className="flex justify-between text-slate-300 font-bold pt-1 border-t border-slate-800">
              <span>الرصيد النقدي المتوقع رياضياً:</span>
              <span className="font-mono text-cyan-400 text-sm">
                {formatCurrency(expectedCash)}
              </span>
            </div>
          </div>

          <Input
            label="المبلغ النقدي الفعلي بالدرج بعد العد (ج.م) *"
            type="number"
            value={actualCashCount}
            onChange={(e) => setActualCashCount(e.target.value)}
            required
            autoFocus
            className="font-mono text-lg font-bold text-amber-400"
            helperText="يمكنك إدخال مبلغ أقل أو أكثر لتجربة تدقيق العجز أو الزيادة"
          />

          {/* Real-time Variance Badge */}
          {actualCashCount && (
            <div
              className={`p-3 rounded-xl border text-xs text-center font-bold ${
                variance === 0
                  ? 'bg-emerald-950/60 border-emerald-500 text-emerald-400'
                  : variance < 0
                  ? 'bg-rose-950/60 border-rose-500 text-rose-400'
                  : 'bg-amber-950/60 border-amber-500 text-amber-400'
              }`}
            >
              {variance === 0
                ? '✅ الرصيد متطابق تماماً بدون أي عجز أو زيادة (Variance: 0 EGP)'
                : variance < 0
                ? `⚠️ يوجد عجز نقدي في العهدة بمقدار: ${formatCurrency(Math.abs(variance))}`
                : `ℹ️ توجد زيادة نقدية في العهدة بمقدار: +${formatCurrency(variance)}`}
            </div>
          )}

          <Input
            label="ملاحظات الإغلاق والتسوية"
            placeholder="مثال: مطابقة كاملة لوردية الصباح بدون معلقات"
            value={closingNotes}
            onChange={(e) => setClosingNotes(e.target.value)}
          />

          <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
            <Button
              type="button"
              variant="secondary"
              size="md"
              onClick={() => setIsCloseShiftModalOpen(false)}
            >
              إلغاء
            </Button>
            <Button type="submit" variant="gold" size="md" className="gap-1.5 font-bold">
              <CheckCircle2 className="w-4 h-4" />
              <span>تأكيد الإغلاق والترحيل</span>
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
