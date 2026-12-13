'use client';

import React, { createContext, useContext, useEffect, useState, useMemo, useCallback } from 'react';
import {
  ActivityLog,
  CartItem,
  Expense,
  ImeiItem,
  PaymentMethod,
  Product,
  RepairOrder,
  RepairPartUsed,
  RepairStatus,
  Sale,
  SaleItem,
  Shift,
  StoreState,
  Treasury,
  TreasuryTransaction,
  UserRole,
} from '@/types/store';
import { INITIAL_STATE } from '@/data/seedData';
import {
  generateInvoiceNumber,
  generateRepairTicketNumber,
  generateFictionalImei,
} from '@/utils/formatters';
import { soundEffects } from '@/utils/audio';

const STORAGE_KEY = 'mobile_store_demo_v1';

interface StoreContextType {
  state: StoreState;
  isHydrated: boolean;
  selectedBranch: StoreState['branches'][0];
  activeShift: Shift | undefined;
  // Navigation & Shell
  setSelectedBranchId: (branchId: string) => void;
  setCurrentRole: (role: UserRole) => void;
  setAudioEnabled: (enabled: boolean) => void;
  resetDemoState: () => void;
  markNotificationRead: (id: string) => void;
  // Cart
  addToCart: (product: Product, imeiNumber?: string) => void;
  updateCartQuantity: (productId: string, quantity: number) => void;
  updateCartItemImei: (productId: string, imeiNumber: string) => void;
  applyCartItemDiscount: (productId: string, discount: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  cartSubtotal: number;
  cartItemsCount: number;
  // POS Checkout
  completeCheckout: (params: {
    paymentMethod: PaymentMethod;
    cashPaid: number;
    cardPaid: number;
    tradeInAmount: number;
    tradeInDescription?: string;
    discountAmount: number;
    customerId?: string;
    customerName?: string;
    idempotencyKey: string;
  }) => Sale;
  // Repairs
  createRepairTicket: (data: {
    customer_name: string;
    customer_phone: string;
    device_brand: string;
    device_model: string;
    passcode_or_pattern: string;
    reported_defects: string;
    estimated_cost: number;
    labor_cost: number;
    deposit_paid: number;
    expected_delivery_date: string;
  }) => RepairOrder;
  updateRepairStatus: (ticketId: string, newStatus: RepairStatus) => void;
  addSparePartToRepair: (ticketId: string, productId: string, quantity: number) => void;
  // Shifts
  openShift: (cashierName: string, openingCash: number) => void;
  closeShift: (shiftId: string, actualClosingCash: number, closingNotes?: string) => void;
  // Finance
  transferTreasuryFunds: (
    fromTreasuryId: string,
    toTreasuryId: string,
    amount: number,
    notes?: string
  ) => void;
  logExpense: (
    category: string,
    amount: number,
    treasuryId: string,
    description: string
  ) => void;
  // Inventory
  checkWarranty: (imeiNumber: string) => {
    found: boolean;
    item?: ImeiItem;
    product?: Product;
    isExpired?: boolean;
    daysRemaining?: number;
  };
  registerNewImei: (productId: string, imeiNumber?: string) => ImeiItem;
}

const StoreContext = createContext<StoreContextType | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<StoreState>(INITIAL_STATE);
  const [isHydrated, setIsHydrated] = useState(false);

