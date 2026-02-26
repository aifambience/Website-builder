// ─────────────────────────────────────────────────────────────
// Design token system — dark (default) and light themes.
//
// Rules:
//  - primary (#7C3AED) is reserved for interactive actions only
//  - accent (#22D3EE dark / #0891B2 light) for highlights & links
//  - error red only for error states — never decorative
//  - no heavy gradients, no rainbow blends
//  - use color sparingly; let neutrals do the heavy lifting
// ─────────────────────────────────────────────────────────────

export const darkColors = {
  // ── Backgrounds ───────────────────────────────────────────
  background:    '#0B0B0F',
  surface:       '#1A1A1D',
  surfaceRaised: '#25252A',  // modals, dropdowns, elevated cards

  // ── Borders ───────────────────────────────────────────────
  border:        '#27272A',
  borderStrong:  '#3F3F46',

  // ── Brand ─────────────────────────────────────────────────
  primary:       '#7C3AED',  // CTAs, send button, FAB — use sparingly
  primaryDim:    '#5B21B6',  // pressed / disabled primary
  primarySubtle: '#2E1065',  // very subtle primary tint (avatars, badges)
  accent:        '#22D3EE',  // links, highlights, back icon

  // ── Text ──────────────────────────────────────────────────
  textPrimary:   '#F3F4F6',
  textMuted:     '#9CA3AF',
  textFaint:     '#4B5563',  // dates, counts, placeholder-level info

  // ── Semantic status ───────────────────────────────────────
  success:       '#10B981',
  warning:       '#F59E0B',
  error:         '#EF4444',  // error states only

  // ── Chat-specific ─────────────────────────────────────────
  bubbleUser:    '#7C3AED',  // user message bubble
  bubbleAI:      '#1E1F25',  // AI message bubble
} as const;

export const lightColors = {
  // ── Backgrounds ───────────────────────────────────────────
  background:    '#F4F4F8',  // slight purple-tint to feel premium, not stark white
  surface:       '#FFFFFF',
  surfaceRaised: '#EDEDF3',

  // ── Borders ───────────────────────────────────────────────
  border:        '#E4E4E7',
  borderStrong:  '#C4C4CC',

  // ── Brand ─────────────────────────────────────────────────
  primary:       '#7C3AED',
  primaryDim:    '#6D28D9',
  primarySubtle: '#EDE9FE',
  accent:        '#0891B2',  // slightly darker cyan for legibility on light bg

  // ── Text ──────────────────────────────────────────────────
  textPrimary:   '#111118',
  textMuted:     '#6B7280',
  textFaint:     '#9CA3AF',

  // ── Semantic status ───────────────────────────────────────
  success:       '#059669',
  warning:       '#D97706',
  error:         '#DC2626',

  // ── Chat-specific ─────────────────────────────────────────
  bubbleUser:    '#7C3AED',
  bubbleAI:      '#F0F0F6',
} as const;

export type ThemeColors = typeof darkColors;
