/**
 * Centralized color palette containing ONLY the original 11 starter colors.
 * All derived surfaces, tints, borders, and shadows use CSS color-mix() on these 11 tokens.
 */
export const COLORS = {
  page: '#f4f1e6',
  sidebar: '#ebe7d9',
  rule: '#ddd8c8',
  ink: '#23211c',
  inkSoft: '#57534a',
  muted: '#8f8a7d',
  faint: '#b3ae9f',
  accent: '#b8742f',
  todo: '#8a8578',
  done: '#5f7a4c',
  overdue: '#c0392b',
};

const mix = (colorA, pctA, colorB) =>
  `color-mix(in srgb, ${colorA} ${pctA}%, ${colorB})`;

const CSS_VAR_MAP = {
  // Original 11 root tokens
  '--page': COLORS.page,
  '--sidebar': COLORS.sidebar,
  '--rule': COLORS.rule,
  '--ink': COLORS.ink,
  '--ink-soft': COLORS.inkSoft,
  '--muted': COLORS.muted,
  '--faint': COLORS.faint,
  '--accent': COLORS.accent,
  '--todo': COLORS.todo,
  '--done': COLORS.done,
  '--overdue': COLORS.overdue,

  // Derived surfaces & borders (strictly from the 11 tokens)
  '--body-surface': COLORS.page,
  '--card-bg': mix(COLORS.page, 78, COLORS.sidebar),
  '--box-bg': mix(COLORS.page, 85, COLORS.sidebar),
  '--box-row-hover-bg': mix(COLORS.sidebar, 65, COLORS.page),
  '--pill-hover-bg': COLORS.sidebar,
  '--menu-hover-bg': COLORS.sidebar,
  '--tinted-pill-bg': mix(COLORS.accent, 8, COLORS.page),
  '--pure-white': COLORS.page,

  '--border-control': COLORS.rule,
  '--border-control-hover': COLORS.faint,
  '--border-search-focus': COLORS.muted,
  '--border-soft': COLORS.rule,
  '--border-soft-hover': COLORS.faint,
  '--border-card': COLORS.rule,
  '--border-card-alt': COLORS.rule,
  '--border-table-head': COLORS.rule,
  '--border-table-row': mix(COLORS.rule, 70, COLORS.page),
  '--border-metric': COLORS.rule,
  '--border-divider': COLORS.rule,
  '--border-tinted-pill': mix(COLORS.accent, 18, COLORS.rule),
  '--switch-off-bg': COLORS.faint,

  // Derived text tokens
  '--ink-strong': COLORS.ink,
  '--ink-warm': COLORS.ink,
  '--ink-search-icon': COLORS.ink,
  '--ink-dark-muted': COLORS.inkSoft,
  '--ink-meta': COLORS.inkSoft,
  '--ink-muted-slate': COLORS.inkSoft,
  '--ink-label-muted': COLORS.muted,
  '--ink-eyebrow': COLORS.muted,
  '--ink-code-id': COLORS.muted,
  '--ink-total': COLORS.inkSoft,

  // Derived Green (--done) tokens
  '--green-primary': COLORS.done,
  '--green-primary-hover': mix(COLORS.done, 82, COLORS.ink),
  '--green-switch-on': COLORS.done,
  '--green-bar': COLORS.done,
  '--green-active-bg': mix(COLORS.done, 18, COLORS.page),
  '--green-active-ink': mix(COLORS.done, 55, COLORS.ink),
  '--green-selected-bg': mix(COLORS.done, 14, COLORS.page),
  '--green-selected-ink': mix(COLORS.done, 55, COLORS.ink),
  '--green-selected-card-bg': mix(COLORS.done, 12, COLORS.page),
  '--green-subtitle-active': mix(COLORS.done, 65, COLORS.ink),
  '--green-card-border': mix(COLORS.done, 32, COLORS.rule),
  '--green-card-top': COLORS.done,
  '--green-track-bg': mix(COLORS.done, 18, COLORS.page),
  '--green-badge-text': COLORS.done,
  '--green-done-text': COLORS.done,

  '--on-track-border': mix(COLORS.done, 32, COLORS.rule),
  '--on-track-header-bg': mix(COLORS.done, 14, COLORS.page),
  '--on-track-header-border': mix(COLORS.done, 28, COLORS.rule),
  '--on-track-icon-bg': COLORS.done,
  '--on-track-title': mix(COLORS.done, 65, COLORS.ink),
  '--on-track-tab-border': mix(COLORS.done, 45, COLORS.rule),

  // Derived Completed (--todo / --ink-soft) tokens
  '--completed-border': COLORS.rule,
  '--completed-header-bg': COLORS.sidebar,
  '--completed-header-border': COLORS.rule,
  '--completed-icon-bg': COLORS.inkSoft,
  '--completed-title': COLORS.inkSoft,
  '--completed-tab-border': COLORS.muted,
  '--completed-tab-ink': COLORS.ink,

  // Derived Danger (--overdue) tokens
  '--danger-accent': COLORS.overdue,
  '--danger-strong': COLORS.overdue,
  '--danger-title': mix(COLORS.overdue, 82, COLORS.ink),
  '--danger-tag-ink': mix(COLORS.overdue, 82, COLORS.ink),
  '--danger-active-ink': mix(COLORS.overdue, 78, COLORS.ink),
  '--danger-arrow-ink': mix(COLORS.overdue, 50, COLORS.ink),
  '--danger-card-bg': mix(COLORS.overdue, 10, COLORS.page),
  '--danger-card-border': mix(COLORS.overdue, 24, COLORS.rule),
  '--danger-track-bg': mix(COLORS.overdue, 15, COLORS.page),

  '--attention-box-border': mix(COLORS.overdue, 24, COLORS.rule),
  '--attention-header-bg': mix(COLORS.overdue, 10, COLORS.page),
  '--attention-header-border': mix(COLORS.overdue, 22, COLORS.rule),
  '--attention-tab-border': mix(COLORS.overdue, 45, COLORS.rule),
  '--attention-tag-urgent-bg': mix(COLORS.overdue, 14, COLORS.page),

  // Derived Warning (--accent) tokens
  '--warning-accent': COLORS.accent,
  '--warning-icon-bg': COLORS.accent,
  '--warning-text': mix(COLORS.accent, 82, COLORS.ink),
  '--warning-metric-ink': mix(COLORS.accent, 82, COLORS.ink),
  '--warning-title': mix(COLORS.accent, 76, COLORS.ink),
  '--warning-active-ink': mix(COLORS.accent, 76, COLORS.ink),
  '--warning-arrow-ink': mix(COLORS.accent, 50, COLORS.ink),
  '--warning-card-bg': mix(COLORS.accent, 13, COLORS.page),
  '--warning-card-border': mix(COLORS.accent, 28, COLORS.rule),
  '--warning-track-bg': mix(COLORS.accent, 18, COLORS.page),

  '--in-progress-box-border': mix(COLORS.accent, 28, COLORS.rule),
  '--in-progress-header-bg': mix(COLORS.accent, 13, COLORS.page),
  '--in-progress-header-border': mix(COLORS.accent, 26, COLORS.rule),
  '--in-progress-tab-border': mix(COLORS.accent, 45, COLORS.rule),

  // Status Pills (strictly from the 11 tokens)
  '--pill-blocked-bg': mix(COLORS.accent, 28, COLORS.page),
  '--pill-blocked-ink': mix(COLORS.accent, 72, COLORS.ink),
  '--pill-review-bg': mix(COLORS.accent, 15, COLORS.page),
  '--pill-review-ink': mix(COLORS.accent, 76, COLORS.ink),
  '--pill-in-progress-bg': mix(COLORS.done, 18, COLORS.page),
  '--pill-in-progress-ink': mix(COLORS.done, 60, COLORS.ink),
  '--pill-todo-bg': COLORS.sidebar,
  '--pill-todo-ink': COLORS.inkSoft,
  '--pill-done-bg': mix(COLORS.done, 14, COLORS.page),
  '--pill-done-ink': COLORS.done,

  // Translucent hovers, focus rings & shadows (derived via transparent)
  '--nav-hover-bg': mix(COLORS.ink, 5, 'transparent'),
  '--workload-hover-bg': mix(COLORS.ink, 4, 'transparent'),
  '--shadow-control': `0 1px 2px ${mix(COLORS.ink, 5, 'transparent')}`,
  '--shadow-box': `0 1px 4px ${mix(COLORS.ink, 5, 'transparent')}`,
  '--shadow-card-hover': `0 6px 16px ${mix(COLORS.ink, 7, 'transparent')}`,
  '--shadow-client-card-hover': `0 6px 16px ${mix(COLORS.ink, 6, 'transparent')}`,
  '--shadow-selected-card': `0 1px 4px ${mix(COLORS.done, 16, 'transparent')}`,
  '--shadow-menu': `0 8px 20px ${mix(COLORS.ink, 9, 'transparent')}`,
  '--shadow-popover': `0 10px 24px ${mix(COLORS.ink, 10, 'transparent')}`,
  '--shadow-switch-thumb': `0 1px 2px ${mix(COLORS.ink, 18, 'transparent')}`,
  '--shadow-search-focus': `0 0 0 2px ${mix(COLORS.ink, 6, 'transparent')}`,
  '--focus-ink-ring': mix(COLORS.ink, 25, 'transparent'),
  '--focus-green-ring': mix(COLORS.done, 35, 'transparent'),
  '--focus-switch-ring': mix(COLORS.done, 35, 'transparent'),
  '--danger-icon-halo': mix(COLORS.overdue, 14, 'transparent'),
  '--danger-arrow-bg': mix(COLORS.overdue, 11, 'transparent'),
  '--warning-arrow-bg': mix(COLORS.accent, 14, 'transparent'),
  '--success-arrow-bg': mix(COLORS.done, 14, 'transparent'),
  '--search-highlight-bg': mix(COLORS.accent, 22, 'transparent'),
  '--search-highlight-active-bg': mix(COLORS.done, 22, 'transparent'),
};

/**
 * Injects all CSS custom properties derived from the 11 starter COLORS onto :root.
 */
export function applyThemeColors(root = document.documentElement) {
  if (!root) return;
  for (const [token, value] of Object.entries(CSS_VAR_MAP)) {
    root.style.setProperty(token, value);
  }
}

export default COLORS;
