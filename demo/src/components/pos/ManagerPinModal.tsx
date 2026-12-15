'use client';

import React, { useState } from 'react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { ShieldAlert, KeyRound, CheckCircle } from 'lucide-react';
import { soundEffects } from '@/utils/audio';

interface ManagerPinModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  actionTitle: string;
}

export function ManagerPinModal({
  isOpen,
  onClose,
  onSuccess,
  actionTitle,
}: ManagerPinModalProps) {
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Demo supervisor PINs accepted by this simulation: 1234 or 0000
    if (pin.trim() === '1234' || pin.trim() === '0000') {
      soundEffects.playSuccessChime();
      setError('');
      setPin('');
      onSuccess();
      onClose();
    } else {
      soundEffects.playErrorBuzz();
      setError('الرقم السري للمدير غير صحيح. الرقم الافتراضي للتجربة هو 1234');
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="موافقة المدير المشرف (Supervisor Approval)"
      subtitle="محاكاة بوابة أمان لإزالة الصنف أو تفريغ السلة"
      maxWidth="sm"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="p-3 bg-amber-950/40 border border-amber-800/50 rounded-xl text-xs space-y-1.5 text-slate-200">
          <div className="flex items-center gap-1.5 text-amber-400 font-bold">
            <ShieldAlert className="w-4 h-4 shrink-0" />
            <span>الإجراء المطلوب: {actionTitle}</span>
          </div>
          <p className="text-[11px] text-slate-400 leading-relaxed">
            في هذا المعرض، يتطلب حذف الصنف أو تفريغ السلة موافقة المشرف. لا يتحكم هذا الإجراء في
            خصومات الفاتورة.
            <strong className="text-amber-300 block mt-1">كود تجربة العرض: 1234</strong>
          </p>
        </div>

        <Input
          type="password"
          maxLength={6}
          label="رمز PIN السري للمدير"
          placeholder="أدخل 1234"
          value={pin}
          onChange={(e) => {
            setPin(e.target.value);
            setError('');
          }}
          error={error}
          autoFocus
          className="text-center font-mono text-lg tracking-widest"
        />

        <div className="flex items-center justify-end gap-2 pt-2">
          <Button type="button" variant="secondary" size="md" onClick={onClose}>
            إلغاء
          </Button>
          <Button type="submit" variant="gold" size="md" className="gap-1.5">
            <KeyRound className="w-4 h-4" />
            <span>تأكيد الإجراء</span>
          </Button>
        </div>
      </form>
    </Modal>
  );
}
