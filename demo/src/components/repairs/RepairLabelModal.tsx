'use client';

import React from 'react';
import { RepairOrder } from '@/types/store';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Printer, QrCode, Barcode } from 'lucide-react';
import { formatCurrency } from '@/utils/formatters';

interface RepairLabelModalProps {
  order: RepairOrder;
  isOpen: boolean;
  onClose: () => void;
}

export function RepairLabelModal({ order, isOpen, onClose }: RepairLabelModalProps) {
  const handlePrint = () => {
    window.print();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="ملصق فحص الصيانة الحراري (40x25mm ESC/POS Sticker)"
      subtitle={`أمر صيانة رقم ${order.ticket_number}`}
      maxWidth="sm"
    >
      <div className="space-y-4">
        <div className="flex items-center justify-between bg-slate-950 p-2.5 rounded-xl border border-slate-800 no-print">
          <span className="text-xs text-slate-400">ملصق صينية فك الجهاز</span>
          <Button variant="primary" size="sm" onClick={handlePrint} className="gap-1.5 text-xs">
            <Printer className="w-3.5 h-3.5" />
            <span>طباعة الملصق</span>
          </Button>
        </div>

        {/* 40x25mm Thermal Label Simulation */}
        <div className="flex justify-center bg-slate-950/80 p-4 rounded-xl border border-slate-800">
          <div className="w-[60mm] bg-white text-slate-900 p-3 rounded shadow-md text-right font-mono printable-area border border-slate-300 space-y-1.5">
            <div className="flex items-center justify-between border-b border-black pb-1">
              <span className="font-black text-xs">MOBILE STORE LAB</span>
              <span className="text-[10px] font-bold">{order.ticket_number}</span>
            </div>

            {/* Simulated Barcode */}
            <div className="text-center py-1 bg-slate-50 border border-slate-200 rounded">
              <div className="flex justify-center items-center h-8 gap-[1.5px] px-2 overflow-hidden">
                {/* Visual barcode stripes */}
                {Array.from({ length: 32 }).map((_, i) => (
                  <span
                    key={i}
                    className="bg-black h-full inline-block"
                    style={{ width: (i % 3 === 0 ? 3 : i % 2 === 0 ? 1 : 2) + 'px' }}
                  />
                ))}
              </div>
              <div className="text-[9px] font-bold tracking-widest mt-0.5">
                *{order.ticket_number}*
              </div>
            </div>

            <div className="text-[9px] space-y-0.5">
              <div>
                <strong className="font-bold">العميل:</strong> {order.customer_name} ({order.customer_phone})
              </div>
              <div>
                <strong className="font-bold">الجهاز:</strong> {order.device_model}
              </div>
              <div>
                <strong className="font-bold">العطل:</strong> {order.reported_defects}
              </div>
              <div>
                <strong className="font-bold">القفل:</strong> {order.passcode_or_pattern}
              </div>
              <div className="flex justify-between border-t border-dashed border-slate-400 pt-1 font-bold">
                <span>العربون: {formatCurrency(order.deposit_paid)}</span>
                <span>المتوقع: {order.expected_delivery_date}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
}
