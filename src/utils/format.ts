import dayjs from 'dayjs';

/** Decimal strings from the API ("42000.00") in Egyptian pounds (or the row's currency). */
export function formatMoney(value: string | number | null | undefined, currency = 'EGP'): string {
  const n = Number(value);
  return value == null || value === '' || !Number.isFinite(n) ? '—' : `${n.toLocaleString(undefined, { maximumFractionDigits: 2 })} ${currency}`;
}

export function formatDateTime(value: string | null | undefined): string {
  return value ? dayjs(value).format('YYYY-MM-DD HH:mm') : '—';
}

export function formatDate(value: string | null | undefined): string {
  return value ? dayjs(value).format('YYYY-MM-DD') : '—';
}

/** "21 December 2026" / "٢١ ديسمبر ٢٠٢٦" — for public pages, where an ISO date reads too technical. */
export function formatLongDate(value: string | null | undefined, language: 'ar' | 'en'): string {
  if (!value) return '';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '' : new Intl.DateTimeFormat(language === 'ar' ? 'ar-EG' : 'en-GB', { dateStyle: 'long' }).format(date);
}

export function formatNumber(value: number | null | undefined): string {
  return value == null ? '—' : value.toLocaleString();
}

export function formatBytes(bytes: number | null | undefined): string {
  if (!bytes) return '—';
  const units = ['B', 'KB', 'MB', 'GB'];
  const i = Math.min(units.length - 1, Math.floor(Math.log(bytes) / Math.log(1024)));
  return `${(bytes / 1024 ** i).toFixed(i ? 1 : 0)} ${units[i]}`;
}

/**
 * Translate an enum value when a label exists, otherwise show the raw value —
 * backend enums can grow without notice.
 */
export function enumLabel(t: (key: string) => string, prefix: string, value: string | null | undefined): string {
  if (!value) return '—';
  const key = `${prefix}.${value}`;
  const label = t(key);
  return label === key ? value.replace(/[_-]/g, ' ') : label;
}

/** Drops empty filter values so they never reach the query string. */
export function cleanParams<T extends Record<string, unknown>>(params: T): Partial<T> {
  return Object.fromEntries(
    Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== '' && v !== 'all'),
  ) as Partial<T>;
}
