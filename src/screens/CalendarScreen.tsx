import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Screen from '../components/Screen';
import { useHabits } from '../HabitsContext';
import { formatMonth, toKey, todayKey, WEEKDAY_LABELS } from '../dates';
import { colors } from '../theme';

type Cursor = { y: number; m: number };

export default function CalendarScreen() {
  const { habits, data } = useHabits();
  const now = new Date();
  const [cursor, setCursor] = useState<Cursor>({
    y: now.getFullYear(),
    m: now.getMonth(),
  });
  const today = todayKey();

  const cells = useMemo(() => {
    const first = new Date(cursor.y, cursor.m, 1);
    const daysInMonth = new Date(cursor.y, cursor.m + 1, 0).getDate();
    const lead = first.getDay();
    const out: (string | null)[] = [];
    for (let i = 0; i < lead; i++) out.push(null);
    for (let d = 1; d <= daysInMonth; d++) {
      out.push(toKey(new Date(cursor.y, cursor.m, d)));
    }
    return out;
  }, [cursor]);

  const move = (delta: number) => {
    setCursor((c) => {
      const d = new Date(c.y, c.m + delta, 1);
      return { y: d.getFullYear(), m: d.getMonth() };
    });
  };

  return (
    <Screen style={styles.safe} topExtra={16}>
      <View style={styles.header}>
        <Text style={styles.title}>日历</Text>
        <View style={styles.monthSwitch}>
          <Pressable style={styles.arrow} onPress={() => move(-1)}>
            <Text style={styles.arrowText}>‹</Text>
          </Pressable>
          <Text style={styles.monthText}>
            {formatMonth(cursor.y, cursor.m)}
          </Text>
          <Pressable style={styles.arrow} onPress={() => move(1)}>
            <Text style={styles.arrowText}>›</Text>
          </Pressable>
        </View>
      </View>

      <View style={styles.weekRow}>
        {WEEKDAY_LABELS.map((w) => (
          <Text key={w} style={styles.weekLabel}>
            {w}
          </Text>
        ))}
      </View>

      <View style={styles.grid}>
        {cells.map((key, i) => {
          if (key === null) return <View key={`e${i}`} style={styles.cell} />;
          const day = Number(key.split('-')[2]);
          const isToday = key === today;
          const isFuture = key > today;

          const active = habits.filter((h) => h.createdAt <= key);
          const done = active.filter((h) =>
            (data.checkIns[key] ?? []).includes(h.id),
          ).length;
          const rate = active.length === 0 ? 0 : done / active.length;

          let dotColor: string | null = null;
          if (!isFuture) {
            dotColor =
              rate >= 1 ? colors.green : rate > 0 ? colors.orange : '#E1E5EE';
          }

          return (
            <View key={key} style={styles.cell}>
              <View
                style={[
                  styles.dayCircle,
                  isToday && styles.dayCircleToday,
                ]}
              >
                <Text
                  style={[styles.dayText, isToday && styles.dayTextToday]}
                >
                  {day}
                </Text>
              </View>
              <View
                style={[
                  styles.dot,
                  dotColor ? { backgroundColor: dotColor } : null,
                ]}
              />
            </View>
          );
        })}
      </View>

      <View style={styles.legend}>
        <LegendItem color={colors.green} label="全部完成" />
        <LegendItem color={colors.orange} label="部分完成" />
        <LegendItem color="#E1E5EE" label="未打卡" />
      </View>

      {habits.length === 0 ? (
        <Text style={styles.tip}>先去「今日」页添加习惯，日历就会记录每天的完成情况啦</Text>
      ) : null}
    </Screen>
  );
}

function LegendItem({ color: c, label }: { color: string; label: string }) {
  return (
    <View style={styles.legendItem}>
      <View style={[styles.legendDot, { backgroundColor: c }]} />
      <Text style={styles.legendText}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    paddingHorizontal: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.text,
  },
  monthSwitch: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  arrow: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  arrowText: {
    fontSize: 18,
    color: colors.text,
    lineHeight: 20,
  },
  monthText: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.text,
  },
  weekRow: {
    flexDirection: 'row',
  },
  weekLabel: {
    flex: 1,
    textAlign: 'center',
    fontSize: 12,
    color: colors.textSecondary,
    marginBottom: 8,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  cell: {
    width: '14.28%',
    alignItems: 'center',
    marginBottom: 12,
  },
  dayCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  dayCircleToday: {
    borderColor: colors.accent,
  },
  dayText: {
    fontSize: 15,
    color: colors.text,
  },
  dayTextToday: {
    color: colors.accent,
    fontWeight: '700',
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginTop: 4,
    backgroundColor: 'transparent',
  },
  legend: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 18,
    marginTop: 8,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  legendDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  legendText: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  tip: {
    marginTop: 30,
    fontSize: 13,
    color: colors.textSecondary,
    textAlign: 'center',
  },
});
