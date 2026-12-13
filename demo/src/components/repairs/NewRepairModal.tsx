'use client';

import React, { useState } from 'react';
import { useStore } from '@/context/StoreContext';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Wrench, CheckCircle, Smartphone, Lock, User, Banknote } from 'lucide-react';
import { RepairOrder } from '@/types/store';

interface NewRepairModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (order: RepairOrder) => void;
}

const DEFAULT_DELIVERY_DATE = new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0];

export function NewRepairModal({ isOpen, onClose, onSuccess }: NewRepairModalProps) {
  const { createRepairTicket } = useStore();

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('010');
  const [deviceBrand, setDeviceBrand] = useState('Apple');
  const [deviceModel, setDeviceModel] = useState('');
  const [passcode, setPasscode] = useState('');
  const [defects, setDefects] = useState('');
  const [estimatedCost, setEstimatedCost] = useState('1500');
  const [laborCost, setLaborCost] = useState('300');
  const [deposit, setDeposit] = useState('500');
  const [deliveryDate, setDeliveryDate] = useState(DEFAULT_DELIVERY_DATE);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !deviceModel.trim() || !defects.trim()) {
      setError('يرجى ملء جميع الحقول الإلزامية (اسم العميل، موديل الجهاز، وصف العطل).');
      return;
    }

    try {
      const order = createRepairTicket({
        customer_name: customerName.trim(),
        customer_phone: customerPhone.trim(),
        device_brand: deviceBrand,
        device_model: deviceModel.trim(),
        passcode_or_pattern: passcode.trim() || 'لا يوجد رمز قفل',
        reported_defects: defects.trim(),
        estimated_cost: parseFloat(estimatedCost) || 0,
        labor_cost: parseFloat(laborCost) || 0,
        deposit_paid: parseFloat(deposit) || 0,
        expected_delivery_date: deliveryDate,
      });

      onSuccess(order);
      onClose();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'فشل إنشاء أمر الصيانة.');
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="استلام جهاز صيانة جديد (New Repair Ticket)"
      subtitle="إدخال بيانات الجهاز، الفحص الظاهري، وسند قبض العربون"
      maxWidth="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="p-3 bg-rose-950/60 border border-rose-800 rounded-xl text-xs text-rose-300">
            {error}
          </div>
        )}

        {/* Customer Information */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 bg-slate-950/60 border border-slate-800 rounded-xl">
          <Input
            label="اسم العميل *"
            placeholder="مثال: د. حسام عبد الرازق"
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            required
          />
          <Input
            label="رقم هاتف العميل *"
            placeholder="010XXXXXXXX"
            value={customerPhone}
            onChange={(e) => setCustomerPhone(e.target.value)}
            required
            className="font-mono text-left"
          />
        </div>

        {/* Device Details */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">الشركة المصنعة</label>
            <select
              value={deviceBrand}
              onChange={(e) => setDeviceBrand(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-200"
            >
              <option value="Apple">Apple (آبل)</option>
              <option value="Samsung">Samsung (سامسونج)</option>
              <option value="Xiaomi">Xiaomi (شاومي)</option>
              <option value="Oppo">Oppo (أوبو)</option>
              <option value="Realme">Realme (ريلمي)</option>
            </select>
          </div>

          <div className="sm:col-span-2">
            <Input
              label="موديل الجهاز ولونه *"
              placeholder="مثال: iPhone 14 Pro Max 256GB Gold"
              value={deviceModel}
              onChange={(e) => setDeviceModel(e.target.value)}
              required
            />
          </div>
        </div>

        {/* Lock Pattern and Defects */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <Input
              label="رمز القفل / النمط"
              placeholder="مثال: 1234 أو شكل L"
              value={passcode}
              onChange={(e) => setPasscode(e.target.value)}
            />
          </div>
          <div className="sm:col-span-2">
            <Input
              label="وصف الأعطال وملاحظات الفحص الظاهري *"
              placeholder="مثال: كسر بالزجاج الأمامي وتوقف لمس الشاشة وسخونة عند الشحن"
              value={defects}
              onChange={(e) => setDefects(e.target.value)}
              required
            />
          </div>
        </div>

        {/* Costs and Deposit */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3 bg-slate-950/60 border border-slate-800 rounded-xl">
          <Input
            label="التكلفة التقديرية (ج.م)"
            type="number"
            value={estimatedCost}
            onChange={(e) => setEstimatedCost(e.target.value)}
            className="font-mono font-bold text-white"
          />
          <Input
            label="أتعاب الفني والتركيب (ج.م)"
            type="number"
            value={laborCost}
            onChange={(e) => setLaborCost(e.target.value)}
            className="font-mono font-bold text-white"
          />
          <Input
            label="عربون الاستلام النقدي (ج.م)"
            type="number"
            value={deposit}
            onChange={(e) => setDeposit(e.target.value)}
            className="font-mono font-bold text-emerald-400"
          />
        </div>

        {/* Delivery Date */}
        <div>
          <Input
            label="موعد التسليم المتوقع للعميل"
            type="date"
            value={deliveryDate}
            onChange={(e) => setDeliveryDate(e.target.value)}
            className="font-mono"
          />
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-800">
          <Button type="button" variant="secondary" size="md" onClick={onClose}>
            إلغاء
          </Button>
          <Button type="submit" variant="primary" size="md" className="gap-2">
            <Wrench className="w-4 h-4" />
            <span>حفظ وطباعة ملصق الصيانة</span>
          </Button>
        </div>
      </form>
    </Modal>
  );
}
