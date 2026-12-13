'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useStore } from '@/context/StoreContext';
import {
  TrendingUp,
  Receipt,
  ShoppingCart,
  AlertTriangle,
  Wrench,
  Wallet,
  ArrowUpRight,
  ArrowLeft,
  Building2,
  Clock,
  CheckCircle,
  Eye,
  Plus,
} from 'lucide-react';
import { Card, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { formatCurrency, formatDateTime } from '@/utils/formatters';
import { ThermalReceiptModal } from '@/components/pos/ThermalReceiptModal';
import { Sale } from '@/types/store';

export default function DashboardPage() {
  const { state, selectedBranch, activeShift } = useStore();
  const [selectedReceiptSale, setSelectedReceiptSale] = useState<Sale | null>(null);

  // Compute live metrics from shared store
  const branchSales = state.sales.filter((s) => s.branch_id === state.selectedBranchId);
  const totalSalesAmount = branchSales.reduce((sum, s) => sum + s.total_amount, 0);
  const salesCount = branchSales.length;
  const avgBasket = salesCount > 0 ? Math.round(totalSalesAmount / salesCount) : 0;

  const lowStockProducts = state.products.filter(
    (p) => (p.branch_stocks[state.selectedBranchId] || 0) <= p.reorder_point
  );

  const activeRepairs = state.repairs.filter(
    (r) => r.branch_id === state.selectedBranchId && r.status !== 'delivered' && r.status !== 'cancelled'
  );

  const drawerTreasury = state.treasuries.find(
    (t) => t.type === 'cash_drawer' && t.branch_id === state.selectedBranchId
  );

  return (
    <div className="space-y-6">
      {/* Page Title & Quick Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-800">
        <div>
          <h1 className="text-2xl font-black text-white flex items-center gap-2.5">
            <span>لوحة المؤشرات والرقابة</span>
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-cyan-950 text-cyan-400 border border-cyan-800">
              {selectedBranch.name}
            </span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            متابعة حية وفورية للمبيعات، المخزون المتسلسل، أجهزة الصيانة، والسيولة النقدية.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Link href="/pos">
            <Button variant="primary" size="md" className="gap-2">
              <ShoppingCart className="w-4 h-4" />
              <span>نقطة البيع (POS)</span>
            </Button>
          </Link>

          <Link href="/repairs">
            <Button variant="secondary" size="md" className="gap-2">
              <Plus className="w-4 h-4" />
              <span>استلام صيانة</span>
            </Button>
          </Link>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* KPI 1: Today Sales */}
        <Card hoverEffect className="relative overflow-hidden border-cyan-900/40 bg-gradient-to-br from-slate-900 to-cyan-950/20">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400">مبيعات الفرع اليوم</span>
            <div className="p-2 rounded-xl bg-cyan-950 text-cyan-400 border border-cyan-800">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-black text-white tracking-tight">
              {formatCurrency(totalSalesAmount)}
            </div>
            <div className="text-[11px] text-cyan-400 flex items-center gap-1 mt-1 font-medium">
              <ArrowUpRight className="w-3.5 h-3.5" />
              <span>{salesCount} عملية بيع مكتملة</span>
            </div>
          </div>
        </Card>

        {/* KPI 2: Average Basket */}
        <Card hoverEffect className="relative overflow-hidden border-slate-800">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400">متوسط قيمة الفاتورة</span>
            <div className="p-2 rounded-xl bg-slate-800 text-slate-300 border border-slate-700">
              <Receipt className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-black text-white tracking-tight">
              {formatCurrency(avgBasket)}
            </div>
            <div className="text-[11px] text-slate-400 mt-1 font-medium">
              محسوب تلقائياً من سلات الشراء
            </div>
          </div>
        </Card>

        {/* KPI 3: Open Repairs */}
        <Card hoverEffect className="relative overflow-hidden border-amber-900/40 bg-gradient-to-br from-slate-900 to-amber-950/20">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400">أجهزة قيد الصيانة بالمختبر</span>
            <div className="p-2 rounded-xl bg-amber-950 text-amber-400 border border-amber-800">
              <Wrench className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-black text-white tracking-tight">
              {activeRepairs.length} جهاز
            </div>
            <div className="text-[11px] text-amber-400 mt-1 font-medium flex items-center gap-1">
              <span>بانتظار الفحص أو اكتمال الإصلاح</span>
            </div>
          </div>
        </Card>

        {/* KPI 4: Cash Drawer Balance */}
        <Card hoverEffect className="relative overflow-hidden border-emerald-900/40 bg-gradient-to-br from-slate-900 to-emerald-950/20">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400">رصيد درج الكاشير الحالي</span>
            <div className="p-2 rounded-xl bg-emerald-950 text-emerald-400 border border-emerald-800">
              <Wallet className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-black text-white tracking-tight text-emerald-400">
              {formatCurrency(drawerTreasury?.balance || 0)}
            </div>
            <div className="text-[11px] text-emerald-400/80 mt-1 font-medium">
              {activeShift ? `مطابق للوردية #${activeShift.shift_number}` : 'الوردية مغلقة'}
            </div>
          </div>
        </Card>
      </div>

      {/* Low Stock Alerts & Shift Status Banner */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Low Stock Alert Box */}
        <Card className="lg:col-span-2 border-amber-900/30">
          <CardHeader>
            <CardTitle className="text-amber-400">
              <AlertTriangle className="w-4 h-4 text-amber-400" />
              <span>تنبيهات نواقص المخزون (تحت حد إعادة الطلب)</span>
            </CardTitle>
            <Badge variant="warning" size="sm">
              {lowStockProducts.length} صنف منخفض
            </Badge>
          </CardHeader>

          {lowStockProducts.length === 0 ? (
            <div className="text-center py-6 text-slate-400 text-xs">
              جميع المنتجات ضمن الحدود الآمنة للمخزون بهذا الفرع.
            </div>
          ) : (
            <div className="divide-y divide-slate-800 max-h-56 overflow-y-auto">
              {lowStockProducts.map((prod) => {
                const stock = prod.branch_stocks[state.selectedBranchId] || 0;
                return (
                  <div key={prod.id} className="py-2.5 flex items-center justify-between gap-3 text-xs">
                    <div>
                      <div className="font-bold text-white">{prod.name_ar}</div>
                      <div className="text-slate-400 text-[11px]">
                        باركود: <span className="font-mono">{prod.barcode}</span> | الحد الأدنى: {prod.reorder_point} قطع
                      </div>
                    </div>
                    <div className="text-left shrink-0">
                      <span className="font-black text-rose-400 text-sm">{stock}</span>
                      <span className="text-slate-400 text-[11px] mr-1">متبقي فقط</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Card>

        {/* Current Shift Summary */}
        <Card className="border-slate-800">
          <CardHeader>
            <CardTitle>
              <Clock className="w-4 h-4 text-cyan-400" />
              <span>حالة الوردية الجارية</span>
            </CardTitle>
            <Badge variant={activeShift ? 'success' : 'default'} size="sm">
              {activeShift ? 'مفتوحة' : 'مغلقة'}
            </Badge>
          </CardHeader>

          {activeShift ? (
            <div className="space-y-3 text-xs">
              <div className="flex justify-between pb-2 border-b border-slate-800">
                <span className="text-slate-400">رقم الوردية:</span>
                <span className="font-bold text-white">#{activeShift.shift_number}</span>
              </div>
              <div className="flex justify-between pb-2 border-b border-slate-800">
                <span className="text-slate-400">الكاشير المسؤول:</span>
                <span className="font-bold text-white">{activeShift.cashier_name}</span>
              </div>
              <div className="flex justify-between pb-2 border-b border-slate-800">
                <span className="text-slate-400">المبيعات النقدية:</span>
                <span className="font-bold text-emerald-400">
                  {formatCurrency(activeShift.cash_sales_total)}
                </span>
              </div>
              <div className="flex justify-between pb-2 border-b border-slate-800">
                <span className="text-slate-400">مبيعات الفيزا / الشبكة:</span>
                <span className="font-bold text-cyan-400">
                  {formatCurrency(activeShift.card_sales_total)}
                </span>
              </div>
              <div className="flex justify-between pt-1">
                <span className="text-slate-300 font-bold">الرصيد المتوقع بالدرج:</span>
                <span className="font-black text-amber-400 text-sm">
                  {formatCurrency(activeShift.expected_closing_cash)}
                </span>
              </div>
              <Link href="/shifts" className="block pt-2">
                <Button variant="outline" size="sm" className="w-full text-xs">
                  <span>مطابقة وإغلاق الوردية</span>
                  <ArrowLeft className="w-3.5 h-3.5" />
                </Button>
              </Link>
            </div>
          ) : (
            <div className="text-center py-6 space-y-3">
              <p className="text-slate-400 text-xs">لا توجد وردية كاشير مفتوحة حالياً في هذا الفرع.</p>
              <Link href="/shifts">
                <Button variant="primary" size="sm">
                  افتتاح وردية جديدة
                </Button>
              </Link>
            </div>
          )}
        </Card>
      </div>

      {/* Recent Sales Invoices & Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Invoices Table (2 cols) */}
        <Card className="lg:col-span-2 border-slate-800">
          <CardHeader>
            <CardTitle>
              <Receipt className="w-4 h-4 text-cyan-400" />
              <span>آخر فواتير المبيعات الصادرة</span>
            </CardTitle>
            <Link href="/pos" className="text-xs text-cyan-400 hover:underline flex items-center gap-1 font-semibold">
              <span>إصدار فاتورة جديدة</span>
              <ArrowLeft className="w-3 h-3" />
            </Link>
          </CardHeader>

          <div className="overflow-x-auto">
            <table className="w-full text-right text-xs">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400">
                  <th className="pb-3 font-semibold">رقم الفاتورة</th>
                  <th className="pb-3 font-semibold">العميل</th>
                  <th className="pb-3 font-semibold">طريقة الدفع</th>
                  <th className="pb-3 font-semibold">الإجمالي</th>
                  <th className="pb-3 font-semibold">الوقت</th>
                  <th className="pb-3 font-semibold text-center">إيصال حراري</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {state.sales.slice(0, 6).map((sale) => (
                  <tr key={sale.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="py-3 font-mono font-bold text-cyan-400">
                      {sale.invoice_number}
                    </td>
                    <td className="py-3 text-slate-200">{sale.customer_name}</td>
                    <td className="py-3">
                      <Badge
                        variant={
                          sale.payment_method === 'cash'
                            ? 'success'
                            : sale.payment_method === 'card'
                            ? 'info'
                            : 'gold'
                        }
                        size="sm"
                      >
                        {sale.payment_method === 'cash'
                          ? 'نقدي'
                          : sale.payment_method === 'card'
                          ? 'فيزا/شبكة'
                          : 'مختلط (Split)'}
                      </Badge>
                    </td>
                    <td className="py-3 font-bold text-white">
                      {formatCurrency(sale.total_amount)}
                    </td>
                    <td className="py-3 text-slate-400 text-[11px]">
                      {sale.created_at.split(' ')[1]}
                    </td>
                    <td className="py-3 text-center">
                      <button
                        onClick={() => setSelectedReceiptSale(sale)}
                        className="p-1.5 rounded-lg bg-slate-800 hover:bg-cyan-950 text-slate-300 hover:text-cyan-400 border border-slate-700 hover:border-cyan-800 transition-colors"
                        title="معاينة الإيصال الحراري 80mm"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Live Activity Log */}
        <Card className="border-slate-800">
          <CardHeader>
            <CardTitle>
              <Clock className="w-4 h-4 text-slate-400" />
              <span>سجل الحركات والرقابة</span>
            </CardTitle>
            <span className="text-[10px] text-slate-400 font-mono">Realtime Audit</span>
          </CardHeader>

          <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
            {state.activityLogs.slice(0, 8).map((log) => (
              <div
                key={log.id}
                className="p-2.5 rounded-lg bg-slate-950/60 border border-slate-800/80 text-xs space-y-1"
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="font-bold text-cyan-400">{log.action}</span>
                  <span className="text-[10px] text-slate-500 font-mono">
                    {log.created_at.split(' ')[1] || log.created_at}
                  </span>
                </div>
                <p className="text-slate-300 text-[11px] leading-relaxed">
                  {log.description}
                </p>
                <div className="text-[10px] text-slate-500 font-medium">
                  بواسطة: {log.user_name}
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Thermal Receipt Preview Modal */}
      {selectedReceiptSale && (
        <ThermalReceiptModal
          sale={selectedReceiptSale}
          isOpen={!!selectedReceiptSale}
          onClose={() => setSelectedReceiptSale(null)}
        />
      )}
    </div>
  );
}
