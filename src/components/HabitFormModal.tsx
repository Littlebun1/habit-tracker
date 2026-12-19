import React, { useEffect, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, habitColors, habitEmojis } from '../theme';
import { Habit } from '../types';

type Props = {
  visible: boolean;
  /** null = 新建；传入习惯 = 编辑 */
  initial: Habit | null;
  onClose: () => void;
  onSubmit: (v: { name: string; emoji: string; color: string }) => void;
};

/** 新建 / 编辑习惯的底部弹层 */
export default function HabitFormModal({ visible, initial, onClose, onSubmit }: Props) {
  const insets = useSafeAreaInsets();
  const [name, setName] = useState('');
  const [emoji, setEmoji] = useState(habitEmojis[0]);
  const [color, setColor] = useState(habitColors[0]);

  useEffect(() => {
    if (visible) {
      setName(initial?.name ?? '');
      setEmoji(initial?.emoji ?? habitEmojis[0]);
      setColor(
        initial?.color ??
          habitColors[Math.floor(Math.random() * habitColors.length)],
      );
    }
  }, [visible, initial]);

  const canSave = name.trim().length > 0;

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable
          style={[styles.sheet, { paddingBottom: 24 + insets.bottom }]}
          onPress={() => {}}
        >
          <View style={styles.grabber} />
          <Text style={styles.title}>{initial ? '编辑习惯' : '新建习惯'}</Text>

          <TextInput
            style={styles.input}
            placeholder="例如：每天跑步 30 分钟"
            placeholderTextColor={colors.textSecondary}
            value={name}
            onChangeText={setName}
            maxLength={30}
            autoFocus={!initial}
            returnKeyType="done"
          />

          <Text style={styles.sectionTitle}>图标</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={styles.emojiRow}>
              {habitEmojis.map((e) => (
                <Pressable
                  key={e}
                  style={[styles.emoji, e === emoji && styles.emojiActive]}
                  onPress={() => setEmoji(e)}
                >
                  <Text style={{ fontSize: 22 }}>{e}</Text>
                </Pressable>
              ))}
            </View>
          </ScrollView>

          <Text style={styles.sectionTitle}>颜色</Text>
          <View style={styles.colorRow}>
            {habitColors.map((c) => (
              <Pressable
                key={c}
                style={[
                  styles.colorDot,
                  { backgroundColor: c },
                  c === color && styles.colorDotActive,
                ]}
                onPress={() => setColor(c)}
              />
            ))}
          </View>

          <View style={styles.buttons}>
            <Pressable style={[styles.btn, styles.btnCancel]} onPress={onClose}>
              <Text style={{ color: colors.text, fontSize: 16 }}>取消</Text>
            </Pressable>
            <Pressable
              style={[styles.btn, styles.btnSave, !canSave && styles.btnDisabled]}
              disabled={!canSave}
              onPress={() => {
                onSubmit({ name: name.trim(), emoji, color });
                onClose();
              }}
            >
              <Text style={{ color: '#fff', fontSize: 16, fontWeight: '600' }}>
                保存
              </Text>
            </Pressable>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: colors.card,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingTop: 10,
    maxHeight: '85%',
  },
  grabber: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.border,
    alignSelf: 'center',
    marginBottom: 14,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 12,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 16,
    color: colors.text,
    backgroundColor: colors.bg,
    marginBottom: 18,
  },
  sectionTitle: {
    fontSize: 13,
    color: colors.textSecondary,
    marginBottom: 8,
    marginTop: 4,
  },
  emojiRow: {
    flexDirection: 'row',
    flexWrap: 'nowrap',
    gap: 8,
  },
  emoji: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.bg,
    borderWidth: 2,
    borderColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
  },
  emojiActive: {
    borderColor: colors.accent,
    backgroundColor: '#EEF2FF',
  },
  colorRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 20,
  },
  colorDot: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  colorDotActive: {
    borderColor: colors.text,
    transform: [{ scale: 1.1 }],
  },
  buttons: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 6,
  },
  btn: {
    flex: 1,
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
  },
  btnCancel: {
    backgroundColor: colors.bg,
  },
  btnSave: {
    backgroundColor: colors.accent,
  },
  btnDisabled: {
    opacity: 0.4,
  },
});
