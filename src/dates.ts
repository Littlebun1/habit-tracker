/**
 * 日期工具。所有日期键都是本地日历日 YYYY-MM-DD（零填充），
 * 因此字符串比较 == 时间顺序比较。
 */

const pad = (n: number) => String(n).padStart(2, '0');

/** Date -> "YYYY-MM-DD"（本地时区） */
export function toKey(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** 今天 "YYYY-MM-DD" */
export function todayKey(): string {
  return toKey(new Date());
}

/** "YYYY-MM-DD" -> Date（本地时区，午夜） */
export function parseKey(key: string): Date {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
}

/** 加 n 天（可为负） */
export function addDays(d: Date, n: number): Date {
  const r = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  r.setDate(r.getDate() + n);
  return r;
}

/** b - a 的整天数 */
export function daysBetween(a: string, b: string): number {
  const ms = parseKey(b).getTime() - parseKey(a).getTime();
  return Math.round(ms / 86400000);
}

export const WEEKDAY_LABELS = ['日', '一', '二', '三', '四', '五', '六'];

/** "2026年11月26日 周四" */
export function formatFull(d: Date): string {
  return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日 周${WEEKDAY_LABELS[d.getDay()]}`;
}

/** "2026年11月" */
export function formatMonth(y: number, m: number): string {
  return `${y}年${m + 1}月`;
}

/** "MM-DD" */
export function shortDate(key: string): string {
  const [, m, d] = key.split('-');
  return `${Number(m)}月${Number(d)}日`;
}
