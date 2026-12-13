'use client';

import React, { useState, useMemo } from 'react';
import { useStore } from '@/context/StoreContext';
import {
  Boxes,
  Search,
  Filter,
  Smartphone,
  ShieldCheck,
  ShieldAlert,
  AlertTriangle,
  Plus,
  Eye,
  CheckCircle2,
  Calendar,
  Layers,
  Building2,
  Tag,
} from 'lucide-react';
import { Card, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { formatCurrency, formatDate } from '@/utils/formatters';
import { Product, ImeiItem } from '@/types/store';

export default function InventoryPage() {
  const { state, selectedBranch, checkWarranty, registerNewImei } = useStore();

  const [activeTab, setActiveTab] = useState<'products' | 'imeis' | 'warranty'>('products');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [filterSerializedOnly, setFilterSerializedOnly] = useState(false);
  const [filterLowStockOnly, setFilterLowStockOnly] = useState(false);

  // Selected product for inspecting IMEIs
  const [inspectProduct, setInspectProduct] = useState<Product | null>(null);

  // Instant Warranty Check State
  const [warrantySearchInput, setWarrantySearchInput] = useState('359000100150999');
  const [warrantyResult, setWarrantyResult] = useState<{
    found: boolean;
    item?: ImeiItem;
    product?: Product;
    isExpired?: boolean;
    daysRemaining?: number;
  } | null>(null);

  // Filtered Products
  const filteredProducts = useMemo(() => {
    return state.products.filter((p) => {
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        p.name_ar.toLowerCase().includes(q) ||
        p.name.toLowerCase().includes(q) ||
        p.barcode.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q);

      const matchesCat =
        selectedCategory === 'all' || p.category_id === selectedCategory;

      const matchesSerialized = !filterSerializedOnly || p.requires_imei;

      const stock = p.branch_stocks[state.selectedBranchId] || 0;
      const matchesLowStock = !filterLowStockOnly || stock <= p.reorder_point;

      return matchesSearch && matchesCat && matchesSerialized && matchesLowStock;
    });
  }, [
    state.products,
    state.selectedBranchId,
    searchQuery,
    selectedCategory,
    filterSerializedOnly,
    filterLowStockOnly,
  ]);

  // Serialized Items for inspected product
  const inspectedImeis = useMemo(() => {
    if (!inspectProduct) return [];
    return state.imeis.filter((i) => i.product_id === inspectProduct.id);
  }, [state.imeis, inspectProduct]);

  // Handle instant warranty lookup
  const handleCheckWarranty = (e: React.FormEvent) => {
    e.preventDefault();
    if (!warrantySearchInput.trim()) return;
    const res = checkWarranty(warrantySearchInput.trim());
    setWarrantyResult(res);
  };

  return (
    <div className="space-y-6">
      {/* Page Title & Navigation Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-800">
        <div>
          <h1 className="text-2xl font-black text-white flex items-center gap-2.5">
            <Boxes className="w-6 h-6 text-cyan-400" />
            <span>المخزون وأرقام السيريال (IMEI Tracking)</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            إدارة الكتالوج الثنائي: الأجهزة المتسلسلة (15-Digit IMEI) والملحقات التراكمية عبر الفروع.
          </p>
        </div>

        <div className="flex items-center gap-1.5 bg-slate-900 p-1 border border-slate-800 rounded-xl text-xs font-bold">
          <button
            onClick={() => setActiveTab('products')}
            className={`px-3 py-1.5 rounded-lg transition-all ${
              activeTab === 'products'
                ? 'bg-cyan-600 text-white shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            سجل المنتجات والأرصدة
          </button>
          <button
            onClick={() => setActiveTab('imeis')}
            className={`px-3 py-1.5 rounded-lg transition-all ${
              activeTab === 'imeis'
                ? 'bg-cyan-600 text-white shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            أرقام السيريال ({state.imeis.length})
          </button>
          <button
            onClick={() => setActiveTab('warranty')}
            className={`px-3 py-1.5 rounded-lg transition-all ${
              activeTab === 'warranty'
                ? 'bg-cyan-600 text-white shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            التحقق من الضمان
          </button>
        </div>
      </div>

      {/* Tab 1: Products Table */}
      {activeTab === 'products' && (
        <div className="space-y-4">
          {/* Filters Bar */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3 p-4 bg-slate-900 border border-slate-800 rounded-2xl">
            <div className="relative md:col-span-2">
              <Input
                placeholder="ابحث بالاسم، الباركود، أو SKU..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pr-10 text-xs"
              />
              <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>

            <div>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700/80 rounded-lg px-3 py-2 text-xs text-slate-200 focus:ring-1 focus:ring-cyan-500"
              >
                <option value="all">كافة التصنيفات</option>
                {state.categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setFilterSerializedOnly(!filterSerializedOnly)}
                className={`flex-1 py-2 px-2.5 rounded-lg border text-xs font-bold transition-all text-center ${
                  filterSerializedOnly
                    ? 'bg-amber-950/60 border-amber-500 text-amber-400'
                    : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                هواتف وسيريال فقط
              </button>

              <button
                type="button"
                onClick={() => setFilterLowStockOnly(!filterLowStockOnly)}
                className={`flex-1 py-2 px-2.5 rounded-lg border text-xs font-bold transition-all text-center ${
                  filterLowStockOnly
                    ? 'bg-rose-950/60 border-rose-500 text-rose-400'
                    : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                النواقص فقط
              </button>
            </div>
          </div>

          {/* Products Table */}
          <Card className="border-slate-800 p-0 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-right text-xs">
                <thead>
                  <tr className="bg-slate-950 border-b border-slate-800 text-slate-400">
                    <th className="p-3.5 font-semibold">كود الصنف / الباركود</th>
                    <th className="p-3.5 font-semibold">اسم المنتج</th>
                    <th className="p-3.5 font-semibold">النوع</th>
                    <th className="p-3.5 font-semibold">سعر التكلفة</th>
                    <th className="p-3.5 font-semibold">سعر البيع</th>
                    <th className="p-3.5 font-semibold">رصيد {selectedBranch.name}</th>
                    <th className="p-3.5 font-semibold text-center">أرقام السيريال</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {filteredProducts.map((p) => {
                    const stock = p.branch_stocks[state.selectedBranchId] || 0;
                    const isLow = stock <= p.reorder_point;

                    return (
                      <tr key={p.id} className="hover:bg-slate-800/40 transition-colors">
                        <td className="p-3.5 font-mono">
                          <div className="font-bold text-cyan-400">{p.sku}</div>
                          <div className="text-[10px] text-slate-500">{p.barcode}</div>
                        </td>
                        <td className="p-3.5">
                          <div className="font-bold text-white">{p.name_ar}</div>
                          <div className="text-[11px] text-slate-400">{p.name}</div>
                        </td>
                        <td className="p-3.5">
                          {p.requires_imei ? (
                            <Badge variant="gold" size="sm">
                              متسلسل IMEI
                            </Badge>
                          ) : (
                            <Badge variant="default" size="sm">
                              ملحقات عامة
                            </Badge>
                          )}
                        </td>
                        <td className="p-3.5 font-mono text-slate-400">
                          {formatCurrency(p.cost_price)}
                        </td>
                        <td className="p-3.5 font-mono font-bold text-white">
                          {formatCurrency(p.selling_price)}
                        </td>
                        <td className="p-3.5">
                          <span
                            className={`font-black font-mono text-sm ${
                              stock === 0
                                ? 'text-rose-500'
                                : isLow
                                ? 'text-amber-400'
                                : 'text-emerald-400'
                            }`}
                          >
                            {stock} قطعة
                          </span>
                          {isLow && stock > 0 && (
                            <span className="text-[10px] text-amber-500 block">
                              حد الطلب: {p.reorder_point}
                            </span>
                          )}
                        </td>
                        <td className="p-3.5 text-center">
                          {p.requires_imei ? (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => setInspectProduct(p)}
                              className="text-xs py-1 px-2.5 gap-1 text-cyan-400"
                            >
                              <Smartphone className="w-3.5 h-3.5" />
                              <span>فحص السيريالات</span>
                            </Button>
                          ) : (
                            <span className="text-slate-600 text-[11px]">—</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}

      {/* Tab 2: Full IMEIs Ledger */}
      {activeTab === 'imeis' && (
        <Card className="border-slate-800 p-0 overflow-hidden">
          <div className="p-4 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
            <div>
              <h3 className="font-bold text-white text-sm">سجل أرقام السيريال (IMEI Ledger)</h3>
              <p className="text-[11px] text-slate-400 mt-0.5">
                تتبع حالة كل جهاز من فاتورة الشراء وحتى البيع وانتهاء الضمان.
              </p>
            </div>
            <Badge variant="gold" size="md">
              {state.imeis.length} جهاز مسجل
            </Badge>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-right text-xs">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400 bg-slate-950/60">
                  <th className="p-3.5 font-semibold">رقم السيريال (15-Digit IMEI)</th>
                  <th className="p-3.5 font-semibold">الجهاز / الموديل</th>
                  <th className="p-3.5 font-semibold">الفرع</th>
                  <th className="p-3.5 font-semibold">الحالة</th>
                  <th className="p-3.5 font-semibold">فاتورة الشراء</th>
                  <th className="p-3.5 font-semibold">فاتورة البيع / العميل</th>
                  <th className="p-3.5 font-semibold">انتهاء الضمان</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {state.imeis.map((imei) => (
                  <tr key={imei.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="p-3.5 font-mono font-bold text-cyan-400">
                      {imei.imei_number}
                    </td>
                    <td className="p-3.5 text-white font-medium">{imei.product_name}</td>
                    <td className="p-3.5 text-slate-300">
                      {imei.branch_id === 'branch-1' ? 'وسط البلد' : 'المهندسين'}
                    </td>
                    <td className="p-3.5">
                      <Badge
                        variant={
                          imei.status === 'available'
                            ? 'success'
                            : imei.status === 'sold'
                            ? 'default'
                            : 'warning'
                        }
                        size="sm"
                      >
                        {imei.status === 'available'
                          ? 'متوفر بالمخزن'
                          : imei.status === 'sold'
                          ? 'مباع للعميل'
                          : 'بالمختبر'}
                      </Badge>
                    </td>
                    <td className="p-3.5 font-mono text-slate-400">
                      {imei.purchase_invoice_no} ({imei.purchase_date})
                    </td>
                    <td className="p-3.5">
                      {imei.sale_invoice_no ? (
                        <div>
                          <span className="font-mono text-cyan-400 font-bold block">
                            {imei.sale_invoice_no}
                          </span>
                          <span className="text-[10px] text-slate-400">
                            {imei.customer_name}
                          </span>
                        </div>
                      ) : (
                        <span className="text-slate-600">—</span>
                      )}
                    </td>
                    <td className="p-3.5 font-mono text-slate-300">
                      {imei.warranty_end_date ? (
                        <span className="text-emerald-400">{imei.warranty_end_date}</span>
                      ) : (
                        <span className="text-slate-600">غير مفعل بعد</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Tab 3: Standalone Instant Warranty Lookup */}
      {activeTab === 'warranty' && (
        <div className="max-w-2xl mx-auto space-y-6">
          <Card className="border-slate-800 p-6 space-y-5">
            <div className="text-center space-y-1.5 pb-4 border-b border-slate-800">
              <ShieldCheck className="w-10 h-10 text-cyan-400 mx-auto" />
              <h2 className="text-lg font-bold text-white">
                التحقق الفوري من سريان ضمان الجهاز (Check Warranty)
              </h2>
              <p className="text-xs text-slate-400">
                أدخل الرقم التسلسلي (15-Digit IMEI) للتحقق من تاريخ الشراء وصلاحية الضمان للعميل.
              </p>
            </div>

            <form onSubmit={handleCheckWarranty} className="space-y-3">
              <Input
                label="الرقم التسلسلي (IMEI Number)"
                placeholder="أدخل 15 رقماً..."
                value={warrantySearchInput}
                onChange={(e) => setWarrantySearchInput(e.target.value)}
                className="text-center font-mono text-base tracking-wider"
              />

              <div className="flex gap-2">
                <Button type="submit" variant="primary" size="md" className="w-full gap-2">
                  <Search className="w-4 h-4" />
                  <span>فحص صلاحية الضمان</span>
                </Button>
              </div>

              {/* Sample quick pick IMEIs */}
              <div className="pt-2 flex flex-wrap items-center gap-1.5 text-xs text-slate-400">
                <span>أرقام تجريبية سريعة:</span>
                <button
                  type="button"
                  onClick={() => {
                    setWarrantySearchInput('359000100150999');
                    setWarrantyResult(checkWarranty('359000100150999'));
                  }}
                  className="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-cyan-400 font-mono text-[11px]"
                >
                  359000100150999 (ساري الضمان)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setWarrantySearchInput('359000200240888');
                    setWarrantyResult(checkWarranty('359000200240888'));
                  }}
                  className="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-rose-400 font-mono text-[11px]"
                >
                  359000200240888 (منتهي الضمان)
                </button>
              </div>
            </form>

            {/* Warranty Result Box */}
            {warrantyResult && (
              <div className="pt-4 border-t border-slate-800 animate-in fade-in duration-150">
                {!warrantyResult.found ? (
                  <div className="p-4 bg-rose-950/40 border border-rose-800 rounded-xl text-center text-rose-400 text-xs">
                    لم يتم العثور على أي جهاز مسجل بهذا الرقم التسلسلي في قاعدة البيانات.
                  </div>
                ) : (
                  <div className="p-5 bg-slate-950 border border-slate-800 rounded-2xl space-y-4">
                    <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                      <div className="flex items-center gap-2">
                        {warrantyResult.isExpired ? (
                          <ShieldAlert className="w-6 h-6 text-rose-500" />
                        ) : (
                          <ShieldCheck className="w-6 h-6 text-emerald-400" />
                        )}
                        <div>
                          <div className="font-bold text-white text-sm">
                            {warrantyResult.item?.product_name}
                          </div>
                          <div className="text-[11px] font-mono text-slate-400">
                            IMEI: {warrantyResult.item?.imei_number}
                          </div>
                        </div>
                      </div>

                      <Badge
                        variant={warrantyResult.isExpired ? 'danger' : 'success'}
                        size="md"
                        className="text-xs"
                      >
                        {warrantyResult.isExpired ? 'منتهي الضمان' : 'ساري الضمان'}
                      </Badge>
                    </div>

                    <div className="grid grid-cols-2 gap-3 text-xs">
                      <div>
                        <span className="text-slate-400 block">اسم العميل المسجل:</span>
                        <span className="font-bold text-white mt-0.5 block">
                          {warrantyResult.item?.customer_name || 'غير مباع بعد'}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-400 block">رقم فاتورة البيع:</span>
                        <span className="font-mono text-cyan-400 mt-0.5 block">
                          {warrantyResult.item?.sale_invoice_no || '—'}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-400 block">تاريخ الشراء:</span>
                        <span className="font-mono text-slate-200 mt-0.5 block">
                          {warrantyResult.item?.sale_date || '—'}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-400 block">تاريخ انتهاء الضمان:</span>
                        <span className="font-mono text-amber-400 font-bold mt-0.5 block">
                          {warrantyResult.item?.warranty_end_date || '—'}
                        </span>
                      </div>
                    </div>

                    {warrantyResult.daysRemaining !== undefined && !warrantyResult.isExpired && (
                      <div className="p-3 bg-emerald-950/40 border border-emerald-800/60 rounded-xl text-xs text-emerald-300 text-center font-bold">
                        متبقي على انتهاء فترة الضمان: {warrantyResult.daysRemaining} يوماً
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </Card>
        </div>
      )}

      {/* Product Serial Inspection Modal */}
      {inspectProduct && (
        <Modal
          isOpen={!!inspectProduct}
          onClose={() => setInspectProduct(null)}
          title={`أرقام السيريال (IMEI) — ${inspectProduct.name_ar}`}
          subtitle={`إجمالي أجهزة هذا الموديل المسجلة: ${inspectedImeis.length}`}
          maxWidth="lg"
        >
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <span className="text-xs text-slate-400">
                سعر البيع: <strong className="text-white">{formatCurrency(inspectProduct.selling_price)}</strong>
              </span>
              <Button
                variant="gold"
                size="sm"
                onClick={() => {
                  registerNewImei(inspectProduct.id);
                }}
                className="gap-1 text-xs"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>إدخال سيريال جديد للمخزن</span>
              </Button>
            </div>

            <div className="space-y-2 max-h-72 overflow-y-auto">
              {inspectedImeis.map((item) => (
                <div
                  key={item.id}
                  className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between text-xs"
                >
                  <div className="space-y-1">
                    <div className="font-mono font-bold text-cyan-400">
                      IMEI: {item.imei_number}
                    </div>
                    <div className="text-[11px] text-slate-400">
                      الفرع: {item.branch_id === 'branch-1' ? 'وسط البلد' : 'المهندسين'} | فاتورة الشراء: {item.purchase_invoice_no}
                    </div>
                  </div>

                  <Badge
                    variant={
                      item.status === 'available'
                        ? 'success'
                        : item.status === 'sold'
                        ? 'default'
                        : 'warning'
                    }
                    size="sm"
                  >
                    {item.status === 'available'
                      ? 'متوفر بالمخزن'
                      : item.status === 'sold'
                      ? 'مباع'
                      : 'قيد الصيانة'}
                  </Badge>
                </div>
              ))}
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
