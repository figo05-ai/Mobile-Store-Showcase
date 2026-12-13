'use client';

import React, { useState, useMemo } from 'react';
import { useStore } from '@/context/StoreContext';
import {
  Wrench,
  Search,
  Plus,
  Printer,
  CheckCircle2,
  Clock,
  ArrowRight,
  Smartphone,
  Tag,
  AlertTriangle,
  PackagePlus,
  Coins,
  XCircle,
  FileText,
} from 'lucide-react';
import { Card, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Input } from '@/components/ui/Input';
import { formatCurrency, formatDateTime } from '@/utils/formatters';
import { NewRepairModal } from '@/components/repairs/NewRepairModal';
import { RepairLabelModal } from '@/components/repairs/RepairLabelModal';
import { RepairOrder, RepairStatus } from '@/types/store';

export default function RepairsPage() {
  const {
    state,
    selectedBranch,
    updateRepairStatus,
    addSparePartToRepair,
  } = useStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [isNewTicketOpen, setIsNewTicketOpen] = useState(false);
  const [selectedLabelOrder, setSelectedLabelOrder] = useState<RepairOrder | null>(null);

  // Selected spare part to add to a ticket
  const [addingPartTicketId, setAddingPartTicketId] = useState<string | null>(null);
  const [selectedPartProductId, setSelectedPartProductId] = useState<string>('');

  // Available spare parts in this branch
  const sparePartsList = useMemo(() => {
    return state.products.filter(
      (p) => p.category_id === 'cat-spare-parts' && (p.branch_stocks[state.selectedBranchId] || 0) > 0
    );
  }, [state.products, state.selectedBranchId]);

  // Filter repair orders
  const filteredRepairs = useMemo(() => {
    return state.repairs.filter((r) => {
      const matchesBranch = r.branch_id === state.selectedBranchId;
      const matchesStatus =
        selectedStatus === 'all' || r.status === selectedStatus;
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        r.ticket_number.toLowerCase().includes(q) ||
        r.customer_name.toLowerCase().includes(q) ||
        r.customer_phone.includes(q) ||
        r.device_model.toLowerCase().includes(q);

      return matchesBranch && matchesStatus && matchesSearch;
    });
  }, [state.repairs, state.selectedBranchId, selectedStatus, searchQuery]);

  const handleAddPart = (ticketId: string) => {
    if (!selectedPartProductId) {
      alert('يرجى اختيار قطعة الغيار المراد صرفها.');
      return;
    }
    addSparePartToRepair(ticketId, selectedPartProductId, 1);
    setAddingPartTicketId(null);
    setSelectedPartProductId('');
  };

  const STATUS_PILLS: { key: string; label: string; count: number }[] = [
    { key: 'all', label: 'كافة الأوامر', count: state.repairs.length },
    {
      key: 'received',
      label: 'تم الاستلام',
      count: state.repairs.filter((r) => r.status === 'received').length,
    },
    {
      key: 'in_progress',
      label: 'قيد الإصلاح',
      count: state.repairs.filter((r) => r.status === 'in_progress').length,
    },
    {
      key: 'ready_for_delivery',
      label: 'جاهز للتسليم',
      count: state.repairs.filter((r) => r.status === 'ready_for_delivery').length,
    },
    {
      key: 'delivered',
      label: 'تم التسليم',
      count: state.repairs.filter((r) => r.status === 'delivered').length,
    },
    {
      key: 'cancelled',
      label: 'ملغي / مسترد',
      count: state.repairs.filter((r) => r.status === 'cancelled').length,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-800">
        <div>
          <h1 className="text-2xl font-black text-white flex items-center gap-2.5">
            <Wrench className="w-6 h-6 text-cyan-400" />
            <span>مختبر الصيانة وإدارة الأجهزة (Repair Laboratory)</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            دورة الصيانة التشخيصية خماسية المراحل: استلام، فحص، صرف قطع غيار، وتسليم عند الكاشير.
          </p>
        </div>

        <Button
          variant="primary"
          size="md"
          onClick={() => setIsNewTicketOpen(true)}
          className="gap-2 shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>استلام جهاز صيانة جديد</span>
        </Button>
      </div>

      {/* Search & Status Filter Pills */}
      <div className="space-y-3">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Input
              placeholder="ابحث برقم أمر الصيانة (REP-...)، اسم العميل، هاتف العميل، أو موديل الجهاز..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pr-10 text-xs"
            />
            <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          {STATUS_PILLS.map((pill) => (
            <button
              key={pill.key}
              onClick={() => setSelectedStatus(pill.key)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                selectedStatus === pill.key
                  ? 'bg-cyan-600 text-white shadow-md'
                  : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
              }`}
            >
              {pill.label} ({pill.count})
            </button>
          ))}
        </div>
      </div>

      {/* Repair Orders Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredRepairs.map((order) => {
          const remainingToPay = Math.max(0, order.final_cost - order.deposit_paid);

          return (
            <Card
              key={order.id}
              className="border-slate-800 space-y-4 hover:border-slate-700 transition-all flex flex-col justify-between"
            >
              <div className="space-y-3">
                {/* Header: Ticket Number & Status Badge */}
                <div className="flex items-start justify-between gap-2 pb-2 border-b border-slate-800">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-black text-cyan-400 text-base">
                        {order.ticket_number}
                      </span>
                      <Badge
                        variant={
                          order.status === 'delivered'
                            ? 'success'
                            : order.status === 'ready_for_delivery'
                            ? 'gold'
                            : order.status === 'in_progress'
                            ? 'info'
                            : order.status === 'cancelled'
                            ? 'danger'
                            : 'warning'
                        }
                        size="sm"
                      >
                        {order.status === 'received'
                          ? '1. تم الاستلام'
                          : order.status === 'diagnosed'
                          ? '2. تم الفحص'
                          : order.status === 'in_progress'
                          ? '3. قيد الإصلاح'
                          : order.status === 'ready_for_delivery'
                          ? '4. جاهز للتسليم'
                          : order.status === 'delivered'
                          ? '5. تم التسليم للعميل'
                          : 'ملغي'}
                      </Badge>
                    </div>
                    <span className="text-[11px] text-slate-500 font-mono mt-0.5 block">
                      استلام: {order.created_at} | موعد التسليم: {order.expected_delivery_date}
                    </span>
                  </div>

                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setSelectedLabelOrder(order)}
                    className="p-1.5 h-auto text-slate-400 hover:text-white"
                    title="معاينة ملصق الصيانة الحراري"
                  >
                    <Printer className="w-4 h-4 text-cyan-400" />
                  </Button>
                </div>

                {/* Customer & Device Information */}
                <div className="p-3 bg-slate-950/70 border border-slate-800/80 rounded-xl space-y-1.5 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-400 font-medium">العميل:</span>
                    <span className="font-bold text-white">
                      {order.customer_name} ({order.customer_phone})
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400 font-medium">الجهاز والموديل:</span>
                    <span className="font-bold text-cyan-300">{order.device_model}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400 font-medium">رمز القفل:</span>
                    <span className="font-mono text-amber-400">{order.passcode_or_pattern}</span>
                  </div>
                  <div className="pt-1 border-t border-slate-900 text-slate-300 text-[11px] leading-relaxed">
                    <strong className="text-slate-400">العطل المبلغ:</strong> {order.reported_defects}
                  </div>
                  {order.technician_notes && (
                    <div className="text-[11px] text-slate-400 bg-slate-900/60 p-2 rounded border border-slate-800">
                      <strong className="text-cyan-400">تقرير الفني:</strong> {order.technician_notes}
                    </div>
                  )}
                </div>

                {/* Spare Parts Consumed */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-bold text-slate-300">
                    <span>قطع الغيار المنصرفة:</span>
                    {order.status !== 'delivered' && order.status !== 'cancelled' && (
                      <button
                        onClick={() => setAddingPartTicketId(order.id)}
                        className="text-[11px] text-cyan-400 hover:underline flex items-center gap-1 font-semibold"
                      >
                        <PackagePlus className="w-3.5 h-3.5" />
                        <span>صرف قطعة غيار</span>
                      </button>
                    )}
                  </div>

                  {order.parts_used.length === 0 ? (
                    <div className="text-[11px] text-slate-500 py-1">
                      لم يتم صرف أي قطع غيار لهذا الجهاز بعد.
                    </div>
                  ) : (
                    <div className="space-y-1">
                      {order.parts_used.map((part, idx) => (
                        <div
                          key={idx}
                          className="flex items-center justify-between p-2 rounded-lg bg-slate-950 border border-slate-800 text-[11px]"
                        >
                          <span className="text-white font-medium">{part.product_name}</span>
                          <span className="font-mono text-cyan-400 font-bold">
                            {formatCurrency(part.unit_price * part.quantity)}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Add Part Inline Selector */}
                  {addingPartTicketId === order.id && (
                    <div className="p-3 bg-slate-950 border border-cyan-800/40 rounded-xl space-y-2 mt-2">
                      <label className="text-[11px] font-bold text-cyan-400 block">
                        اختر قطعة غيار من مخزن الفرع ({selectedBranch.name}):
                      </label>
                      <select
                        value={selectedPartProductId}
                        onChange={(e) => setSelectedPartProductId(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-xs text-slate-200"
                      >
                        <option value="">-- اختر قطعة الغيار --</option>
                        {sparePartsList.map((sp) => (
                          <option key={sp.id} value={sp.id}>
                            {sp.name_ar} (سعر: {sp.selling_price} ج.م | متاح: {sp.branch_stocks[selectedBranch.id]})
                          </option>
                        ))}
                      </select>
                      <div className="flex gap-2 justify-end pt-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setAddingPartTicketId(null)}
                          className="text-xs"
                        >
                          إلغاء
                        </Button>
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={() => handleAddPart(order.id)}
                          className="text-xs"
                        >
                          تأكيد الخصم من المخزون
                        </Button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Financial Summary */}
                <div className="p-3 bg-slate-900/90 border border-slate-800 rounded-xl space-y-1.5 text-xs font-mono">
                  <div className="flex justify-between text-slate-400 font-sans">
                    <span>التكلفة التقديرية + أتعاب اليد:</span>
                    <span>{formatCurrency(order.estimated_cost + order.labor_cost)}</span>
                  </div>
                  {order.parts_cost > 0 && (
                    <div className="flex justify-between text-slate-400 font-sans">
                      <span>إجمالي قطع الغيار:</span>
                      <span className="text-cyan-400">+ {formatCurrency(order.parts_cost)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-white font-bold font-sans pt-1 border-t border-slate-800">
                    <span>التكلفة الإجمالية النهائية:</span>
                    <span className="text-cyan-300 font-bold">{formatCurrency(order.final_cost)}</span>
                  </div>
                  <div className="flex justify-between text-emerald-400 font-sans">
                    <span>العربون المستلم (سند قبض):</span>
                    <span>- {formatCurrency(order.deposit_paid)}</span>
                  </div>
                  <div className="flex justify-between font-bold text-sm font-sans pt-1 border-t border-slate-800">
                    <span className="text-slate-200">المتبقي للتحصيل عند التسليم:</span>
                    <span className={remainingToPay > 0 ? 'text-amber-400 font-black' : 'text-emerald-400'}>
                      {formatCurrency(remainingToPay)}
                    </span>
                  </div>
                </div>
              </div>

              {/* State Machine Transition Actions */}
              <div className="pt-2 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2">
                {order.status === 'received' && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => updateRepairStatus(order.id, 'in_progress')}
                    className="w-full text-xs gap-1.5"
                  >
                    <span>بدء العمل الفني بالمختبر</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Button>
                )}

                {order.status === 'in_progress' && (
                  <Button
                    variant="gold"
                    size="sm"
                    onClick={() => updateRepairStatus(order.id, 'ready_for_delivery')}
                    className="w-full text-xs gap-1.5"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>اكتمال الإصلاح وجاهزية الجهاز للتسليم</span>
                  </Button>
                )}

                {order.status === 'ready_for_delivery' && (
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => {
                      if (
                        confirm(
                          `هل تريد تسليم الجهاز للعميل وتحصيل المتبقي (${remainingToPay} ج.م) نقداً وإيداعه بدرج الكاشير؟`
                        )
                      ) {
                        updateRepairStatus(order.id, 'delivered');
                      }
                    }}
                    className="w-full text-xs gap-1.5 shadow-lg shadow-cyan-950/40"
                  >
                    <Coins className="w-4 h-4" />
                    <span>تسليم للعميل وتحصيل ({formatCurrency(remainingToPay)})</span>
                  </Button>
                )}

                {order.status === 'delivered' && (
                  <div className="w-full p-2 bg-emerald-950/40 border border-emerald-800/40 rounded-xl text-center text-xs text-emerald-400 font-bold flex items-center justify-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>تم تسليم الجهاز وتسوية الحساب بالكامل</span>
                  </div>
                )}

                {/* Cancel Action if still active */}
                {order.status !== 'delivered' && order.status !== 'cancelled' && (
                  <button
                    onClick={() => {
                      if (
                        confirm(
                          'هل أنت متأكد من إلغاء أمر الصيانة؟ سيتم استرجاع قطع الغيار المنصرفة للمخزن تلقائياً.'
                        )
                      ) {
                        updateRepairStatus(order.id, 'cancelled');
                      }
                    }}
                    className="text-[11px] text-rose-400 hover:underline mx-auto mt-1"
                  >
                    إلغاء أمر الصيانة واسترداد القطع للمخزن
                  </button>
                )}
              </div>
            </Card>
          );
        })}
      </div>

      {filteredRepairs.length === 0 && (
        <div className="p-12 text-center bg-slate-900 border border-slate-800 rounded-2xl text-slate-400 text-sm">
          لا توجد أوامر صيانة مطابقة للتصفية المحددة.
        </div>
      )}

      {/* New Repair Intake Modal */}
      <NewRepairModal
        isOpen={isNewTicketOpen}
        onClose={() => setIsNewTicketOpen(false)}
        onSuccess={(newOrder) => {
          setSelectedLabelOrder(newOrder);
        }}
      />

      {/* Repair Diagnostic Sticker Modal */}
      {selectedLabelOrder && (
        <RepairLabelModal
          order={selectedLabelOrder}
          isOpen={!!selectedLabelOrder}
          onClose={() => setSelectedLabelOrder(null)}
        />
      )}
    </div>
  );
}
