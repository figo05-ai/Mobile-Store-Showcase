export function formatCurrency(amount: number): string {
  const formatted = new Intl.NumberFormat('en-US', {
    maximumFractionDigits: 2,
    minimumFractionDigits: 0,
  }).format(amount);
  return `${formatted} ج.م`;
}

export function formatDateTime(isoStringOrDate: string | Date): string {
  try {
    const d = typeof isoStringOrDate === 'string' ? new Date(isoStringOrDate) : isoStringOrDate;
    if (isNaN(d.getTime())) return String(isoStringOrDate);
    return new Intl.DateTimeFormat('ar-EG', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(d);
  } catch {
    return String(isoStringOrDate);
  }
}

export function formatDate(isoStringOrDate: string | Date): string {
  try {
    const d = typeof isoStringOrDate === 'string' ? new Date(isoStringOrDate) : isoStringOrDate;
    if (isNaN(d.getTime())) return String(isoStringOrDate);
    return new Intl.DateTimeFormat('ar-EG', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    }).format(d);
  } catch {
    return String(isoStringOrDate);
  }
}

export function generateInvoiceNumber(existingCount: number): string {
  const num = (existingCount + 1).toString().padStart(4, '0');
  return `INV-2026-${num}`;
}

export function generateRepairTicketNumber(existingCount: number): string {
  const num = 200000 + existingCount + 1;
  return `REP-${num}`;
}

export function generateFictionalImei(): string {
  const prefix = '359000100';
  const randomSuffix = Math.floor(100000 + Math.random() * 900000).toString();
  return `${prefix}${randomSuffix}`;
}
