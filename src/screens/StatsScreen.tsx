import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import EmptyState from '../components/EmptyState';
import Screen from '../components/Screen';
import { useHabits } from '../HabitsContext';
import { addDays, parseKey, toKey, todayKey } from '../dates';
import { colors } from '../theme';
import { bestStreak, completionRate, currentStreak } from '../streaks';
import { Habit } from '../types';

export default function StatsScreen() {
  const { habits, data } = useHabits();
  const today = todayKey();

  if (habits.length === 0) {
    return (
      <Screen style={styles.safe} topExtra={16}>
        <Text style={styles.title}>统计</Text>
        <EmptyState
          emoji="📊"
          title="暂无数据"
          hint="添加习惯并开始打卡后，这里会显示你的连续天数和完成率"
        />
      </Screen>
    );
  }

  const weekStart = toKey(addDays(parseKey(today), -new Date().getDay()));
  const monthStart = toKey(new Date(new Date().getFullYear(), new Date().getMonth(), 1));

  const weekRate = rangeRate(habits, data.checkIns, weekStart, today);
  const monthRate = rangeRate(habits, data.checkIns, monthStart, today);

  const totalCheckIns = habits.reduce(
    (sum, h) =>
      sum +
      Object.values(data.checkIns).filter((ids) => ids.includes(h.id)).length,
    0,
  );

  return (
    <Screen style={styles.safe} topExtra={16}>
      <Text style={styles.title}>统计</Text>

      <View style={styles.summaryRow}>
        <SummaryCard label="本周完成率" value={`${Math.round(weekRate * 100)}%`} />
        <SummaryCard label="本月完成率" value={`${Math.round(monthRate * 100)}%`} />
        <SummaryCard label="累计打卡" value={`${totalCheckIns} 次`} />
      </View>

      <ScrollView contentContainerStyle={styles.list} showsVerticalScrollIndicator={false}>
        {habits.map((h) => (
          <HabitStatCard
            key={h.id}
            habit={h}
            checkIns={data.checkIns}
            today={today}
          />
        ))}
      </ScrollView>
    </Screen>
  );
}

function rangeRate(
  habits: Habit[],
  checkIns: Record<string, string[]>,
  from: string,
  to: string,
): number {
  let slots = 0;
  let done = 0;
  for (let k = from; k <= to; k = toKey(addDays(parseKey(k), 1))) {
    const active = habits.filter((h) => h.createdAt <= k);
    slots += active.length;
    done += active.filter((h) => (checkIns[k] ?? []).includes(h.id)).length;
  }
  return slots === 0 ? 0 : done / slots;
}

function HabitStatCard({
  habit,
  checkIns,
  today,
}: {
  habit: Habit;
  checkIns: Record<string, string[]>;
  today: string;
}) {
  const { streak, doneToday } = currentStreak(habit.id, checkIns, today);
  const best = bestStreak(habit.id, checkIns);
  const since = habit.createdAt > toKey(addDays(parseKey(today), -29)) ? habit.createdAt : toKey(addDays(parseKey(today), -29));
  const rate30 = completionRate(habit.id, checkIns, since, today);

  return (
    <View style={[styles.card, { borderLeftColor: habit.color }]}>
      <View style={styles.cardHeader}>
        <Text style={styles.cardEmoji}>{habit.emoji}</Text>
        <Text style={styles.cardName} numberOfLines={1}>
          {habit.name}
        </Text>
        <Text style={styles.cardStreak}>🔥 {streak} 天</Text>
      </View>
      <View style={styles.cardRow}>
        <Text style={styles.cardMeta}>
          最长 <Text style={styles.metaBold}>{best}</Text> 天
        </Text>
        <Text style={styles.cardMeta}>
          近 30 天 <Text style={styles.metaBold}>{Math.round(rate30 * 100)}%</Text>
        </Text>
        <Text style={[styles.cardMeta, !doneToday && { color: colors.orange }]}>
          {doneToday ? '今日 ✓' : '今日未打卡'}
        </Text>
      </View>
      <View style={styles.rateBarBg}>
        <View
          style={[
            styles.rateBarFill,
            {
              width: `${Math.round(rate30 * 100)}%`,
              backgroundColor: habit.color,
            },
          ]}
        />
      </View>
    </View>
  );
}

function SummaryCard({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.summaryCard}>
      <Text style={styles.summaryValue}>{value}</Text>
      <Text style={styles.summaryLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    paddingHorizontal: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 14,
  },
  summaryRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 14,
  },
  summaryCard: {
    flex: 1,
    backgroundColor: colors.card,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    paddingVertical: 14,
  },
  summaryValue: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.text,
  },
  summaryLabel: {
    fontSize: 11,
    color: colors.textSecondary,
    marginTop: 4,
  },
  list: {
    paddingBottom: 40,
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    borderLeftWidth: 4,
    padding: 14,
    marginBottom: 10,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  cardEmoji: {
    fontSize: 20,
  },
  cardName: {
    flex: 1,
    fontSize: 15,
    fontWeight: '600',
    color: colors.text,
    marginHorizontal: 8,
  },
  cardStreak: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.orange,
  },
  cardRow: {
    flexDirection: 'row',
    marginTop: 10,
    gap: 16,
  },
  cardMeta: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  metaBold: {
    color: colors.text,
    fontWeight: '700',
  },
  rateBarBg: {
    height: 6,
    borderRadius: 3,
    backgroundColor: '#EEF0F5',
    marginTop: 12,
    overflow: 'hidden',
  },
  rateBarFill: {
    height: '100%',
    borderRadius: 3,
  },
});
