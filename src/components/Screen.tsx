import React from 'react';
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../theme';

type Props = {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  /** 在安全区之下额外留出的上边距 */
  topExtra?: number;
};

/**
 * 统一的页面容器：负责处理刘海屏 / 状态栏高度，
 * 避免内容被系统状态栏压住（安卓 edge-to-edge 下必须处理）。
 */
export default function Screen({ children, style, topExtra = 0 }: Props) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.root, { paddingTop: insets.top + topExtra }, style]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.bg,
  },
});
