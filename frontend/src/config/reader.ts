export const FONT_SIZES = [14, 16, 18, 20, 22, 24, 26] as const

export type FontSize = (typeof FONT_SIZES)[number]

export const DEFAULT_FONT_SIZE: FontSize = 18
