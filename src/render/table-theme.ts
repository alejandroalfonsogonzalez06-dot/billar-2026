/**
 * Look of the table in one place: colours and the sizes that are only visual
 * (the playing area itself comes from physics: `TableGeometry`).
 *
 * The table itself is an image (assets/table.webp); what is left here are the lights, the
 * background and the aim guide. Top view (2D) only.
 */
import type { BallId } from '@shared';

export const TABLE_THEME = {
  background: '#0d0a1a',
  lamp: '#fff1d6',
  hemiSky: '#fff4e0',
  hemiGround: '#2a1f45',
  guide: '#ffffff',
  guideObject: '#ffc94d',
  guideCue: '#7fe3ff',
} as const;

/** Visual sizes in metres. */
export const TABLE_SIZES = {
  /** From the cushion nose to the outer edge of the wooden rail, as drawn in table.webp. */
  rimWidth: 0.145,
} as const;

/** Standard pool colours. 9..15 use the colour of (id - 8) on a white ball with a band. */
const BASE_COLORS: Record<number, string> = {
  0: '#f7f3e8',
  1: '#f5c21b',
  2: '#1d4fc4',
  3: '#d62b2b',
  4: '#5d2a91',
  5: '#f2701c',
  6: '#14864d',
  7: '#7b1f22',
  8: '#141414',
};

export function ballColor(id: BallId): string {
  if (id >= 9 && id <= 15) return BASE_COLORS[id - 8] ?? '#cccccc';
  return BASE_COLORS[id] ?? '#cccccc';
}

export function isStripe(id: BallId): boolean {
  return id >= 9 && id <= 15;
}
