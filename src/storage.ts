import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppData } from './types';

const KEY = 'habit-tracker:data:v1';

export const emptyData: AppData = { habits: [], checkIns: {} };

export async function loadData(): Promise<AppData> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (!raw) return emptyData;
    const parsed = JSON.parse(raw) as Partial<AppData>;
    return {
      habits: Array.isArray(parsed.habits) ? parsed.habits : [],
      checkIns:
        parsed.checkIns && typeof parsed.checkIns === 'object'
          ? (parsed.checkIns as AppData['checkIns'])
          : {},
    };
  } catch {
    return emptyData;
  }
}

export async function saveData(data: AppData): Promise<void> {
  try {
    await AsyncStorage.setItem(KEY, JSON.stringify(data));
  } catch (e) {
    console.warn('保存数据失败:', e);
  }
}
