import * as DocumentPicker from 'expo-document-picker';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import { parseKey, toKey, todayKey } from './dates';
import { AppData, CheckIns, Habit } from './types';

const BACKUP_APP_ID = 'habit-tracker';
const BACKUP_VERSION = 1;
const MAX_FILE_SIZE = 20 * 1024 * 1024; // 20MB，正常备份远小于此

/** 用特殊标记表示「用户取消了选择」，调用方据此静默处理 */
export const BACKUP_CANCELED = 'BACKUP_CANCELED';

export class BackupError extends Error {}

function isNonEmptyString(v: unknown): v is string {
  return typeof v === 'string' && v.length > 0;
}

/** 是否为真实存在的日历日期（拒绝 2026-13-01、2026-02-30 这类） */
function isValidDateKey(key: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(key)) return false;
  return toKey(parseKey(key)) === key;
}

/**
 * 解析并校验备份内容。
 * 兼容两种格式：
 *   1. 本 App 导出的 { app, version, exportedAt, data: { habits, checkIns } }
 *   2. 直接的 { habits, checkIns }
 * 单条记录不合法就跳过该条，尽量多恢复。
 */
export function parseBackup(raw: string): AppData {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new BackupError('文件不是有效的 JSON，请确认选的是备份文件');
  }
  if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
    throw new BackupError('文件内容格式不正确');
  }

  const obj = parsed as Record<string, unknown>;
  const dataObj =
    obj.data && typeof obj.data === 'object' && obj.data !== null
      ? (obj.data as Record<string, unknown>)
      : obj;

  if (!Array.isArray(dataObj.habits)) {
    throw new BackupError('备份里缺少习惯列表，不是本 App 的备份文件？');
  }
  if (
    typeof dataObj.checkIns !== 'object' ||
    dataObj.checkIns === null ||
    Array.isArray(dataObj.checkIns)
  ) {
    throw new BackupError('备份里缺少打卡记录，不是本 App 的备份文件？');
  }

  const validIds = new Set<string>();
  const habits: Habit[] = [];
  for (const item of dataObj.habits) {
    if (typeof item !== 'object' || item === null) continue;
    const o = item as Record<string, unknown>;
    if (!isNonEmptyString(o.id) || !isNonEmptyString(o.name)) continue;
    validIds.add(o.id);
    habits.push({
      id: o.id,
      name: o.name,
      emoji: isNonEmptyString(o.emoji) ? o.emoji : '✅',
      color: isNonEmptyString(o.color) ? o.color : '#4F7CFF',
      createdAt: isNonEmptyString(o.createdAt) && isValidDateKey(o.createdAt)
        ? o.createdAt
        : todayKey(),
    });
  }

  const checkIns: CheckIns = {};
  for (const [key, value] of Object.entries(
    dataObj.checkIns as Record<string, unknown>,
  )) {
    // 日期键必须是真实存在的日历日（YYYY-MM-DD），值必须是 id 数组；
    // 过滤掉已不存在的习惯 id 和非法日期
    if (!isValidDateKey(key) || !Array.isArray(value)) continue;
    const ids = value.filter(
      (id): id is string => typeof id === 'string' && validIds.has(id),
    );
    if (ids.length > 0) checkIns[key] = Array.from(new Set(ids));
  }

  return { habits, checkIns };
}

/** 导出：把数据写成 JSON 临时文件，然后拉起系统分享（可存到文件、发微信等） */
export async function exportData(data: AppData): Promise<void> {
  if (!(await Sharing.isAvailableAsync())) {
    throw new BackupError('当前设备不支持分享功能，无法导出');
  }

  const payload = {
    app: BACKUP_APP_ID,
    version: BACKUP_VERSION,
    exportedAt: new Date().toISOString(),
    data,
  };
  const fileUri = `${FileSystem.cacheDirectory}habit-tracker-backup-${todayKey()}.json`;
  await FileSystem.writeAsStringAsync(
    fileUri,
    JSON.stringify(payload, null, 2),
    { encoding: FileSystem.EncodingType.UTF8 },
  );

  await Sharing.shareAsync(fileUri, {
    mimeType: 'application/json',
    dialogTitle: '导出习惯打卡备份',
  });
}

/** 导入：让用户选一个备份文件，解析并返回数据；用户取消时抛 BACKUP_CANCELED */
export async function importData(): Promise<AppData> {
  const result = await DocumentPicker.getDocumentAsync({
    // 有些文件管理器把 .json 标成 octet-stream / text/plain，所以多给几个类型
    type: ['application/json', 'text/plain', 'application/octet-stream'],
    copyToCacheDirectory: true,
  });
  if (result.canceled || !result.assets || result.assets.length === 0) {
    throw new BackupError(BACKUP_CANCELED);
  }

  const asset = result.assets[0];
  if (typeof asset.size === 'number' && asset.size > MAX_FILE_SIZE) {
    throw new BackupError('文件太大，不像是本 App 的备份');
  }

  const raw = await FileSystem.readAsStringAsync(asset.uri, {
    encoding: FileSystem.EncodingType.UTF8,
  });
  return parseBackup(raw);
}
