'use client';

import React, { useState, useEffect } from 'react';
import { useStore } from '@/context/StoreContext';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Badge } from '../ui/Badge';
import { PaymentMethod, Sale } from '@/types/store';
import { formatCurrency } from '@/utils/formatters';
import {
  Banknote,
  CreditCard,
  Split,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Smartphone,
} from 'lucide-react';

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (sale: Sale) => void;
}

export function CheckoutModal({ isOpen, onClose, onSuccess }: CheckoutModalProps) {
  const { state, cartSubtotal, completeCheckout } = useStore();

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cash');
  const [cashGiven, setCashGiven] = useState<string>('');
  const [cardPaid, setCardPaid] = useState<string>('');
  const [tradeInAmount, setTradeInAmount] = useState<string>('0');
  const [tradeInDesc, setTradeInDesc] = useState<string>('');
  const [discountAmount, setDiscountAmount] = useState<string>('0');
  const [customerId, setCustomerId] = useState<string>('cnt-01');
  const [idempotencyKey, setIdempotencyKey] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Generate unique idempotency key when modal opens
  useEffect(() => {
    if (isOpen) {
      const uuid = 'idem-' + Math.random().toString(36).substring(2, 9) + '-' + Date.now();
      // eslint-disable-next-line react-hooks/set-state-in-effect -- opening the dialog creates a fresh key and resets payment state
      setIdempotencyKey(uuid);
      setErrorMessage('');
      setIsSubmitting(false);

      // Default cash given to exact amount
      const tradeIn = parseFloat(tradeInAmount) || 0;
      const disc = parseFloat(discountAmount) || 0;
      const net = Math.max(0, cartSubtotal - tradeIn - disc);
      setCashGiven(net.toString());
      setCardPaid('0');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- reset on open or subtotal change only; user-entered trade-in/discount must not reset the form
  }, [isOpen, cartSubtotal]);

  const numTradeIn = parseFloat(tradeInAmount) || 0;
  const numDiscount = parseFloat(discountAmount) || 0;
  const netPayable = Math.max(0, cartSubtotal - numTradeIn - numDiscount);

  // Update payment amounts when method switches
  const handleMethodChange = (method: PaymentMethod) => {
    setPaymentMethod(method);
    if (method === 'cash') {
      setCashGiven(netPayable.toString());
      setCardPaid('0');
    } else if (method === 'card') {
      setCashGiven('0');
      setCardPaid(netPayable.toString());
    } else if (method === 'split') {
      const half = Math.round(netPayable / 2);
      setCashGiven(half.toString());
      setCardPaid((netPayable - half).toString());
    }
  };

  const numCash = parseFloat(cashGiven) || 0;
  const numCard = parseFloat(cardPaid) || 0;
  const totalPaid = numCash + numCard;
  const changeAmount = Math.max(0, numCash - (netPayable - numCard));
  const isCovered = totalPaid >= netPayable;

  const handleCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isCovered) {
      setErrorMessage(`المبلغ المدفوع (${totalPaid} ج.م) أقل من المطلوب (${netPayable} ج.م).`);
      return;
    }

    try {
      setIsSubmitting(true);
      const selectedContact = state.contacts.find((c) => c.id === customerId);

      const sale = completeCheckout({
        paymentMethod,
        cashPaid: numCash,
        cardPaid: numCard,
        tradeInAmount: numTradeIn,
        tradeInDescription: tradeInDesc,
        discountAmount: numDiscount,
        customerId,
        customerName: selectedContact?.name || 'عميل نقدي سريع',
        idempotencyKey,
      });

      onSuccess(sale);
      onClose();
    } catch (err: unknown) {
      setIsSubmitting(false);
      setErrorMessage(err instanceof Error ? err.message : 'حدث خطأ أثناء إتمام عملية البيع.');
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="إتمام عملية الدفع وإصدار الفاتورة"
      subtitle="محاكاة بوابة الدفع والتحقق من العهدة النقدية"
      maxWidth="lg"
    >
      <form onSubmit={handleCheckout} className="space-y-4">
        {/* Error message */}
        {errorMessage && (
          <div className="p-3 bg-rose-950/60 border border-rose-800 rounded-xl text-xs text-rose-300 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Customer & Trade-in */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 bg-slate-950/60 border border-slate-800 rounded-xl">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">جهة التعامل (العميل)</label>
            <select
              value={customerId}
              onChange={(e) => setCustomerId(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:ring-1 focus:ring-cyan-500"
            >
              {state.contacts
                .filter((c) => c.type === 'customer')
                .map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.phone})
                  </option>
                ))}
            </select>
          </div>

          <div>
            <Input
              label="خصم جهاز مبادلة (Trade-In EGP)"
              type="number"
              min="0"
              value={tradeInAmount}
              onChange={(e) => setTradeInAmount(e.target.value)}
              placeholder="0"
            />
          </div>
        </div>

        {/* Payment Methods Tabs */}
        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-2">طريقة الدفع</label>
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => handleMethodChange('cash')}
              className={`p-3 rounded-xl border flex flex-col items-center gap-1.5 transition-all text-xs font-bold ${
                paymentMethod === 'cash'
                  ? 'bg-emerald-950/40 border-emerald-500 text-emerald-400 shadow-lg shadow-emerald-950/30'
                  : 'bg-slate-950/40 border-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              <Banknote className="w-5 h-5" />
              <span>نقدي بالدرج (Cash)</span>
            </button>

            <button
              type="button"
              onClick={() => handleMethodChange('card')}
              className={`p-3 rounded-xl border flex flex-col items-center gap-1.5 transition-all text-xs font-bold ${
                paymentMethod === 'card'
                  ? 'bg-cyan-950/40 border-cyan-500 text-cyan-400 shadow-lg shadow-cyan-950/30'
                  : 'bg-slate-950/40 border-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              <CreditCard className="w-5 h-5" />
              <span>فيزا / شبكة (POS Card)</span>
            </button>

            <button
              type="button"
              onClick={() => handleMethodChange('split')}
              className={`p-3 rounded-xl border flex flex-col items-center gap-1.5 transition-all text-xs font-bold ${
                paymentMethod === 'split'
                  ? 'bg-amber-950/40 border-amber-500 text-amber-400 shadow-lg shadow-amber-950/30'
                  : 'bg-slate-950/40 border-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              <Split className="w-5 h-5" />
              <span>دفع مختلط (Split)</span>
            </button>
          </div>
        </div>

        {/* Payment Inputs based on selected method */}
        <div className="p-4 bg-slate-950/80 border border-slate-800 rounded-xl space-y-3">
          {paymentMethod === 'cash' && (
            <div>
              <Input
                label="المبلغ النقدي المستلم من العميل (ج.م)"
                type="number"
                min={netPayable}
                value={cashGiven}
                onChange={(e) => setCashGiven(e.target.value)}
                autoFocus
                className="text-lg font-mono font-bold text-emerald-400"
              />
              {/* Quick Cash Buttons */}
              <div className="flex flex-wrap gap-1.5 mt-2">
                {[netPayable, Math.ceil(netPayable / 100) * 100, Math.ceil(netPayable / 500) * 500, Math.ceil(netPayable / 1000) * 1000].filter((v, i, a) => a.indexOf(v) === i).map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => setCashGiven(amt.toString())}
                    className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded text-[11px] font-mono font-bold"
                  >
                    {formatCurrency(amt)}
                  </button>
                ))}
              </div>
            </div>
          )}

          {paymentMethod === 'card' && (
            <div className="text-xs space-y-1.5">
              <div className="flex justify-between text-slate-300">
                <span>المبلغ المخصوم من ماكينة الفيزا:</span>
                <span className="font-mono font-bold text-cyan-400 text-base">{formatCurrency(netPayable)}</span>
              </div>
              <p className="text-[11px] text-slate-400">
                سيتم ترحيل المبلغ إلكترونياً إلى حساب البنك الأهلي المصري المرتبط بنقاط البيع.
              </p>
            </div>
          )}

          {paymentMethod === 'split' && (
            <div className="grid grid-cols-2 gap-3">
              <Input
                label="المدفوع نقداً بالدرج (ج.م)"
                type="number"
                value={cashGiven}
                onChange={(e) => {
                  const val = parseFloat(e.target.value) || 0;
                  setCashGiven(e.target.value);
                  setCardPaid(Math.max(0, netPayable - val).toString());
                }}
                className="font-mono font-bold text-emerald-400"
              />
              <Input
                label="المدفوع بالفيزا / الشبكة (ج.م)"
                type="number"
                value={cardPaid}
                onChange={(e) => {
                  const val = parseFloat(e.target.value) || 0;
                  setCardPaid(e.target.value);
                  setCashGiven(Math.max(0, netPayable - val).toString());
                }}
                className="font-mono font-bold text-cyan-400"
              />
            </div>
          )}
        </div>

        {/* Calculations Summary Box */}
        <div className="p-3 bg-slate-900 border border-slate-700/80 rounded-xl space-y-1.5 text-xs">
          <div className="flex justify-between text-slate-400">
            <span>المجموع الفرعي للسلة:</span>
            <span className="font-mono">{formatCurrency(cartSubtotal)}</span>
          </div>
          {numTradeIn > 0 && (
            <div className="flex justify-between text-slate-400">
              <span>خصم استبدال جهاز:</span>
              <span className="font-mono text-amber-400">- {formatCurrency(numTradeIn)}</span>
            </div>
          )}
          <div className="flex justify-between text-sm font-bold text-white pt-1 border-t border-slate-800">
            <span>صافي المستحق النهائي:</span>
            <span className="font-mono text-cyan-400 text-base">{formatCurrency(netPayable)}</span>
          </div>
          <div className="flex justify-between text-xs pt-1 border-t border-slate-800 font-bold">
            <span className="text-slate-300">المتبقي للعميل (الفكة):</span>
            <span className={`font-mono text-sm ${changeAmount > 0 ? 'text-amber-400' : 'text-slate-400'}`}>
              {formatCurrency(changeAmount)}
            </span>
          </div>
        </div>

        {/* Idempotency Demonstration Flag */}
        <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono px-1">
          <span className="flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" />
            <span>Idempotency Key: {idempotencyKey.substring(0, 18)}...</span>
          </span>
          <span className="text-emerald-400">Anti-Duplicate Protected</span>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-800">
          <Button type="button" variant="secondary" size="md" onClick={onClose} disabled={isSubmitting}>
            إلغاء
          </Button>
          <Button
            type="submit"
            variant="primary"
            size="lg"
            isLoading={isSubmitting}
            disabled={!isCovered || isSubmitting}
            className="gap-2 px-6"
          >
            <CheckCircle2 className="w-5 h-5" />
            <span>تأكيد وطباعة الفاتورة</span>
          </Button>
        </div>
      </form>
    </Modal>
  );
}
