export type UserRole = 'cashier' | 'manager';

export interface Branch {
  id: string;
  name: string;
  code: string;
  phone: string;
  address: string;
  is_active: boolean;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  icon: string;
}

export interface Product {
  id: string;
  name: string;
  name_ar: string;
  barcode: string;
  sku: string;
  category_id: string;
  brand: string;
  cost_price: number;
  selling_price: number;
  min_selling_price: number;
  requires_imei: boolean;
  reorder_point: number;
  warranty_months: number;
  branch_stocks: Record<string, number>; // branchId -> stock
}

export type ImeiStatus = 'available' | 'sold' | 'in_repair' | 'damaged';

export interface ImeiItem {
  id: string;
  product_id: string;
  product_name: string;
  imei_number: string; // 15 digits 359000000000***
  branch_id: string;
  status: ImeiStatus;
  purchase_invoice_no: string;
  purchase_date: string;
  sale_invoice_no?: string;
  sale_date?: string;
  warranty_end_date?: string;
  customer_name?: string;
}

export interface Contact {
  id: string;
  name: string;
  phone: string;
  type: 'customer' | 'supplier' | 'technician';
  address: string;
  current_balance: number;
}

export interface CartItem {
  product_id: string;
  name: string;
  price: number;
  quantity: number;
  requires_imei: boolean;
  selected_imei?: string;
  discount: number;
  max_stock: number;
}

export type PaymentMethod = 'cash' | 'card' | 'split';

export interface SaleItem {
  product_id: string;
  product_name: string;
  barcode: string;
  quantity: number;
  unit_price: number;
  discount: number;
  subtotal: number;
  imei_number?: string;
}

export interface Sale {
  id: string;
  invoice_number: string;
  idempotency_key: string;
  branch_id: string;
  cashier_id: string;
  cashier_name: string;
  shift_id: string;
  customer_id?: string;
  customer_name?: string;
  items: SaleItem[];
  subtotal: number;
  trade_in_amount: number;
  trade_in_description?: string;
  discount_amount: number;
  tax_amount: number; // 14% VAT
  total_amount: number;
  payment_method: PaymentMethod;
  cash_paid: number;
  card_paid: number;
  change_amount: number;
  status: 'completed' | 'refunded';
  created_at: string;
}

export type RepairStatus =
  | 'received'
  | 'diagnosed'
  | 'in_progress'
  | 'ready_for_delivery'
  | 'delivered'
  | 'cancelled';

export interface RepairPartUsed {
  product_id: string;
  product_name: string;
  quantity: number;
  unit_price: number;
  deducted_at: string;
}

export interface RepairOrder {
  id: string;
  ticket_number: string; // e.g. "REP-200045"
  branch_id: string;
  customer_name: string;
  customer_phone: string;
  device_brand: string;
  device_model: string;
  passcode_or_pattern: string;
  reported_defects: string;
  technician_notes?: string;
  status: RepairStatus;
  estimated_cost: number;
  labor_cost: number;
  deposit_paid: number;
  parts_cost: number;
  final_cost: number;
  parts_used: RepairPartUsed[];
  expected_delivery_date: string;
  created_at: string;
  updated_at: string;
}

export interface Shift {
  id: string;
  shift_number: number;
  branch_id: string;
  cashier_id: string;
  cashier_name: string;
  status: 'open' | 'closed';
  opening_cash: number;
  opened_at: string;
  closed_at?: string;
  expected_closing_cash: number;
  actual_closing_cash?: number;
  variance?: number;
  cash_sales_total: number;
  card_sales_total: number;
  repair_deposits_total: number;
  repair_collections_total: number;
  expenses_total: number;
  closing_notes?: string;
}

export type TreasuryType = 'cash_drawer' | 'main_safe' | 'bank_account';

export interface Treasury {
  id: string;
  name: string;
  type: TreasuryType;
  branch_id?: string;
  balance: number;
  currency: 'EGP';
}

export interface TreasuryTransaction {
  id: string;
  treasury_id: string;
  treasury_name: string;
  type: 'deposit' | 'withdrawal' | 'transfer_in' | 'transfer_out';
  amount: number;
  reference_type: 'sale' | 'repair' | 'expense' | 'transfer' | 'manual';
  reference_id?: string;
  description: string;
  created_at: string;
}

export interface Expense {
  id: string;
  category: string;
  amount: number;
  treasury_id: string;
  treasury_name: string;
  description: string;
  created_at: string;
}

export interface ActivityLog {
  id: string;
  user_name: string;
  action: string;
  entity_type: string;
  entity_id: string;
  description: string;
  created_at: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'danger';
  timestamp: string;
  read: boolean;
}

export interface StoreState {
  version: number;
  selectedBranchId: string;
  currentRole: UserRole;
  branches: Branch[];
  categories: Category[];
  products: Product[];
  imeis: ImeiItem[];
  contacts: Contact[];
  cart: CartItem[];
  sales: Sale[];
  repairs: RepairOrder[];
  shifts: Shift[];
  treasuries: Treasury[];
  treasuryTransactions: TreasuryTransaction[];
  expenses: Expense[];
  activityLogs: ActivityLog[];
  notifications: NotificationItem[];
  processedCheckoutKeys: string[];
  audioEnabled: boolean;
}
