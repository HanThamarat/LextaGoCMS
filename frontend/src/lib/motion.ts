/** Motion Spec tokens (Figma "Motion Spec", node 4:1059). */
export const EASE_OUT_EXPO = [0.16, 1, 0.3, 1] as const;
export const EASE_BACK_OUT = [0.34, 1.56, 0.64, 1] as const;

export const DURATION = {
  fast: 0.2,
  base: 0.45,
  slow: 0.8,
  reveal: 1.1,
} as const;

export const STAGGER = 0.07;
/** Symmetric in-out curve for full-screen wipes (page transition). */
export const EASE_IN_OUT = [0.76, 0, 0.24, 1] as const;
