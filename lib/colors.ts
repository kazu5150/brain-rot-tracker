export const COLOR_THEMES = {
  emerald: {
    name: 'エメラルドグリーン',
    value: '160 65% 50%',
    preview: 'hsl(160, 65%, 50%)',
  },
  indigo: {
    name: 'インディゴブルー',
    value: '230 60% 60%',
    preview: 'hsl(230, 60%, 60%)',
  },
  teal: {
    name: 'ティール',
    value: '180 55% 50%',
    preview: 'hsl(180, 55%, 50%)',
  },
  amber: {
    name: 'アンバー',
    value: '45 85% 55%',
    preview: 'hsl(45, 85%, 55%)',
  },
  coral: {
    name: 'コーラル',
    value: '15 75% 60%',
    preview: 'hsl(15, 75%, 60%)',
  },
} as const;

export type ColorTheme = keyof typeof COLOR_THEMES;

export const DEFAULT_COLOR_THEME: ColorTheme = 'teal';
