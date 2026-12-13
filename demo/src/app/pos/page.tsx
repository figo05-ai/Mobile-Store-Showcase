'use client';

import React, { useState, useMemo } from 'react';
import { useStore } from '@/context/StoreContext';
import {
  Search,
  Barcode,
  Scan,
  ShoppingCart,
  Trash2,
  Plus,
  Minus,
  CheckCircle2,
  AlertTriangle,
  Smartphone,
  Tag,
  ShieldCheck,
  CreditCard,
  RotateCcw,
  Receipt,
  Eye,
} from 'lucide-react';
import { Card, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Input } from '@/components/ui/Input';
import { formatCurrency } from '@/utils/formatters';
import { BarcodeScannerModal } from '@/components/pos/BarcodeScannerModal';
import { CheckoutModal } from '@/components/pos/CheckoutModal';
import { ManagerPinModal } from '@/components/pos/ManagerPinModal';
import { ThermalReceiptModal } from '@/components/pos/ThermalReceiptModal';
import { Product, Sale } from '@/types/store';

export default function PosPage() {
  const {
    state,
    selectedBranch,
    activeShift,
    addToCart,
    updateCartQuantity,
    updateCartItemImei,
    applyCartItemDiscount,
    removeFromCart,
    clearCart,
    cartSubtotal,
    cartItemsCount,
  } = useStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isPinModalOpen, setIsPinModalOpen] = useState(false);
  const [pendingPinAction, setPendingPinAction] = useState<{
    type: 'remove' | 'clear';
    productId?: string;
  } | null>(null);
  const [completedSale, setCompletedSale] = useState<Sale | null>(null);

  // Filter products by search and category
  const filteredProducts = useMemo(() => {
    return state.products.filter((p) => {
      const matchesCategory =
        selectedCategory === 'all' || p.category_id === selectedCategory;
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        p.name_ar.toLowerCase().includes(q) ||
        p.name.toLowerCase().includes(q) ||
        p.barcode.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q);

      return matchesCategory && matchesSearch;
    });
  }, [state.products, selectedCategory, searchQuery]);

  // Handle direct barcode search / submit
  const handleBarcodeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    handleScanBarcode(searchQuery.trim());
  };

  const handleScanBarcode = (barcodeStr: string) => {
    // Check if barcode matches repair ticket
    if (barcodeStr.startsWith('REP-')) {
      alert(`تم العثور على أمر الصيانة (${barcodeStr}). يمكنك تسليمه وتحصيله عبر شاشة مختبر الصيانة.`);
      return;
    }

    // Lookup product by barcode
    const product = state.products.find(
      (p) => p.barcode === barcodeStr || p.sku.toLowerCase() === barcodeStr.toLowerCase()
    );

    if (product) {
      addToCart(product);
      setSearchQuery('');
    } else {
      alert(`لم يتم العثور على صنف بالباركود: ${barcodeStr}`);
    }
  };

  // Intercept item deletion with Manager PIN if user is cashier
  const handleRequestRemoveItem = (productId: string) => {
    if (state.currentRole === 'cashier') {
      setPendingPinAction({ type: 'remove', productId });
      setIsPinModalOpen(true);
    } else {
      removeFromCart(productId);
    }
  };

  const handleRequestClearCart = () => {
    if (state.cart.length === 0) return;
    if (state.currentRole === 'cashier') {
      setPendingPinAction({ type: 'clear' });
      setIsPinModalOpen(true);
    } else {
      if (confirm('هل تريد تفريغ سلة المشتريات بالكامل؟')) {
        clearCart();
      }
    }
  };

  const handlePinSuccess = () => {
    if (pendingPinAction?.type === 'remove' && pendingPinAction.productId) {
      removeFromCart(pendingPinAction.productId);
    } else if (pendingPinAction?.type === 'clear') {
      clearCart();
    }
    setPendingPinAction(null);
  };

  return (
    <div className="space-y-4">
      {/* Top Controls: Barcode Search & Shift / Branch Status */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 p-4 bg-slate-900 border border-slate-800 rounded-2xl shadow-sm">
        <form onSubmit={handleBarcodeSubmit} className="flex-1 flex gap-2">
          <div className="relative flex-1">
            <Input
              aria-label="بحث في المنتجات"
              placeholder="ابحث بالاسم، الموديل، كود الصنف، أو امسح الباركود..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pr-10 text-sm"
            />
            <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>

          <Button
            type="button"
            variant="outline"
            size="md"
            onClick={() => setIsScannerOpen(true)}
            className="gap-2 shrink-0 bg-slate-950/60"
            title="فتح محاكي قارئ الباركود الليزري"
          >
            <Scan className="w-4 h-4 text-cyan-400" />
            <span className="hidden sm:inline">محاكي الباركود</span>
          </Button>
        </form>

        <div className="flex items-center gap-3 shrink-0 text-xs text-slate-400 justify-end">
          <div className="flex items-center gap-1.5 bg-slate-950 px-3 py-1.5 rounded-lg border border-slate-800">
            <span className="text-slate-300 font-semibold">{selectedBranch.name}</span>
          </div>

          <div className="flex items-center gap-1.5 bg-slate-950 px-3 py-1.5 rounded-lg border border-slate-800">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-emerald-400 font-bold">
              {activeShift ? `وردية #${activeShift.shift_number}` : 'الوردية مغلقة'}
            </span>
          </div>
        </div>
      </div>

      {/* Category Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        <button
          onClick={() => setSelectedCategory('all')}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
            selectedCategory === 'all'
              ? 'bg-cyan-600 text-white shadow-md shadow-cyan-950/40'
              : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
          }`}
        >
          كافة الأصناف ({state.products.length})
        </button>

        {state.categories.map((cat) => {
          const count = state.products.filter((p) => p.category_id === cat.id).length;
          return (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                selectedCategory === cat.id
                  ? 'bg-cyan-600 text-white shadow-md shadow-cyan-950/40'
                  : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
              }`}
            >
              {cat.name} ({count})
            </button>
          );
        })}
      </div>

      {/* Main POS Workspace: Product Grid (Left/Center) + Cart Drawer (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Product Cards Catalog (7 cols on large screens) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3.5">
            {filteredProducts.map((product) => {
              const stock = product.branch_stocks[state.selectedBranchId] || 0;
              const isOutOfStock = stock <= 0;
              const isLow = stock <= product.reorder_point && stock > 0;

              return (
                <div
                  key={product.id}
                  onClick={() => !isOutOfStock && addToCart(product)}
                  className={`bg-slate-900/90 border rounded-2xl p-4 flex flex-col justify-between transition-all select-none cursor-pointer group ${
                    isOutOfStock
                      ? 'border-slate-800/60 opacity-50 cursor-not-allowed'
                      : 'border-slate-800 hover:border-cyan-500/50 hover:shadow-lg hover:shadow-cyan-950/20 active:scale-[0.99]'
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <Badge
                        variant={
                          isOutOfStock ? 'danger' : isLow ? 'warning' : 'success'
                        }
                        size="sm"
                      >
                        {isOutOfStock
                          ? 'نفد المخزون'
                          : isLow
                          ? `نواقص: ${stock} قطع`
                          : `متوفر: ${stock}`}
                      </Badge>

                      {product.requires_imei && (
                        <Badge variant="gold" size="sm" className="font-mono">
                          15-IMEI
                        </Badge>
                      )}
                    </div>

                    <div>
                      <h3 className="font-bold text-white text-sm leading-snug group-hover:text-cyan-400 transition-colors line-clamp-2">
                        {product.name_ar}
                      </h3>
                      <p className="text-[10px] text-slate-400 font-mono mt-0.5">
                        {product.sku} | {product.barcode}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between">
                    <div>
                      <span className="text-base font-black text-cyan-400">
                        {formatCurrency(product.selling_price)}
                      </span>
                    </div>

                    <Button
                      type="button"
                      variant="primary"
                      size="sm"
                      disabled={isOutOfStock}
                      onClick={(e) => {
                        e.stopPropagation();
                        addToCart(product);
                      }}
                      className="text-xs py-1 px-3"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>إضافة</span>
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>

          {filteredProducts.length === 0 && (
            <div className="p-8 text-center bg-slate-900 border border-slate-800 rounded-2xl text-slate-400 text-sm">
              لا توجد منتجات مطابقة لخيارات البحث المحددة.
            </div>
          )}
        </div>

        {/* Reactive Cart Terminal (5 cols on large screens) */}
        <div className="lg:col-span-5 bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-xl space-y-4 sticky top-20">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <ShoppingCart className="w-5 h-5 text-cyan-400" />
              <h2 className="text-base font-bold text-white">سلة الكاشير الحالية</h2>
            </div>

            <div className="flex items-center gap-2">
              <Badge variant="info" size="md">
                {cartItemsCount} أصناف
              </Badge>
              {state.cart.length > 0 && (
                <button
                  type="button"
                  onClick={handleRequestClearCart}
                  className="p-1 rounded text-slate-400 hover:text-rose-400 hover:bg-slate-800 text-xs transition-colors"
                  title="تفريغ السلة (يتطلب إذن المشرف)"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* Cart Line Items */}
          <div className="space-y-3 max-h-[460px] overflow-y-auto pr-1">
            {state.cart.length === 0 ? (
              <div className="py-12 text-center text-slate-500 text-xs space-y-2">
                <ShoppingCart className="w-10 h-10 mx-auto text-slate-700 opacity-60" />
                <p>سلة المشتريات فارغة.</p>
                <p className="text-[11px] text-slate-600">
                  اختر منتجات من الكتالوج أو استخدم محاكي قارئ الباركود لإضافة الأصناف.
                </p>
              </div>
            ) : (
              state.cart.map((item) => {
                const availableImeis = state.imeis.filter(
                  (i) =>
                    i.product_id === item.product_id &&
                    i.branch_id === state.selectedBranchId &&
                    i.status === 'available'
                );

                return (
                  <div
                    key={`${item.product_id}-${item.selected_imei || 'bulk'}`}
                    className="p-3 bg-slate-950/80 border border-slate-800 rounded-xl space-y-2 text-xs"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1">
                        <div className="font-bold text-white leading-tight">
                          {item.name}
                        </div>
                        <div className="text-[11px] text-cyan-400 font-semibold mt-0.5">
                          {formatCurrency(item.price)}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleRequestRemoveItem(item.product_id)}
                        className="p-1 text-slate-500 hover:text-rose-400 transition-colors"
                        title="حذف من السلة (يتطلب PIN المشرف)"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* Serialized IMEI Picker if serialized */}
                    {item.requires_imei && (
                      <div className="bg-slate-900 p-2 rounded-lg border border-slate-800 space-y-1">
                        <label className="text-[10px] text-amber-400 font-bold flex items-center gap-1">
                          <Smartphone className="w-3 h-3" />
                          <span>السيريال المرتبط (15-Digit IMEI):</span>
                        </label>
                        <select
                          value={item.selected_imei || ''}
                          onChange={(e) => updateCartItemImei(item.product_id, e.target.value)}
                          className="w-full bg-slate-950 border border-slate-700 rounded text-[11px] text-slate-200 px-2 py-1 font-mono focus:ring-1 focus:ring-amber-500"
                        >
                          {availableImeis.map((imei) => (
                            <option key={imei.id} value={imei.imei_number}>
                              {imei.imei_number} (متوفر)
                            </option>
                          ))}
                        </select>
                      </div>
                    )}

                    {/* Quantity modifier and Line Subtotal */}
                    <div className="flex items-center justify-between pt-1 border-t border-slate-800/80">
                      {!item.requires_imei ? (
                        <div className="flex items-center gap-1 bg-slate-900 border border-slate-800 rounded-lg p-0.5">
                          <button
                            type="button"
                            onClick={() => updateCartQuantity(item.product_id, item.quantity - 1)}
                            className="p-1 text-slate-400 hover:text-white hover:bg-slate-800 rounded"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="font-bold text-white px-2 font-mono">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateCartQuantity(item.product_id, item.quantity + 1)}
                            className="p-1 text-slate-400 hover:text-white hover:bg-slate-800 rounded"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                      ) : (
                        <span className="text-[11px] text-slate-400 font-mono">قطعة واحدة متسلسلة</span>
                      )}

                      <div className="text-left font-black text-white text-sm">
                        {formatCurrency(item.price * item.quantity - item.discount)}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Cart Totals & Checkout Button */}
          <div className="pt-3 border-t border-slate-800 space-y-3">
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between text-slate-400">
                <span>المجموع الفرعي:</span>
                <span className="font-mono">{formatCurrency(cartSubtotal)}</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>ضريبة القيمة المضافة:</span>
                <span className="font-mono text-slate-500">مشمولة (14% VAT)</span>
              </div>
              <div className="flex justify-between text-base font-black text-white pt-2 border-t border-slate-800">
                <span>المستحق للدفع:</span>
                <span className="font-mono text-cyan-400 text-lg">
                  {formatCurrency(cartSubtotal)}
                </span>
              </div>
            </div>

            <Button
              type="button"
              variant="primary"
              size="lg"
              disabled={state.cart.length === 0}
              onClick={() => setIsCheckoutOpen(true)}
              className="w-full gap-2 py-3 text-base shadow-xl shadow-cyan-950/40"
            >
              <CreditCard className="w-5 h-5" />
              <span>متابعة الدفع والتحصيل</span>
            </Button>
          </div>
        </div>
      </div>

      {/* Barcode Scanner Modal Twin */}
      <BarcodeScannerModal
        isOpen={isScannerOpen}
        onClose={() => setIsScannerOpen(false)}
        onScanBarcode={handleScanBarcode}
      />

      {/* Checkout Modal */}
      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        onSuccess={(sale) => setCompletedSale(sale)}
      />

      {/* Manager PIN Modal */}
      <ManagerPinModal
        isOpen={isPinModalOpen}
        onClose={() => {
          setIsPinModalOpen(false);
          setPendingPinAction(null);
        }}
        onSuccess={handlePinSuccess}
        actionTitle={
          pendingPinAction?.type === 'clear'
            ? 'تفريغ كامل سلة الكاشير'
            : 'حذف صنف من سلة الشراء'
        }
      />

      {/* Virtual ESC/POS Thermal Receipt Preview */}
      {completedSale && (
        <ThermalReceiptModal
          sale={completedSale}
          isOpen={!!completedSale}
          onClose={() => setCompletedSale(null)}
        />
      )}
    </div>
  );
}
