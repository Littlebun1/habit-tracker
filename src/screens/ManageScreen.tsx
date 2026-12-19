import React, { useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import EmptyState from '../components/EmptyState';
import HabitFormModal from '../components/HabitFormModal';
import Screen from '../components/Screen';
import { useHabits } from '../HabitsContext';
import { shortDate, todayKey } from '../dates';
import { colors, withAlpha } from '../theme';
import { currentStreak } from '../streaks';
import { Habit } from '../types';

export default function ManageScreen() {
  const { habits, data, addHabit, updateHabit, deleteHabit } = useHabits();
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Habit | null>(null);
  const today = todayKey();

  const confirmDelete = (h: Habit) => {
    Alert.alert('删除习惯', `确定删除「${h.name}」吗？它的打卡记录也会一并删除，且无法恢复。`, [
      { text: '取消', style: 'cancel' },
      {
        text: '删除',
        style: 'destructive',
        onPress: () => deleteHabit(h.id),
      },
    ]);
  };

  return (
    <Screen style={styles.safe} topExtra={16}>
      <View style={styles.header}>
        <Text style={styles.title}>管理习惯</Text>
        <Pressable
          style={styles.addBtn}
          onPress={() => {
            setEditing(null);
            setShowForm(true);
          }}
        >
          <Text style={styles.addBtnText}>＋ 新建</Text>
        </Pressable>
      </View>

      {habits.length === 0 ? (
        <EmptyState
          emoji="⚙️"
          title="还没有习惯"
          hint="点右上角「新建」添加你的第一个习惯"
        />
      ) : (
        <ScrollView contentContainerStyle={styles.list} showsVerticalScrollIndicator={false}>
          {habits.map((h) => {
            const { streak } = currentStreak(h.id, data.checkIns, today);
            return (
              <View key={h.id} style={styles.row}>
                <View
                  style={[styles.emojiBox, { backgroundColor: withAlpha(h.color, 0.14) }]}
                >
                  <Text style={styles.emoji}>{h.emoji}</Text>
                </View>
                <Pressable
                  style={styles.mid}
                  onPress={() => {
                    setEditing(h);
                    setShowForm(true);
                  }}
                >
                  <Text style={styles.name} numberOfLines={1}>
                    {h.name}
                  </Text>
                  <Text style={styles.meta}>
                    {shortDate(h.createdAt)} 创建 · 🔥 连续 {streak} 天
                  </Text>
                </Pressable>
                <Pressable
                  style={styles.deleteBtn}
                  onPress={() => confirmDelete(h)}
                  accessibilityLabel={`删除 ${h.name}`}
                >
                  <Text style={styles.deleteText}>删除</Text>
                </Pressable>
              </View>
            );
          })}
        </ScrollView>
      )}

      <Text style={styles.note}>
        📱 所有数据只保存在本机，不会上传。卸载 App 会清空数据，请谨慎。
      </Text>

      <HabitFormModal
        visible={showForm}
        initial={editing}
        onClose={() => setShowForm(false)}
        onSubmit={(v) => {
          if (editing) updateHabit(editing.id, v);
          else addHabit(v);
        }}
      />
    </Screen>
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
    marginBottom: 14,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.text,
  },
  addBtn: {
    backgroundColor: colors.accent,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  addBtnText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  list: {
    paddingBottom: 20,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 12,
    marginBottom: 10,
  },
  emojiBox: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emoji: {
    fontSize: 20,
  },
  mid: {
    flex: 1,
    marginHorizontal: 12,
  },
  name: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.text,
  },
  meta: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 3,
  },
  deleteBtn: {
    borderRadius: 10,
    borderWidth: 1,
    borderColor: withAlpha(colors.danger, 0.3),
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  deleteText: {
    fontSize: 12,
    color: colors.danger,
    fontWeight: '600',
  },
  note: {
    fontSize: 12,
    color: colors.textSecondary,
    lineHeight: 18,
    textAlign: 'center',
    marginTop: 6,
  },
});
