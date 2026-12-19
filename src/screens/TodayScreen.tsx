import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import EmptyState from '../components/EmptyState';
import HabitFormModal from '../components/HabitFormModal';
import HabitRow from '../components/HabitRow';
import Screen from '../components/Screen';
import { useHabits } from '../HabitsContext';
import { formatFull, todayKey } from '../dates';
import { colors } from '../theme';
import { currentStreak } from '../streaks';

export default function TodayScreen() {
  const { habits, data, isDone, toggleCheck, addHabit } = useHabits();
  const [showForm, setShowForm] = useState(false);
  const today = todayKey();

  const doneCount = habits.filter((h) => isDone(h.id, today)).length;
  const pct = habits.length === 0 ? 0 : (doneCount / habits.length) * 100;

  return (
    <Screen style={styles.safe}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>习惯打卡</Text>
          <Text style={styles.date}>{formatFull(new Date())}</Text>
        </View>
        {habits.length > 0 ? (
          <Text style={styles.count}>
            {doneCount}/{habits.length}
          </Text>
        ) : null}
      </View>

      {habits.length > 0 ? (
        <View style={styles.progressWrap}>
          <View style={styles.progressBg}>
            <View
              style={[
                styles.progressFill,
                { width: `${pct}%`, backgroundColor: colors.green },
              ]}
            />
          </View>
          {doneCount === habits.length ? (
            <Text style={styles.allDone}>今日全部完成 🎉</Text>
          ) : null}
        </View>
      ) : null}

      {habits.length === 0 ? (
        <EmptyState
          emoji="🌱"
          title="还没有习惯"
          hint="点右下角的 ＋ 添加你的第一个习惯，比如「每天喝水 8 杯」"
        />
      ) : (
        <ScrollView
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
        >
          {habits.map((h) => {
            const { streak } = currentStreak(h.id, data.checkIns, today);
            return (
              <HabitRow
                key={h.id}
                name={h.name}
                emoji={h.emoji}
                color={h.color}
                done={isDone(h.id, today)}
                streak={streak}
                onPress={() => toggleCheck(h.id, today)}
              />
            );
          })}
        </ScrollView>
      )}

      <Pressable
        style={({ pressed }) => [styles.fab, pressed && { opacity: 0.85 }]}
        onPress={() => setShowForm(true)}
        accessibilityLabel="新建习惯"
      >
        <Text style={styles.fabPlus}>＋</Text>
      </Pressable>

      <HabitFormModal
        visible={showForm}
        initial={null}
        onClose={() => setShowForm(false)}
        onSubmit={addHabit}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 12,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.text,
  },
  date: {
    fontSize: 13,
    color: colors.textSecondary,
    marginTop: 4,
  },
  count: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.accent,
  },
  progressWrap: {
    paddingHorizontal: 20,
    marginBottom: 14,
  },
  progressBg: {
    height: 8,
    borderRadius: 4,
    backgroundColor: '#E8EBF2',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  allDone: {
    fontSize: 12,
    color: colors.green,
    fontWeight: '600',
    marginTop: 6,
    textAlign: 'right',
  },
  list: {
    paddingHorizontal: 20,
    paddingBottom: 100,
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.18,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
  fabPlus: {
    color: '#fff',
    fontSize: 28,
    fontWeight: '600',
    lineHeight: 32,
  },
});
