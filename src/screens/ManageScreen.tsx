import React, { useState } from 'react';
import {
  ActivityIndicator,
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
import { BackupError, BACKUP_CANCELED, exportData, importData } from '../backup';
import { Habit } from '../types';

function errorMessage(e: unknown): string {
  return e instanceof Error ? e.message : '出了点问题，请重试';
}

export default function ManageScreen() {
  const { habits, data, addHabit, updateHabit, deleteHabit, replaceAll } =
    useHabits();
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Habit | null>(null);
  const [busy, setBusy] = useState(false);
  const today = todayKey();

  const confirmDelete = (h: Habit) => {
    Alert.alert(
      '删除习惯',
      `确定删除「${h.name}」吗？它的打卡记录也会一并删除，且无法恢复。`,
      [
        { text: '取消', style: 'cancel' },
        { text: '删除', style: 'destructive', onPress: () => deleteHabit(h.id) },
      ],
    );
  };

  const handleExport = async () => {
    if (busy) return;
    setBusy(true);
    try {
      await exportData(data);
    } catch (e) {
      Alert.alert('导出失败', errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  const handleImport = () => {
    if (busy) return;
    Alert.alert(
      '导入备份',
      '导入会覆盖当前的所有习惯和打卡记录，确定继续吗？',
      [
        { text: '取消', style: 'cancel' },
        {
          text: '选择文件',
          onPress: async () => {
            setBusy(true);
            try {
              const imported = await importData();
              const days = Object.keys(imported.checkIns).length;
              if (imported.habits.length === 0) {
                Alert.alert('导入失败', '备份文件里没有有效的习惯数据');
                return;
              }
              Alert.alert(
                '确认导入',
                `备份中有 ${imported.habits.length} 个习惯、${days} 天的打卡记录。\n\n导入后将覆盖当前数据，确定吗？`,
                [
                  { text: '取消', style: 'cancel' },
                  {
                    text: '覆盖导入',
                    style: 'destructive',
                    onPress: () => {
                      replaceAll(imported);
                      Alert.alert(
                        '导入成功',
                        `已恢复 ${imported.habits.length} 个习惯、${days} 天的打卡记录`,
                      );
                    },
                  },
                ],
              );
            } catch (e) {
              if (
                !(e instanceof BackupError && e.message === BACKUP_CANCELED)
              ) {
                Alert.alert('导入失败', errorMessage(e));
              }
            } finally {
              setBusy(false);
            }
          },
        },
      ],
    );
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

      <ScrollView
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
      >
        {habits.length === 0 ? (
          <EmptyState
            emoji="⚙️"
            title="还没有习惯"
            hint="点右上角「新建」添加你的第一个习惯"
          />
        ) : (
          habits.map((h) => {
            const { streak } = currentStreak(h.id, data.checkIns, today);
            return (
              <View key={h.id} style={styles.row}>
                <View
                  style={[
                    styles.emojiBox,
                    { backgroundColor: withAlpha(h.color, 0.14) },
                  ]}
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
          })
        )}

        <View style={styles.backupCard}>
          <Text style={styles.backupTitle}>📤 数据备份</Text>
          <Text style={styles.backupDesc}>
            导出为备份文件，换手机或重装前先导出；导入会覆盖当前全部数据。
          </Text>
          <View style={styles.backupButtons}>
            <Pressable
              style={[styles.backupBtn, styles.exportBtn]}
              onPress={handleExport}
              disabled={busy}
            >
              <Text style={styles.exportBtnText}>导出数据</Text>
            </Pressable>
            <Pressable
              style={[styles.backupBtn, styles.importBtn]}
              onPress={handleImport}
              disabled={busy}
            >
              <Text style={styles.importBtnText}>导入数据</Text>
            </Pressable>
          </View>
          {busy ? (
            <ActivityIndicator
              style={styles.spinner}
              size="small"
              color={colors.accent}
            />
          ) : null}
        </View>

        <Text style={styles.note}>
          📱 数据只保存在本机，不会上传。卸载 App 会清空数据，请先导出备份。
        </Text>
      </ScrollView>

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
  backupCard: {
    backgroundColor: colors.card,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
    marginTop: 6,
    marginBottom: 10,
  },
  backupTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.text,
  },
  backupDesc: {
    fontSize: 12,
    color: colors.textSecondary,
    lineHeight: 18,
    marginTop: 4,
    marginBottom: 12,
  },
  backupButtons: {
    flexDirection: 'row',
    gap: 10,
  },
  backupBtn: {
    flex: 1,
    borderRadius: 12,
    paddingVertical: 10,
    alignItems: 'center',
  },
  exportBtn: {
    backgroundColor: colors.accent,
  },
  exportBtnText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  importBtn: {
    backgroundColor: colors.bg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  importBtnText: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '600',
  },
  spinner: {
    marginTop: 10,
  },
  note: {
    fontSize: 12,
    color: colors.textSecondary,
    lineHeight: 18,
    textAlign: 'center',
    marginTop: 6,
    marginBottom: 10,
  },
});
