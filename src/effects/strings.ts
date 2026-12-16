/**
 * Player-facing texts of the feedback layer, all in one place.
 * TODO(group 6): move them to the localization system when it exists.
 */
export const FEEDBACK_TEXTS = {
  ball: (n: number) => `Bola ${n}`,
  streak: (n: number) => `×${n}`,
  almost: '¡Casi!',
  scratch: '⚠ Blanca dentro',
  combo: (n: number) => (n === 2 ? '¡Doblete!' : n === 3 ? '¡Triple!' : `¡Combo ×${n}!`),
  cleared: '¡Mesa limpia!',
} as const;
