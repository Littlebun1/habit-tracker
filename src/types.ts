/** 一个习惯 */
export type Habit = {
  /** 唯一 id */
  id: string;
  /** 名称 */
  name: string;
  /** 表情图标 */
  emoji: string;
  /** 主题色（#RRGGBB） */
  color: string;
  /** 创建日期 YYYY-MM-DD（之前的日期不计入统计） */
  createdAt: string;
};

/**
 * 打卡记录：日期 -> 当天已打卡的 habit id 列表
 * 例：{ "2026-11-26": ["h_abc", "h_def"] }
 */
export type CheckIns = Record<string, string[]>;

/** 持久化的全部数据 */
export type AppData = {
  habits: Habit[];
  checkIns: CheckIns;
};
