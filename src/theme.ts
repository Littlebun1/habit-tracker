export const colors = {
  bg: '#F6F7FB',
  card: '#FFFFFF',
  text: '#1F2430',
  textSecondary: '#8A93A6',
  border: '#EDEFF4',
  green: '#34C759',
  orange: '#FF9F0A',
  danger: '#FF3B30',
  accent: '#4F7CFF',
};

/** 可选习惯色 */
export const habitColors = [
  '#4F7CFF',
  '#34C759',
  '#FF9F0A',
  '#FF3B30',
  '#AF52DE',
  '#FF2D55',
  '#00C7BE',
  '#5856D6',
];

/** 可选习惯图标 */
export const habitEmojis = [
  '💪',
  '📖',
  '🏃',
  '🧘',
  '💧',
  '🥗',
  '😴',
  '✍️',
  '🎸',
  '🧹',
  '💊',
  '🌱',
  '🦷',
  '💻',
  '🚭',
  '🌙',
];

/** #RRGGBB + 透明度 -> #RRGGBBAA */
export function withAlpha(hex: string, alpha: number): string {
  const a = Math.round(alpha * 255)
    .toString(16)
    .padStart(2, '0');
  return hex + a;
}
