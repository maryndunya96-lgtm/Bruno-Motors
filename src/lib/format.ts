import { format, formatDistanceToNow, parseISO } from 'date-fns';

export function formatCurrency(
  amount: number | string | null | undefined,
  currency = 'MWK',
  options: { compact?: boolean } = {}
): string {
  const value = typeof amount === 'string' ? Number(amount) : amount;
  if (value === null || value === undefined || Number.isNaN(value)) return '—';
  if (options.compact && Math.abs(value) >= 1_000_000) {
    return `${currency} ${(value / 1_000_000).toFixed(1)}M`;
  }
  if (options.compact && Math.abs(value) >= 1_000) {
    return `${currency} ${(value / 1_000).toFixed(0)}K`;
  }
  return `${currency} ${value.toLocaleString('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })}`;
}

export function formatNumber(value: number | null | undefined): string {
  if (value === null || value === undefined || Number.isNaN(value)) return '—';
  return value.toLocaleString('en-US');
}

export function formatDate(value: string | Date | null | undefined, pattern = 'dd MMM yyyy'): string {
  if (!value) return '—';
  try {
    const date = typeof value === 'string' ? parseISO(value) : value;
    return format(date, pattern);
  } catch {
    return '—';
  }
}

export function formatDateTime(value: string | Date | null | undefined): string {
  return formatDate(value, 'dd MMM yyyy, HH:mm');
}

export function timeAgo(value: string | null | undefined): string {
  if (!value) return '';
  try {
    return formatDistanceToNow(parseISO(value), { addSuffix: true });
  } catch {
    return '';
  }
}

export function daysBetween(start: string, end: string): number {
  const startDate = parseISO(start);
  const endDate = parseISO(end);
  const diff = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));
  return Number.isFinite(diff) ? diff : 0;
}

export function todayISO(): string {
  const now = new Date();
  const offset = now.getTimezoneOffset();
  return new Date(now.getTime() - offset * 60 * 1000).toISOString().slice(0, 10);
}

export function addDaysISO(iso: string, days: number): string {
  const date = parseISO(iso);
  date.setDate(date.getDate() + days);
  return date.toISOString().slice(0, 10);
}

export function initials(name: string | null | undefined): string {
  if (!name) return 'BM';
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}

export function titleCase(value: string | null | undefined): string {
  if (!value) return '';
  return value
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

export function truncate(value: string, max = 120): string {
  if (value.length <= max) return value;
  return `${value.slice(0, max).trimEnd()}…`;
}

export function downloadCsv(filename: string, rows: (string | number | null)[][]) {
  if (typeof document === 'undefined') return false;
  const escape = (cell: string | number | null) => {
    const text = cell === null || cell === undefined ? '' : String(cell);
    return `"${text.replace(/"/g, '""')}"`;
  };
  const csv = rows.map((row) => row.map(escape).join(',')).join('\r\n');
  const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
  return true;
}
