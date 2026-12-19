import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, withAlpha } from '../theme';

type Props = {
  name: string;
  emoji: string;
  color: string;
  done: boolean;
  streak: number;
  onPress: () => void;
};

/** 今日页中的习惯行：点一下整行即可打卡/取消 */
export default function HabitRow({ name, emoji, color, done, streak, onPress }: Props) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: done }}
      style={({ pressed }) => [
        styles.row,
        {
          backgroundColor: done ? withAlpha(color, 0.09) : colors.card,
          borderColor: done ? withAlpha(color, 0.35) : colors.border,
          opacity: pressed ? 0.85 : 1,
        },
      ]}
    >
      <View style={[styles.emojiBox, { backgroundColor: withAlpha(color, 0.14) }]}>
        <Text style={styles.emoji}>{emoji}</Text>
      </View>
      <View style={styles.mid}>
        <Text style={[styles.name, done && styles.nameDone]} numberOfLines={1}>
          {name}
        </Text>
        {streak > 0 ? (
          <Text style={styles.streak}>🔥 已连续 {streak} 天</Text>
        ) : (
          <Text style={styles.streak}>尚未开始，今天打第一卡吧</Text>
        )}
      </View>
      <View
        style={[
          styles.check,
          done && { backgroundColor: colors.green, borderColor: colors.green },
        ]}
      >
        {done ? <Text style={styles.checkMark}>✓</Text> : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
    marginBottom: 10,
  },
  emojiBox: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emoji: {
    fontSize: 22,
  },
  mid: {
    flex: 1,
    marginHorizontal: 12,
  },
  name: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
  },
  nameDone: {
    textDecorationLine: 'line-through',
    color: colors.textSecondary,
  },
  streak: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 3,
  },
  check: {
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 2,
    borderColor: '#D6DBE6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkMark: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
    lineHeight: 20,
  },
});
