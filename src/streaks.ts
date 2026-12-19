import { addDays, daysBetween, parseKey, toKey } from './dates';
import { CheckIns } from './types';

/**
 * 当前连续天数：
 * - 若今天已打卡，从今天往前数；
 * - 若今天未打卡，从昨天往前数（连续记录还没断，但今天还没完成）。
 */
export function currentStreak(
  habitId: string,
  checkIns: CheckIns,
  today: string,
): { streak: number; doneToday: boolean } {
  const doneToday = (checkIns[today] ?? []).includes(habitId);
  let streak = 0;
  let cursor = doneToday ? parseKey(today) : addDays(parseKey(today), -1);
  while ((checkIns[toKey(cursor)] ?? []).includes(habitId)) {
    streak++;
    cursor = addDays(cursor, -1);
  }
  return { streak, doneToday };
}

/** 历史最长连续天数 */
export function bestStreak(habitId: string, checkIns: CheckIns): number {
  const days = Object.keys(checkIns)
    .filter((k) => (checkIns[k] ?? []).includes(habitId))
    .sort();
  let best = 0;
  let run = 0;
  let prev: string | null = null;
  for (const k of days) {
    run = prev !== null && daysBetween(prev, k) === 1 ? run + 1 : 1;
    if (run > best) best = run;
    prev = k;
  }
  return best;
}

/** [from, to] 区间完成率（0..1），要求 from <= to */
export function completionRate(
  habitId: string,
  checkIns: CheckIns,
  from: string,
  to: string,
): number {
  const total = daysBetween(from, to) + 1;
  if (total <= 0) return 0;
  let done = 0;
  for (let k = from; k <= to; k = toKey(addDays(parseKey(k), 1))) {
    if ((checkIns[k] ?? []).includes(habitId)) done++;
  }
  return done / total;
}