  // Initialize and load persisted state on client
  useEffect(() => {
    try {
      const persisted = localStorage.getItem(STORAGE_KEY);
      if (persisted) {
        const parsed: StoreState = JSON.parse(persisted);
        if (parsed && parsed.version === INITIAL_STATE.version) {
          // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time hydration from localStorage after mount
          setState(parsed);
        } else {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_STATE));
          setState(INITIAL_STATE);
        }
      } else {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_STATE));
      }
    } catch (e) {
      console.warn('LocalStorage unavailable, using in-memory state', e);
    } finally {
      setIsHydrated(true);
    }
  }, []);

  // Sync state mutations to LocalStorage
  const persistState = useCallback((newState: StoreState) => {
    setState(newState);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newState));
    } catch (e) {
      console.warn('Failed to persist state to LocalStorage', e);
    }
  }, []);

  // Reset Demo State
  const resetDemoState = useCallback(() => {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {}
    soundEffects.playSuccessChime(state.audioEnabled);
    setState(INITIAL_STATE);
  }, [state.audioEnabled]);

  const setSelectedBranchId = useCallback(
    (branchId: string) => {
      persistState({ ...state, selectedBranchId: branchId });
    },
    [state, persistState]
  );

  const setCurrentRole = useCallback(
    (role: UserRole) => {
      persistState({ ...state, currentRole: role });
    },
    [state, persistState]
  );

  const setAudioEnabled = useCallback(
    (enabled: boolean) => {
      persistState({ ...state, audioEnabled: enabled });
    },
    [state, persistState]
  );

  const markNotificationRead = useCallback(
    (id: string) => {
      persistState({
        ...state,
        notifications: state.notifications.map((n) =>
          n.id === id ? { ...n, read: true } : n
        ),
      });
    },
    [state, persistState]
  );

  // Selected branch & active shift
  const selectedBranch = useMemo(() => {
    return (
      state.branches.find((b) => b.id === state.selectedBranchId) ||
      state.branches[0]
    );
  }, [state.branches, state.selectedBranchId]);

  const activeShift = useMemo(() => {
    return state.shifts.find(
      (s) => s.branch_id === state.selectedBranchId && s.status === 'open'
    );
  }, [state.shifts, state.selectedBranchId]);

  // Cart Calculations
  const cartSubtotal = useMemo(() => {
    return state.cart.reduce((sum, item) => sum + item.price * item.quantity - item.discount, 0);
  }, [state.cart]);

  const cartItemsCount = useMemo(() => {
    return state.cart.reduce((sum, item) => sum + item.quantity, 0);
  }, [state.cart]);

  // Cart: Add To Cart
  const addToCart = useCallback(
    (product: Product, imeiNumber?: string) => {
      const branchStock = product.branch_stocks[state.selectedBranchId] || 0;
      if (branchStock <= 0) {
        soundEffects.playErrorBuzz(state.audioEnabled);
        alert(`عذراً، المنتج "${product.name_ar}" غير متوفر في هذا الفرع حالياً.`);
        return;
      }

      const existingIndex = state.cart.findIndex((item) => item.product_id === product.id);

      let newCart = [...state.cart];

      if (product.requires_imei) {
        // Find available IMEI if not provided
        let chosenImei = imeiNumber;
        if (!chosenImei) {
          const availImei = state.imeis.find(
            (i) =>
              i.product_id === product.id &&
              i.branch_id === state.selectedBranchId &&
              i.status === 'available' &&
              !state.cart.some((c) => c.selected_imei === i.imei_number)
          );
          chosenImei = availImei?.imei_number;
        }

        if (!chosenImei) {
          soundEffects.playErrorBuzz(state.audioEnabled);
          alert(`لا توجد أرقام سيريال (IMEI) متوفرة وغير محجوزة لهذا الجهاز في الفرع.`);
          return;
        }

        // Each serialized item in cart is a distinct row or single quantity
        if (existingIndex > -1 && state.cart[existingIndex].selected_imei === chosenImei) {
          soundEffects.playErrorBuzz(state.audioEnabled);
          alert(`هذا السيريال (${chosenImei}) موجود بالفعل داخل سلة المشتريات.`);
          return;
        }

        newCart.push({
          product_id: product.id,
          name: product.name_ar,
          price: product.selling_price,
          quantity: 1,
          requires_imei: true,
          selected_imei: chosenImei,
          discount: 0,
          max_stock: branchStock,
        });
      } else {
        // Bulk item: increment quantity or append
        if (existingIndex > -1) {
          const currentQty = newCart[existingIndex].quantity;
          if (currentQty >= branchStock) {
            soundEffects.playErrorBuzz(state.audioEnabled);
            alert(`لا يمكنك إضافة أكثر من الكمية المتاحة بالمخزن (${branchStock} قطعة).`);
            return;
          }
          newCart[existingIndex] = {
            ...newCart[existingIndex],
            quantity: currentQty + 1,
          };
        } else {
          newCart.push({
            product_id: product.id,
            name: product.name_ar,
            price: product.selling_price,
            quantity: 1,
            requires_imei: false,
            discount: 0,
            max_stock: branchStock,
          });
        }
      }

      soundEffects.playScannerBeep(state.audioEnabled);
      persistState({ ...state, cart: newCart });
    },
    [state, persistState]
  );

  const updateCartQuantity = useCallback(
    (productId: string, quantity: number) => {
      let newCart = [...state.cart];
      const itemIndex = newCart.findIndex((i) => i.product_id === productId);
      if (itemIndex === -1) return;

      if (quantity <= 0) {
        newCart.splice(itemIndex, 1);
      } else {
        const item = newCart[itemIndex];
        if (quantity > item.max_stock) {
          soundEffects.playErrorBuzz(state.audioEnabled);
          alert(`الكمية المطلوبة تتجاوز الرصيد المتوفر (${item.max_stock}).`);
          return;
        }
        newCart[itemIndex] = { ...item, quantity };
      }
      persistState({ ...state, cart: newCart });
    },
    [state, persistState]
  );

  const updateCartItemImei = useCallback(
    (productId: string, imeiNumber: string) => {
      const newCart = state.cart.map((item) => {
        if (item.product_id === productId) {
          return { ...item, selected_imei: imeiNumber };
        }
        return item;
      });
      persistState({ ...state, cart: newCart });
    },
    [state, persistState]
  );

  const applyCartItemDiscount = useCallback(
    (productId: string, discount: number) => {
      const newCart = state.cart.map((item) => {
        if (item.product_id === productId) {
          return { ...item, discount: Math.max(0, discount) };
        }
        return item;
      });
      persistState({ ...state, cart: newCart });
    },
    [state, persistState]
  );

  const removeFromCart = useCallback(
    (productId: string) => {
      const newCart = state.cart.filter((item) => item.product_id !== productId);
      persistState({ ...state, cart: newCart });
    },
    [state, persistState]
  );

  const clearCart = useCallback(() => {
    persistState({ ...state, cart: [] });
  }, [state, persistState]);

  // Complete POS Checkout
  const completeCheckout = useCallback(
    (params: {
      paymentMethod: PaymentMethod;
      cashPaid: number;
      cardPaid: number;
      tradeInAmount: number;
      tradeInDescription?: string;
      discountAmount: number;
      customerId?: string;
      customerName?: string;
      idempotencyKey: string;
    }): Sale => {
      // 1. Idempotency Check
      if (state.processedCheckoutKeys.includes(params.idempotencyKey)) {
        throw new Error('تنبيه: تم إرسال طلب الشراء مسبقاً بنفس مفتاح المعاملة (Idempotency Key). تم منع التكرار.');
      }

      if (state.cart.length === 0) {
        throw new Error('سلة المشتريات فارغة.');
      }

      const branchId = state.selectedBranchId;
      const subtotal = state.cart.reduce(
        (sum, item) => sum + item.price * item.quantity - item.discount,
        0
      );
      const totalAmount = Math.max(
        0,
        subtotal - params.discountAmount - params.tradeInAmount
      );

      // Validate payment coverage
      const totalPaid = params.cashPaid + params.cardPaid;
      if (totalPaid < totalAmount) {
        throw new Error(
          `المبلغ المدفوع (${totalPaid} ج.م) أقل من إجمالي الفاتورة المطلوب (${totalAmount} ج.م).`
        );
      }

      const changeAmount = Math.max(0, params.cashPaid - (totalAmount - params.cardPaid));
      const invoiceNumber = generateInvoiceNumber(state.sales.length);
      const nowStr = new Date().toISOString().replace('T', ' ').substring(0, 16);

      // 2. Prepare Sale Items
      const saleItems: SaleItem[] = state.cart.map((cartItem) => {
        const prod = state.products.find((p) => p.id === cartItem.product_id)!;
        return {
          product_id: cartItem.product_id,
          product_name: prod ? prod.name_ar : cartItem.name,
          barcode: prod ? prod.barcode : '',
          quantity: cartItem.quantity,
          unit_price: cartItem.price,
          discount: cartItem.discount,
          subtotal: cartItem.price * cartItem.quantity - cartItem.discount,
          imei_number: cartItem.selected_imei,
        };
      });

      const newSale: Sale = {
        id: `sale-${Date.now()}`,
        invoice_number: invoiceNumber,
        idempotency_key: params.idempotencyKey,
        branch_id: branchId,
        cashier_id: 'usr-cashier-1',
        cashier_name: state.currentRole === 'manager' ? 'مدير الفرع (Store Manager)' : 'أحمد كاشير (Cashier)',
        shift_id: activeShift?.id || 'shift-1042',
        customer_id: params.customerId || 'cnt-01',
        customer_name: params.customerName || 'عميل نقدي سريع',
        items: saleItems,
        subtotal,
        trade_in_amount: params.tradeInAmount,
        trade_in_description: params.tradeInDescription,
        discount_amount: params.discountAmount,
        tax_amount: 0,
        total_amount: totalAmount,
        payment_method: params.paymentMethod,
        cash_paid: params.cashPaid,
        card_paid: params.cardPaid,
        change_amount: changeAmount,
        status: 'completed',
        created_at: nowStr,
      };

      // 3. Decrement Inventory & Mark IMEIs
      const newProducts = state.products.map((p) => {
        const cartItem = state.cart.find((ci) => ci.product_id === p.id);
        if (cartItem) {
          const currentBranchStock = p.branch_stocks[branchId] || 0;
          return {
            ...p,
            branch_stocks: {
              ...p.branch_stocks,
              [branchId]: Math.max(0, currentBranchStock - cartItem.quantity),
            },
          };
        }
        return p;
      });

      const soldImeis = state.cart
        .filter((ci) => ci.requires_imei && ci.selected_imei)
        .map((ci) => ci.selected_imei!);

      const newImeis = state.imeis.map((imei) => {
        if (soldImeis.includes(imei.imei_number)) {
          const product = state.products.find((p) => p.id === imei.product_id);
          const warrantyEnd = new Date();
          warrantyEnd.setMonth(warrantyEnd.getMonth() + (product?.warranty_months || 12));
          return {
            ...imei,
            status: 'sold' as const,
            sale_invoice_no: invoiceNumber,
            sale_date: nowStr.split(' ')[0],
            warranty_end_date: warrantyEnd.toISOString().split('T')[0],
            customer_name: params.customerName || 'عميل نقدي سريع',
          };
        }
        return imei;
      });

      // 4. Financial Mutations (Treasuries & Shift)
      const cashReceived = totalAmount - params.cardPaid; // Cash effectively kept after change
      const cardReceived = params.cardPaid;

      const newTreasuries = state.treasuries.map((t) => {
        if (t.type === 'cash_drawer' && t.branch_id === branchId && cashReceived > 0) {
          return { ...t, balance: t.balance + cashReceived };
        }
        if (t.type === 'bank_account' && cardReceived > 0) {
          return { ...t, balance: t.balance + cardReceived };
        }
        return t;
      });

      const newTx: TreasuryTransaction[] = [];
      if (cashReceived > 0) {
        newTx.push({
          id: `tx-${Date.now()}-cash`,
          treasury_id: 'treasury-drawer-1',
          treasury_name: 'درج الكاشير - الفرع الرئيسي',
          type: 'deposit',
          amount: cashReceived,
          reference_type: 'sale',
          reference_id: invoiceNumber,
          description: `تحصيل نقدي لفاتورة مبيعات #${invoiceNumber}`,
          created_at: nowStr,
        });
      }
      if (cardReceived > 0) {
        newTx.push({
          id: `tx-${Date.now()}-card`,
          treasury_id: 'treasury-bank-nbe',
          treasury_name: 'حساب البنك الأهلي المصري (NBE POS Account)',
          type: 'deposit',
          amount: cardReceived,
          reference_type: 'sale',
          reference_id: invoiceNumber,
          description: `دفع إلكتروني شبكة / فيزا لفاتورة #${invoiceNumber}`,
          created_at: nowStr,
        });
      }

      // Update active shift totals
      const newShifts = state.shifts.map((s) => {
        if (s.id === activeShift?.id) {
          const newCashSales = s.cash_sales_total + cashReceived;
          const newCardSales = s.card_sales_total + cardReceived;
          const newExpected = s.opening_cash + newCashSales + s.repair_deposits_total + s.repair_collections_total - s.expenses_total;
          return {
            ...s,
            cash_sales_total: newCashSales,
            card_sales_total: newCardSales,
            expected_closing_cash: newExpected,
          };
        }
        return s;
      });

      // Log Activity
      const newLog: ActivityLog = {
        id: `act-${Date.now()}`,
        user_name: state.currentRole === 'manager' ? 'مدير الفرع' : 'أحمد كاشير',
        action: 'إتمام بيع',
        entity_type: 'Sale',
        entity_id: invoiceNumber,
        description: `إصدار فاتورة مبيعات #${invoiceNumber} بقيمة إجمالية ${totalAmount} ج.م`,
        created_at: nowStr,
      };

      // Play audio & commit
      soundEffects.playSuccessChime(state.audioEnabled);
      soundEffects.playPrinterFeed(state.audioEnabled);

      persistState({
        ...state,
        products: newProducts,
        imeis: newImeis,
        sales: [newSale, ...state.sales],
        treasuries: newTreasuries,
        treasuryTransactions: [...newTx, ...state.treasuryTransactions],
        shifts: newShifts,
        cart: [],
        processedCheckoutKeys: [...state.processedCheckoutKeys, params.idempotencyKey],
        activityLogs: [newLog, ...state.activityLogs],
      });

      return newSale;
    },
    [state, activeShift, persistState]
  );

  // Repairs: Create Ticket
  const createRepairTicket = useCallback(
    (data: {
      customer_name: string;
      customer_phone: string;
      device_brand: string;
      device_model: string;
      passcode_or_pattern: string;
      reported_defects: string;
      estimated_cost: number;
      labor_cost: number;
      deposit_paid: number;
      expected_delivery_date: string;
    }): RepairOrder => {
      const ticketNumber = generateRepairTicketNumber(state.repairs.length);
      const nowStr = new Date().toISOString().replace('T', ' ').substring(0, 16);

      const newOrder: RepairOrder = {
        id: `rep-${Date.now()}`,
        ticket_number: ticketNumber,
        branch_id: state.selectedBranchId,
        customer_name: data.customer_name,
        customer_phone: data.customer_phone,
        device_brand: data.device_brand,
        device_model: data.device_model,
        passcode_or_pattern: data.passcode_or_pattern,
        reported_defects: data.reported_defects,
        technician_notes: 'تم استلام الجهاز وإصدار ملصق الفحص الحراري',
        status: 'received',
        estimated_cost: data.estimated_cost,
        labor_cost: data.labor_cost,
        deposit_paid: data.deposit_paid,
        parts_cost: 0,
        final_cost: data.estimated_cost + data.labor_cost,
        parts_used: [],
        expected_delivery_date: data.expected_delivery_date,
        created_at: nowStr,
        updated_at: nowStr,
      };

      // Handle deposit
      let newTreasuries = state.treasuries;
      let newTxs = state.treasuryTransactions;
      let newShifts = state.shifts;

      if (data.deposit_paid > 0) {
        newTreasuries = state.treasuries.map((t) => {
          if (t.type === 'cash_drawer' && t.branch_id === state.selectedBranchId) {
            return { ...t, balance: t.balance + data.deposit_paid };
          }
          return t;
        });

        newTxs = [
          {
            id: `tx-${Date.now()}-rep-dep`,
            treasury_id: 'treasury-drawer-1',
            treasury_name: 'درج الكاشير - الفرع الرئيسي',
            type: 'deposit',
            amount: data.deposit_paid,
            reference_type: 'repair',
            reference_id: ticketNumber,
            description: `عربون استلام أمر صيانة #${ticketNumber} (${data.customer_name})`,
            created_at: nowStr,
          },
          ...state.treasuryTransactions,
        ];

        newShifts = state.shifts.map((s) => {
          if (s.id === activeShift?.id) {
            const newDeposits = s.repair_deposits_total + data.deposit_paid;
            const newExpected = s.opening_cash + s.cash_sales_total + newDeposits + s.repair_collections_total - s.expenses_total;
            return {
              ...s,
              repair_deposits_total: newDeposits,
              expected_closing_cash: newExpected,
            };
          }
          return s;
        });
      }

      soundEffects.playSuccessChime(state.audioEnabled);

      persistState({
        ...state,
        repairs: [newOrder, ...state.repairs],
        treasuries: newTreasuries,
        treasuryTransactions: newTxs,
        shifts: newShifts,
        activityLogs: [
          {
            id: `act-${Date.now()}`,
            user_name: 'فني الاستقبال',
            action: 'استلام جهاز صيانة',
            entity_type: 'RepairOrder',
            entity_id: ticketNumber,
            description: `فتح أمر صيانة جديد #${ticketNumber} للعميل ${data.customer_name}`,
            created_at: nowStr,
          },
          ...state.activityLogs,
        ],
      });

      return newOrder;
    },
    [state, activeShift, persistState]
  );

  // Repairs: Update Status
  const updateRepairStatus = useCallback(
    (ticketId: string, newStatus: RepairStatus) => {
      const order = state.repairs.find((r) => r.id === ticketId);
      if (!order) return;

      const nowStr = new Date().toISOString().replace('T', ' ').substring(0, 16);
      let updatedProducts = state.products;
      let updatedTreasuries = state.treasuries;
      let updatedTxs = state.treasuryTransactions;
      let updatedShifts = state.shifts;

      // Restitution if cancelled
      if (newStatus === 'cancelled' && order.status !== 'cancelled' && order.parts_used.length > 0) {
        updatedProducts = state.products.map((p) => {
          const used = order.parts_used.find((u) => u.product_id === p.id);
          if (used) {
            const currentStock = p.branch_stocks[order.branch_id] || 0;
            return {
              ...p,
              branch_stocks: {
                ...p.branch_stocks,
                [order.branch_id]: currentStock + used.quantity,
              },
            };
          }
          return p;
        });
      }

      // Final payment collection on delivery
      if (newStatus === 'delivered' && order.status !== 'delivered') {
        const remainingToPay = Math.max(0, order.final_cost - order.deposit_paid);
        if (remainingToPay > 0) {
          updatedTreasuries = state.treasuries.map((t) => {
            if (t.type === 'cash_drawer' && t.branch_id === order.branch_id) {
              return { ...t, balance: t.balance + remainingToPay };
            }
            return t;
          });

          updatedTxs = [
            {
              id: `tx-${Date.now()}-rep-del`,
              treasury_id: 'treasury-drawer-1',
              treasury_name: 'درج الكاشير - الفرع الرئيسي',
              type: 'deposit',
              amount: remainingToPay,
              reference_type: 'repair',
              reference_id: order.ticket_number,
              description: `تحصيل متبقي تكلفة صيانة #${order.ticket_number} عند التسليم للعميل`,
              created_at: nowStr,
            },
            ...state.treasuryTransactions,
          ];

          updatedShifts = state.shifts.map((s) => {
            if (s.id === activeShift?.id) {
              const newColl = s.repair_collections_total + remainingToPay;
              const newExpected = s.opening_cash + s.cash_sales_total + s.repair_deposits_total + newColl - s.expenses_total;
              return {
                ...s,
                repair_collections_total: newColl,
                expected_closing_cash: newExpected,
              };
            }
            return s;
          });
        }
      }

      const updatedRepairs = state.repairs.map((r) => {
        if (r.id === ticketId) {
          return {
            ...r,
            status: newStatus,
            updated_at: nowStr,
          };
        }
        return r;
      });

      soundEffects.playSuccessChime(state.audioEnabled);

      persistState({
        ...state,
        repairs: updatedRepairs,
        products: updatedProducts,
        treasuries: updatedTreasuries,
        treasuryTransactions: updatedTxs,
        shifts: updatedShifts,
        activityLogs: [
          {
            id: `act-${Date.now()}`,
            user_name: 'مهندس الصيانة',
            action: 'تغيير حالة الصيانة',
            entity_type: 'RepairOrder',
            entity_id: order.ticket_number,
            description: `تغيير حالة أمر الصيانة #${order.ticket_number} إلى (${newStatus})`,
            created_at: nowStr,
          },
          ...state.activityLogs,
        ],
      });
    },
    [state, activeShift, persistState]
  );

  // Repairs: Add Spare Part
  const addSparePartToRepair = useCallback(
    (ticketId: string, productId: string, quantity: number) => {
      const order = state.repairs.find((r) => r.id === ticketId);
      const product = state.products.find((p) => p.id === productId);
      if (!order || !product) return;

      const branchStock = product.branch_stocks[order.branch_id] || 0;
      if (branchStock < quantity) {
        soundEffects.playErrorBuzz(state.audioEnabled);
        alert(`الكمية المتاحة من قطعة الغيار في هذا الفرع (${branchStock}) غير كافية.`);
        return;
      }

      const nowStr = new Date().toISOString().replace('T', ' ').substring(0, 16);
      const partCost = product.selling_price * quantity;

      // Deduct stock
      const newProducts = state.products.map((p) => {
        if (p.id === productId) {
          return {
            ...p,
            branch_stocks: {
              ...p.branch_stocks,
              [order.branch_id]: branchStock - quantity,
            },
          };
        }
        return p;
      });

      const newPartUsed: RepairPartUsed = {
        product_id: product.id,
        product_name: product.name_ar,
        quantity,
        unit_price: product.selling_price,
        deducted_at: nowStr,
      };

      const updatedPartsUsed = [...order.parts_used, newPartUsed];
      const newPartsCost = order.parts_cost + partCost;
      const newFinalCost = order.estimated_cost + order.labor_cost + newPartsCost;

      const newRepairs = state.repairs.map((r) => {
        if (r.id === ticketId) {
          return {
            ...r,
            parts_cost: newPartsCost,
            final_cost: newFinalCost,
            parts_used: updatedPartsUsed,
            updated_at: nowStr,
          };
        }
        return r;
      });

      soundEffects.playScannerBeep(state.audioEnabled);

      persistState({
        ...state,
        products: newProducts,
        repairs: newRepairs,
        activityLogs: [
          {
            id: `act-${Date.now()}`,
            user_name: 'فني الصيانة',
            action: 'إضافة قطعة غيار',
            entity_type: 'RepairOrder',
            entity_id: order.ticket_number,
            description: `صرف قطعة غيار (${product.name_ar}) لأمر الصيانة #${order.ticket_number}`,
            created_at: nowStr,
          },
          ...state.activityLogs,
        ],
      });
    },
    [state, persistState]
  );

  // Cashier Shifts: Open Shift
  const openShift = useCallback(
    (cashierName: string, openingCash: number) => {
      const nowStr = new Date().toISOString().replace('T', ' ').substring(0, 16);
      const shiftNumber = 1000 + state.shifts.length + 1;

      const newShift: Shift = {
        id: `shift-${shiftNumber}`,
        shift_number: shiftNumber,
        branch_id: state.selectedBranchId,
        cashier_id: 'usr-cashier-1',
        cashier_name: cashierName,
        status: 'open',
        opening_cash: openingCash,
        opened_at: nowStr,
        expected_closing_cash: openingCash,
        cash_sales_total: 0,
        card_sales_total: 0,
        repair_deposits_total: 0,
        repair_collections_total: 0,
        expenses_total: 0,
      };

      // Adjust drawer balance to match opening cash float
      const newTreasuries = state.treasuries.map((t) => {
        if (t.type === 'cash_drawer' && t.branch_id === state.selectedBranchId) {
          return { ...t, balance: openingCash };
        }
        return t;
      });

      soundEffects.playSuccessChime(state.audioEnabled);

      persistState({
        ...state,
        shifts: [newShift, ...state.shifts],
        treasuries: newTreasuries,
        treasuryTransactions: [
          {
            id: `tx-${Date.now()}-open-shift`,
            treasury_id: 'treasury-drawer-1',
            treasury_name: 'درج الكاشير - الفرع الرئيسي',
            type: 'deposit',
            amount: openingCash,
            reference_type: 'manual',
            description: `عهدة افتتاح الوردية الجديدة #${shiftNumber} للكاشير ${cashierName}`,
            created_at: nowStr,
          },
          ...state.treasuryTransactions,
        ],
        activityLogs: [
          {
            id: `act-${Date.now()}`,
            user_name: cashierName,
            action: 'افتتاح وردية',
            entity_type: 'Shift',
            entity_id: `shift-${shiftNumber}`,
            description: `افتتاح الوردية #${shiftNumber} برصيد عهدة ${openingCash} ج.م`,
            created_at: nowStr,
          },
          ...state.activityLogs,
        ],
      });
    },
    [state, persistState]
  );

  // Cashier Shifts: Close Shift
  const closeShift = useCallback(
    (shiftId: string, actualClosingCash: number, closingNotes?: string) => {
      const shift = state.shifts.find((s) => s.id === shiftId);
      if (!shift) return;

      const nowStr = new Date().toISOString().replace('T', ' ').substring(0, 16);
      const variance = actualClosingCash - shift.expected_closing_cash;

      const newShifts = state.shifts.map((s) => {
        if (s.id === shiftId) {
          return {
            ...s,
            status: 'closed' as const,
            actual_closing_cash: actualClosingCash,
            variance,
            closed_at: nowStr,
            closing_notes: closingNotes,
          };
        }
        return s;
      });

      soundEffects.playSuccessChime(state.audioEnabled);

      persistState({
        ...state,
        shifts: newShifts,
        activityLogs: [
          {
            id: `act-${Date.now()}`,
            user_name: shift.cashier_name,
            action: 'إغلاق ومطابقة الوردية',
            entity_type: 'Shift',
            entity_id: shift.id,
            description: `إغلاق الوردية #${shift.shift_number} (الفعلي: ${actualClosingCash} ج.م، المتوقع: ${shift.expected_closing_cash} ج.م، الفارق: ${variance} ج.م)`,
            created_at: nowStr,
          },
          ...state.activityLogs,
        ],
      });
    },
    [state, persistState]
  );

  // Finance: Transfer Funds
  const transferTreasuryFunds = useCallback(
    (fromTreasuryId: string, toTreasuryId: string, amount: number, notes?: string) => {
      if (fromTreasuryId === toTreasuryId) {
        throw new Error('لا يمكن التحويل لنفس الخزينة.');
      }
      if (amount <= 0) {
        throw new Error('المبلغ يجب أن يكون أكبر من الصفر.');
      }

      const fromT = state.treasuries.find((t) => t.id === fromTreasuryId);
      const toT = state.treasuries.find((t) => t.id === toTreasuryId);

      if (!fromT || !toT) {
        throw new Error('إحدى الخزائن المحددة غير صالحة.');
      }

      if (fromT.balance < amount) {
        throw new Error(`الرصيد المتاح في (${fromT.name}) غير كافٍ. الرصيد الحالي: ${fromT.balance} ج.م`);
      }

      const nowStr = new Date().toISOString().replace('T', ' ').substring(0, 16);

      const newTreasuries = state.treasuries.map((t) => {
        if (t.id === fromTreasuryId) {
          return { ...t, balance: t.balance - amount };
        }
        if (t.id === toTreasuryId) {
          return { ...t, balance: t.balance + amount };
        }
        return t;
      });

      const newTxs: TreasuryTransaction[] = [
        {
          id: `tx-${Date.now()}-out`,
          treasury_id: fromTreasuryId,
          treasury_name: fromT.name,
          type: 'transfer_out',
          amount,
          reference_type: 'transfer',
          description: `تحويل صادر إلى (${toT.name}) ${notes ? '- ' + notes : ''}`,
          created_at: nowStr,
        },
        {
          id: `tx-${Date.now()}-in`,
          treasury_id: toTreasuryId,
          treasury_name: toT.name,
          type: 'transfer_in',
          amount,
          reference_type: 'transfer',
          description: `تحويل وارد من (${fromT.name}) ${notes ? '- ' + notes : ''}`,
          created_at: nowStr,
        },
      ];

      soundEffects.playSuccessChime(state.audioEnabled);

      persistState({
        ...state,
        treasuries: newTreasuries,
        treasuryTransactions: [...newTxs, ...state.treasuryTransactions],
        activityLogs: [
          {
            id: `act-${Date.now()}`,
            user_name: 'أمين الخزينة',
            action: 'تحويل أموال بين الخزائن',
            entity_type: 'TreasuryTransfer',
            entity_id: `tr-${Date.now()}`,
            description: `تحويل مبلغ ${amount} ج.م من ${fromT.name} إلى ${toT.name}`,
            created_at: nowStr,
          },
          ...state.activityLogs,
        ],
      });
    },
    [state, persistState]
  );

  // Finance: Log Expense
  const logExpense = useCallback(
    (category: string, amount: number, treasuryId: string, description: string) => {
      if (amount <= 0) {
        throw new Error('قيمة المصروف يجب أن تكون أكبر من الصفر.');
      }

      const treasury = state.treasuries.find((t) => t.id === treasuryId);
      if (!treasury) {
        throw new Error('الخزينة المحددة غير موجودة.');
      }

      if (treasury.balance < amount) {
        throw new Error(`رصيد الخزينة (${treasury.balance} ج.م) غير كافٍ لسداد المصروف (${amount} ج.م).`);
      }

      const nowStr = new Date().toISOString().replace('T', ' ').substring(0, 16);

      const newTreasuries = state.treasuries.map((t) => {
        if (t.id === treasuryId) {
          return { ...t, balance: t.balance - amount };
        }
        return t;
      });

      const newExpense: Expense = {
        id: `exp-${Date.now()}`,
        category,
        amount,
        treasury_id: treasuryId,
        treasury_name: treasury.name,
        description,
        created_at: nowStr,
      };

      // If drawer expense during open shift, track it
      let newShifts = state.shifts;
      if (treasury.type === 'cash_drawer' && activeShift) {
        newShifts = state.shifts.map((s) => {
          if (s.id === activeShift.id) {
            const newExpTotal = s.expenses_total + amount;
            const newExpected = s.opening_cash + s.cash_sales_total + s.repair_deposits_total + s.repair_collections_total - newExpTotal;
            return {
              ...s,
              expenses_total: newExpTotal,
              expected_closing_cash: newExpected,
            };
          }
          return s;
        });
      }

      soundEffects.playPrinterFeed(state.audioEnabled);

      persistState({
        ...state,
        treasuries: newTreasuries,
        expenses: [newExpense, ...state.expenses],
        shifts: newShifts,
        treasuryTransactions: [
          {
            id: `tx-${Date.now()}-exp`,
            treasury_id: treasuryId,
            treasury_name: treasury.name,
            type: 'withdrawal',
            amount,
            reference_type: 'expense',
            description: `سداد مصروفات (${category}): ${description}`,
            created_at: nowStr,
          },
          ...state.treasuryTransactions,
        ],
        activityLogs: [
          {
            id: `act-${Date.now()}`,
            user_name: 'الكاشير',
            action: 'تسجيل مصروف',
            entity_type: 'Expense',
            entity_id: newExpense.id,
            description: `تسجيل مصروف ${category} بقيمة ${amount} ج.م خصماً من ${treasury.name}`,
            created_at: nowStr,
          },
          ...state.activityLogs,
        ],
      });
    },
    [state, activeShift, persistState]
  );

  // Inventory: Instant Warranty & IMEI Check
  const checkWarranty = useCallback(
    (imeiNumber: string) => {
      const trimmed = imeiNumber.trim();
      const item = state.imeis.find((i) => i.imei_number === trimmed);
      if (!item) {
        return { found: false };
      }

      const product = state.products.find((p) => p.id === item.product_id);
      if (!item.warranty_end_date) {
        return { found: true, item, product, isExpired: false, daysRemaining: undefined };
      }

      const now = new Date();
      const end = new Date(item.warranty_end_date);
      const diffTime = end.getTime() - now.getTime();
      const daysRemaining = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      const isExpired = daysRemaining <= 0;

      return {
        found: true,
        item,
        product,
        isExpired,
        daysRemaining: Math.max(0, daysRemaining),
      };
    },
    [state.imeis, state.products]
  );

  // Inventory: Register New IMEI
  const registerNewImei = useCallback(
    (productId: string, imeiNumber?: string): ImeiItem => {
      const product = state.products.find((p) => p.id === productId);
      if (!product) throw new Error('المنتج غير موجود.');

      const serial = imeiNumber?.trim() || generateFictionalImei();
      const nowStr = new Date().toISOString().split('T')[0];

      const newItem: ImeiItem = {
        id: `imei-${Date.now()}`,
        product_id: product.id,
        product_name: product.name_ar,
        imei_number: serial,
        branch_id: state.selectedBranchId,
        status: 'available',
        purchase_invoice_no: `PUR-2026-MANUAL`,
        purchase_date: nowStr,
      };

      const currentStock = product.branch_stocks[state.selectedBranchId] || 0;
      const newProducts = state.products.map((p) => {
        if (p.id === productId) {
          return {
            ...p,
            branch_stocks: {
              ...p.branch_stocks,
              [state.selectedBranchId]: currentStock + 1,
            },
          };
        }
        return p;
      });

      persistState({
        ...state,
        products: newProducts,
        imeis: [newItem, ...state.imeis],
      });

      return newItem;
    },
    [state, persistState]
  );

  return (
    <StoreContext.Provider
      value={{
        state,
        isHydrated,
        selectedBranch,
        activeShift,
        setSelectedBranchId,
        setCurrentRole,
        setAudioEnabled,
        resetDemoState,
        markNotificationRead,
        addToCart,
        updateCartQuantity,
        updateCartItemImei,
        applyCartItemDiscount,
        removeFromCart,
        clearCart,
        cartSubtotal,
        cartItemsCount,
        completeCheckout,
        createRepairTicket,
        updateRepairStatus,
        addSparePartToRepair,
        openShift,
        closeShift,
        transferTreasuryFunds,
        logExpense,
        checkWarranty,
        registerNewImei,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const context = useContext(StoreContext);
  if (!context) {
    throw new Error('useStore must be used within a StoreProvider');
  }
  return context;
}
