export const ICON_NAMES = [
  "smartphone","laptop","tablet","watch","battery-charging","droplets","plug","bug","camera","keyboard",
  "hard-drive","shield-check","clock","badge-check","wallet","wrench","users","message-circle","map-pin",
  "phone","mail","sparkles","star","zap","truck","store","house","calendar-check","file-text","heart",
  "search","thermometer","cpu","volume-2","refresh-cw","lock","scan-search","package-check","bell","percent",
] as const;
export type IconName = (typeof ICON_NAMES)[number];
