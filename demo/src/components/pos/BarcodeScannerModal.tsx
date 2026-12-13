'use client';

import React, { useState } from 'react';
import { useStore } from '@/context/StoreContext';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Barcode, Scan, Smartphone, Headphones, Wrench, CheckCircle } from 'lucide-react';
import { soundEffects } from '@/utils/audio';

interface BarcodeScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onScanBarcode: (barcode: string) => void;
}

export function BarcodeScannerModal({
  isOpen,
  onClose,
  onScanBarcode,
}: BarcodeScannerModalProps) {
  const [manualBarcode, setManualBarcode] = useState('');
  const { state } = useStore();

  const handleScan = (code: string) => {
    soundEffects.playScannerBeep(state.audioEnabled);
    onScanBarcode(code);
    setManualBarcode('');
    onClose();
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualBarcode.trim()) return;
    handleScan(manualBarcode.trim());
  };

  const QUICK_SCANS = [
    {
      label: 'iPhone 15 Pro Max (سيريال IMEI)',
      code: '6901001001501',
      icon: Smartphone,
      category: 'هواتف ذكية',
    },
    {
      label: 'AirPods Pro 2 (ملحقات)',
      code: '6901004000004',
      icon: Headphones,
      category: 'إكسسوارات',
    },
    {
      label: 'شاحن آبل أصلي 20W (كميات)',
      code: '6901004000001',
      icon: Headphones,
      category: 'شواحن وكابلات',
    },
    {
      label: 'أمر صيانة REP-200045 (تسليم)',
      code: 'REP-200045',
      icon: Wrench,
      category: 'تذكرة صيانة',
    },
  ];

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="محاكي قارئ الباركود الليزري (Hardware Barcode Scanner Twin)"
      subtitle="يدعم مسح أكواد المنتجات أو ملصقات الصيانة تلقائياً"
      maxWidth="md"
    >
      <div className="space-y-4">
        {/* Scanner Simulation Window */}
        <div className="relative bg-slate-950 border border-cyan-800/40 rounded-xl p-5 text-center overflow-hidden">
          {/* Laser Line Animation */}
          <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-0.5 bg-rose-500 shadow-[0_0_12px_#f43f5e] animate-pulse pointer-events-none" />

          <Scan className="w-10 h-10 text-cyan-400 mx-auto mb-2 opacity-80" />
          <p className="text-xs text-slate-300 font-medium">
            وجه القارئ أو اضغط على أحد الأكواد السريعة الجاهزة أدناه
          </p>
          <span className="text-[10px] text-cyan-400 font-mono mt-1 block">
            HID Keyboard Wedge Emulation Mode
          </span>
        </div>

        {/* Manual Barcode Input Form */}
        <form onSubmit={handleManualSubmit} className="flex gap-2">
          <Input
            placeholder="أدخل أو الصق الباركود واضغط Enter..."
            value={manualBarcode}
            onChange={(e) => setManualBarcode(e.target.value)}
            autoFocus
            className="font-mono text-sm"
          />
          <Button type="submit" variant="primary" size="md" className="shrink-0 gap-1.5">
            <Barcode className="w-4 h-4" />
            <span>مسح</span>
          </Button>
        </form>

        {/* Quick Pre-Canned Barcode Pills */}
        <div className="space-y-2 pt-1 border-t border-slate-800">
          <span className="text-xs font-semibold text-slate-400 block">
            أكواد تجريبية سريعة بنقرة واحدة:
          </span>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {QUICK_SCANS.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.code}
                  type="button"
                  onClick={() => handleScan(item.code)}
                  className="p-2.5 rounded-xl bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700 hover:border-cyan-500/50 text-right transition-all group"
                >
                  <div className="flex items-center justify-between text-xs font-bold text-slate-200 group-hover:text-cyan-400">
                    <span className="truncate">{item.label}</span>
                    <Icon className="w-3.5 h-3.5 text-slate-400 group-hover:text-cyan-400 shrink-0 mr-1" />
                  </div>
                  <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono mt-1">
                    <span>{item.category}</span>
                    <span className="text-cyan-400/80">{item.code}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </Modal>
  );
}
