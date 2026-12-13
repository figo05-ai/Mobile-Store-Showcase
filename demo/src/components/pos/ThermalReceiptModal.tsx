'use client';

import React from 'react';
import { Sale } from '@/types/store';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Printer, Check, QrCode } from 'lucide-react';
import { formatCurrency } from '@/utils/formatters';

interface ThermalReceiptModalProps {
  sale: Sale;
  isOpen: boolean;
  onClose: () => void;
}

export function ThermalReceiptModal({ sale, isOpen, onClose }: ThermalReceiptModalProps) {
  const handlePrint = () => {
    window.print();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="معاينة إيصال الكاشير الحراري (80mm Thermal Receipt)"
      subtitle={`فاتورة مبيعات رقم ${sale.invoice_number}`}
      maxWidth="md"
    >
      <div className="space-y-4">
        {/* Actions Bar */}
        <div className="flex items-center justify-between bg-slate-950 p-2.5 rounded-xl border border-slate-800 no-print">
          <span className="text-xs text-slate-400 font-medium">
            محاكاة طابعة الإيصالات الحرارية ESC/POS
          </span>
          <Button variant="primary" size="sm" onClick={handlePrint} className="gap-1.5 text-xs">
            <Printer className="w-3.5 h-3.5" />
            <span>طباعة الإيصال (Print)</span>
          </Button>
        </div>

        {/* 80mm Receipt Body */}
        <div className="flex justify-center bg-slate-950/80 p-3 rounded-xl border border-slate-800">
          <div className="thermal-receipt printable-area p-5 text-slate-900 bg-white rounded shadow-md text-xs space-y-3 font-mono">
            {/* Header */}
            <div className="text-center space-y-1 border-b border-dashed border-slate-400 pb-3">
              <h1 className="text-base font-black tracking-tight text-black">
                MOBILE STORE — موبايل ستور
              </h1>
              <p className="text-[10px] text-slate-700">الفرع: {sale.branch_id === 'branch-1' ? 'وسط البلد - القاهرة' : 'المهندسين - الجيزة'}</p>
              <p className="text-[10px] text-slate-600">س.ت: 4920192 | ب.ض: 582-901-321</p>
              <p className="text-[10px] text-slate-600">هاتف المبيعات: 02-23910000</p>
              <div className="inline-block bg-amber-100 text-amber-900 border border-amber-300 font-sans text-[9px] font-bold px-2 py-0.5 rounded mt-1">
                ⚠️ نسخة تجريبية — DEMO RECEIPT (NOT REAL)
              </div>
            </div>

            {/* Invoice Info */}
            <div className="text-[11px] space-y-0.5 border-b border-dashed border-slate-400 pb-2">
              <div className="flex justify-between">
                <span>رقم الفاتورة:</span>
                <span className="font-bold">{sale.invoice_number}</span>
              </div>
              <div className="flex justify-between">
                <span>التاريخ والوقت:</span>
                <span>{sale.created_at}</span>
              </div>
              <div className="flex justify-between">
                <span>الكاشير:</span>
                <span>{sale.cashier_name}</span>
              </div>
              <div className="flex justify-between">
                <span>العميل:</span>
                <span>{sale.customer_name}</span>
              </div>
            </div>

            {/* Line Items */}
            <div className="border-b border-dashed border-slate-400 pb-2">
              <table className="w-full text-right text-[10px]">
                <thead>
                  <tr className="border-b border-slate-300">
                    <th className="pb-1 text-right">الصنف</th>
                    <th className="pb-1 text-center">الكمية</th>
                    <th className="pb-1 text-left">السعر</th>
                    <th className="pb-1 text-left">الإجمالي</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {sale.items.map((item, idx) => (
                    <tr key={idx} className="align-top">
                      <td className="py-1">
                        <div className="font-bold">{item.product_name}</div>
                        {item.imei_number && (
                          <div className="text-[9px] text-slate-600 font-mono">
                            IMEI: {item.imei_number}
                          </div>
                        )}
                      </td>
                      <td className="py-1 text-center font-bold">{item.quantity}</td>
                      <td className="py-1 text-left">{item.unit_price}</td>
                      <td className="py-1 text-left font-bold">{item.subtotal}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Totals */}
            <div className="text-[11px] space-y-1 border-b border-dashed border-slate-400 pb-2 font-bold">
              <div className="flex justify-between font-normal">
                <span>المجموع الفرعي:</span>
                <span>{formatCurrency(sale.subtotal)}</span>
              </div>

              {sale.trade_in_amount > 0 && (
                <div className="flex justify-between text-slate-700 font-normal">
                  <span>خصم جهاز مبادلة:</span>
                  <span>- {formatCurrency(sale.trade_in_amount)}</span>
                </div>
              )}

              {sale.discount_amount > 0 && (
                <div className="flex justify-between text-slate-700 font-normal">
                  <span>خصم خاص / مدير:</span>
                  <span>- {formatCurrency(sale.discount_amount)}</span>
                </div>
              )}

              <div className="flex justify-between text-sm font-black pt-1 border-t border-slate-300">
                <span>صافي المستحق:</span>
                <span>{formatCurrency(sale.total_amount)}</span>
              </div>
            </div>

            {/* Payment Details */}
            <div className="text-[10px] space-y-0.5 border-b border-dashed border-slate-400 pb-2">
              <div className="flex justify-between">
                <span>طريقة الدفع:</span>
                <span className="font-bold">
                  {sale.payment_method === 'cash'
                    ? 'نقدي (Cash)'
                    : sale.payment_method === 'card'
                    ? 'بطاقة بنكية / فيزا (Card)'
                    : 'دفع مختلط (Split: Cash + Card)'}
                </span>
              </div>
              {sale.cash_paid > 0 && (
                <div className="flex justify-between">
                  <span>المدفوع نقداً:</span>
                  <span>{formatCurrency(sale.cash_paid)}</span>
                </div>
              )}
              {sale.card_paid > 0 && (
                <div className="flex justify-between">
                  <span>المدفوع بالبطاقة:</span>
                  <span>{formatCurrency(sale.card_paid)}</span>
                </div>
              )}
              {sale.change_amount > 0 && (
                <div className="flex justify-between font-bold">
                  <span>المتبقي للعميل (الفكة):</span>
                  <span>{formatCurrency(sale.change_amount)}</span>
                </div>
              )}
            </div>

            {/* Barcode & Return Policy Footer */}
            <div className="text-center pt-1 space-y-2">
              <div className="flex justify-center py-1">
                <div className="w-20 h-20 bg-slate-100 p-1 border border-slate-300 rounded flex flex-col items-center justify-center">
                  <QrCode className="w-14 h-14 text-slate-900" />
                  <span className="text-[8px] font-mono mt-0.5">ZATCA/ETA QR</span>
                </div>
              </div>
              <p className="text-[9px] text-slate-600 leading-tight">
                * تطبق الشروط والأحكام: الاسترجاع والاستبدال خلال 14 يوماً من تاريخ الشراء بشرط سلامة العلبة والفاتورة الأصلية.
              </p>
              <p className="text-[9px] font-bold text-slate-800">
                شكراً لثقتكم في موبايل ستور! نتمنى لكم يوماً سعيداً.
              </p>
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
}
