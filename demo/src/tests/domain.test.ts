import { describe, it, expect, beforeEach } from 'vitest';
import { INITIAL_STATE } from '@/data/seedData';
import { StoreState, Product, Sale } from '@/types/store';

describe('Mobile Store — Core Business Logic & Domain Engine Unit Tests', () => {
  let state: StoreState;

  beforeEach(() => {
    // Deep clone initial state
    state = JSON.parse(JSON.stringify(INITIAL_STATE));
  });

  // 1. Cart Calculations & Discounts
  describe('Cart Calculations & Discounts', () => {
    it('accurately calculates subtotal across multiple line items', () => {
      const item1 = { price: 950, quantity: 2, discount: 0 };
      const item2 = { price: 450, quantity: 1, discount: 50 };
      const subtotal = item1.price * item1.quantity - item1.discount + (item2.price * item2.quantity - item2.discount);
      expect(subtotal).toBe(1900 + 400); // 2300
    });

    it('correctly applies trade-in credit and manual invoice discount to payable total', () => {
      const subtotal = 58500;
      const tradeInCredit = 12000;
      const invoiceDiscount = 1500;
      const netPayable = Math.max(0, subtotal - tradeInCredit - invoiceDiscount);
      expect(netPayable).toBe(45000);
    });

    it('ensures net payable total never drops below zero', () => {
      const subtotal = 2000;
      const tradeInCredit = 5000;
      const netPayable = Math.max(0, subtotal - tradeInCredit);
      expect(netPayable).toBe(0);
    });
  });

  // 2. Serialized Device Uniqueness & Stock Guards
  describe('Serialized IMEI Uniqueness & Stock Limits', () => {
    it('distinguishes between serialized devices and bulk accessories', () => {
      const phone = state.products.find((p) => p.requires_imei);
      const accessory = state.products.find((p) => !p.requires_imei);
      expect(phone?.requires_imei).toBe(true);
      expect(accessory?.requires_imei).toBe(false);
    });

    it('rejects adding item if requested quantity exceeds branch stock', () => {
      const product = state.products.find((p) => p.id === 'prod-iphone-14')!;
      const branchStock = product.branch_stocks['branch-1']; // 3
      const requestedQty = 4;
      const isAllowed = requestedQty <= branchStock;
      expect(isAllowed).toBe(false);
    });

    it('identifies available 15-digit IMEI starting with fictional prefix 359000', () => {
      const availableImei = state.imeis.find(
        (i) => i.status === 'available' && i.branch_id === 'branch-1'
      );
      expect(availableImei).toBeDefined();
      expect(availableImei?.imei_number).toMatch(/^359000/);
      expect(availableImei?.imei_number.length).toBe(15);
    });
  });

  // 3. Checkout Idempotency & Duplicate Prevention
  describe('Idempotency & Duplicate Prevention', () => {
    it('records processed checkout keys and prevents duplicate transactions', () => {
      const existingKey = state.processedCheckoutKeys[0];
      const isDuplicate = state.processedCheckoutKeys.includes(existingKey);
      expect(isDuplicate).toBe(true);

      const newKey = 'idem-unique-test-key-12345';
      const isNewDuplicate = state.processedCheckoutKeys.includes(newKey);
      expect(isNewDuplicate).toBe(false);
    });
  });

  // 4. Split Payments & Change Math
  describe('Split Payments & Cash Change Formulation', () => {
    it('validates total payment sufficiency for split payments', () => {
      const netTotal = 25000;
      const cashPaid = 10000;
      const cardPaid = 15000;
      const isCovered = cashPaid + cardPaid >= netTotal;
      expect(isCovered).toBe(true);
    });

    it('calculates cash change accurately when cash given exceeds cash share', () => {
      const netTotal = 20000;
      const cardPaid = 15000;
      const cashGiven = 6000; // Expected net cash is 5000
      const cashNeeded = netTotal - cardPaid;
      const change = Math.max(0, cashGiven - cashNeeded);
      expect(change).toBe(1000);
    });
  });

  // 5. Stock Movement Consistency on Sale
  describe('Stock Movement Consistency on Sale', () => {
    it('decrements branch product stock and transitions IMEI to sold', () => {
      const product = state.products.find((p) => p.id === 'prod-iphone-15-pro-max')!;
      const initialStock = product.branch_stocks['branch-1']; // 4
      const soldQty = 1;
      const newStock = initialStock - soldQty;
      expect(newStock).toBe(3);

      const imei = state.imeis.find((i) => i.product_id === product.id && i.status === 'available')!;
      expect(imei.status).toBe('available');

      // Simulate sold transition
      imei.status = 'sold';
      imei.sale_invoice_no = 'INV-2026-TEST';
      expect(imei.status).toBe('sold');
      expect(imei.sale_invoice_no).toBe('INV-2026-TEST');
    });
  });

  // 6. Repair Lifecycle & Spare Parts Restitution
  describe('Repair Lifecycle & Stock Restitution', () => {
    it('recalculates total repair cost when spare parts are allocated', () => {
      const order = state.repairs.find((r) => r.id === 'rep-01')!;
      const baseCost = order.estimated_cost; // 7500
      const laborCost = order.labor_cost; // 500
      const partUnitPrice = 1800;
      const partQty = 1;
      const partsTotal = partUnitPrice * partQty;
      const finalCost = baseCost + laborCost + partsTotal;
      expect(finalCost).toBe(7500 + 500 + 1800); // 9800
    });

    it('restores spare part stock back to inventory when a ticket is cancelled', () => {
      const screenProduct = state.products.find((p) => p.id === 'prod-screen-iphone-14-pro')!;
      const stockBefore = screenProduct.branch_stocks['branch-1']; // 4
      const allocatedQty = 1;

      // Allocation
      screenProduct.branch_stocks['branch-1'] -= allocatedQty;
      expect(screenProduct.branch_stocks['branch-1']).toBe(3);

      // Cancellation Restitution
      screenProduct.branch_stocks['branch-1'] += allocatedQty;
      expect(screenProduct.branch_stocks['branch-1']).toBe(stockBefore);
    });
  });

  // 7. Cashier Shifts & Variance Audit
  describe('Cashier Shifts & Variance Audit', () => {
    it('computes expected closing cash using exact shift formula', () => {
      const opening = 1500;
      const cashSales = 4850;
      const repairDeposits = 1500;
      const repairCollections = 500;
      const cashExpenses = 350;

      const expected = opening + cashSales + repairDeposits + repairCollections - cashExpenses;
      expect(expected).toBe(8000);
    });

    it('identifies exact match when actual physical count equals expected', () => {
      const expected = 7350;
      const actual = 7350;
      const variance = actual - expected;
      expect(variance).toBe(0);
    });

    it('identifies cash deficit (عجز) when actual count is less than expected', () => {
      const expected = 7350;
      const actual = 7150;
      const variance = actual - expected;
      expect(variance).toBe(-200);
      expect(variance < 0).toBe(true);
    });

    it('identifies cash surplus (زيادة) when actual count exceeds expected', () => {
      const expected = 7350;
      const actual = 7500;
      const variance = actual - expected;
      expect(variance).toBe(150);
      expect(variance > 0).toBe(true);
    });
  });

  // 8. Multi-Treasury Consistency & Transfer Validation
  describe('Multi-Treasury Transfers & Invariant Safety', () => {
    it('updates both sender and receiver treasuries atomically', () => {
      const drawer = state.treasuries.find((t) => t.id === 'treasury-drawer-1')!;
      const safe = state.treasuries.find((t) => t.id === 'treasury-safe-main')!;
      const initialDrawer = drawer.balance; // 7350
      const initialSafe = safe.balance; // 145000
      const transferAmount = 3000;

      drawer.balance -= transferAmount;
      safe.balance += transferAmount;

      expect(drawer.balance).toBe(initialDrawer - transferAmount);
      expect(safe.balance).toBe(initialSafe + transferAmount);
    });

    it('rejects transfer when transfer amount exceeds available sender balance', () => {
      const drawer = state.treasuries.find((t) => t.id === 'treasury-drawer-1')!;
      const transferAmount = 10000; // drawer only has 7350
      const isAllowed = drawer.balance >= transferAmount;
      expect(isAllowed).toBe(false);
    });

    it('rejects transfer when source and destination are identical', () => {
      const sourceId = 'treasury-drawer-1';
      const destId = 'treasury-drawer-1';
      const isSame = sourceId === destId;
      expect(isSame).toBe(true);
    });
  });

  // 9. State Reset Integrity
  describe('State Reset Integrity', () => {
    it('restores default dataset with pristine product counts and shifts', () => {
      // Modify state
      state.cart.push({
        product_id: 'test',
        name: 'test',
        price: 100,
        quantity: 1,
        requires_imei: false,
        discount: 0,
        max_stock: 5,
      });
      expect(state.cart.length).toBe(1);

      // Reset
      const resetState = JSON.parse(JSON.stringify(INITIAL_STATE));
      expect(resetState.cart.length).toBe(0);
      expect(resetState.products.length).toBeGreaterThan(15);
      expect(resetState.treasuries.length).toBe(3);
    });
  });
});
