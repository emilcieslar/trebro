// Section background colours from the Studio palette (studio/schemaTypes/objects/palette.ts — keep in sync).
export const PALETTE = {
  white: '#ffffff',
  cream: '#f2f1e6',
  sand: '#e3deac',
  khaki: '#d4ce96',
  khakiDark: '#c2bc84',
  olive: '#999462',
  oliveDark: '#7d784a',
  sageLight: '#bec9b7',
  sage: '#728567',
  moss: '#3b4c32',
  forest: '#273620',
  forestDark: '#1e2619',
  charcoal: '#2f2e2e',
  lime: '#ccd921',
} as const;

export type PaletteColor = keyof typeof PALETTE;

export const colorHex = (name: string | undefined, fallback: PaletteColor = 'white') =>
  PALETTE[(name as PaletteColor) ?? fallback] ?? PALETTE[fallback];

/** True when light text reads better on this background (WCAG relative luminance). */
export function isDark(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b < 0.25;
}
