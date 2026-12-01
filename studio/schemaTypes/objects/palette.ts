import {defineField, type StringOptions} from 'sanity'

/**
 * Background colours of the website sections (taken from the original Wix design).
 * The website derives a readable text colour from each background automatically.
 * Keep in sync with web/src/lib/palette.ts.
 */
export const PALETTE = [
  {value: 'white', title: 'Bílá', hex: '#ffffff'},
  {value: 'cream', title: 'Krémová', hex: '#f2f1e6'},
  {value: 'sand', title: 'Písková', hex: '#e3deac'},
  {value: 'khaki', title: 'Khaki', hex: '#d4ce96'},
  {value: 'khakiDark', title: 'Tmavší khaki', hex: '#c2bc84'},
  {value: 'olive', title: 'Olivová', hex: '#999462'},
  {value: 'oliveDark', title: 'Tmavá olivová', hex: '#7d784a'},
  {value: 'sageLight', title: 'Světlá šalvějová', hex: '#bec9b7'},
  {value: 'sage', title: 'Šalvějová', hex: '#728567'},
  {value: 'moss', title: 'Mechová', hex: '#3b4c32'},
  {value: 'forest', title: 'Lesní', hex: '#273620'},
  {value: 'forestDark', title: 'Tmavá lesní', hex: '#1e2619'},
  {value: 'charcoal', title: 'Antracitová', hex: '#2f2e2e'},
  {value: 'lime', title: 'Limetková', hex: '#ccd921'},
] as const

export type PaletteColor = (typeof PALETTE)[number]['value']

/** A colour picked from the palette, shown as swatches in the Studio. */
export const colorField = (name: string, title: string, extra: Record<string, unknown> = {}) =>
  defineField({
    name,
    title,
    type: 'string',
    // `swatches` makes sanity.config.ts render ColorSwatchInput (kept out of the schema so scripts can load it)
    options: {list: PALETTE.map(({value, title}) => ({value, title})), swatches: true} as StringOptions,
    ...extra,
  })
