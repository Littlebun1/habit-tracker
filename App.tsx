import React, { useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import TabBar, { TabId } from './src/components/TabBar';
import { HabitsProvider, useHabits } from './src/HabitsContext';
import { colors } from './src/theme';
import CalendarScreen from './src/screens/CalendarScreen';
import ManageScreen from './src/screens/ManageScreen';
import StatsScreen from './src/screens/StatsScreen';
import TodayScreen from './src/screens/TodayScreen';

function Shell() {
  const [tab, setTab] = useState<TabId>('today');
  const { ready } = useHabits();

  if (!ready) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color={colors.accent} />
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <View style={styles.content}>
        {tab === 'today' ? <TodayScreen /> : null}
        {tab === 'calendar' ? <CalendarScreen /> : null}
        {tab === 'stats' ? <StatsScreen /> : null}
        {tab === 'manage' ? <ManageScreen /> : null}
      </View>
      <TabBar tab={tab} onChange={setTab} />
    </View>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <HabitsProvider>
        <StatusBar style="dark" />
        <Shell />
      </HabitsProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  content: {
    flex: 1,
  },
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.bg,
  },
});
