/**
 * Centralized dynamic theme palettes (Light & Dark).
 * COLORS exports CSS variable references so inline JSX styles update live on theme switch.
 */
export const LIGHT_COLORS = {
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

export const DARK_COLORS = {
  page: '#191815',
  sidebar: '#211f1b',
  rule: '#34312b',
  ink: '#ece8dc',
  inkSoft: '#b8b2a4',
  muted: '#8d877a',
  faint: '#656055',
  accent: '#d99345',
  todo: '#8f897c',
  done: '#789c60',
  overdue: '#e05a4d',
};

export const THEMES = {
  light: LIGHT_COLORS,
  dark: DARK_COLORS,
};

export const COLORS = {
  page: 'var(--page)',
  sidebar: 'var(--sidebar)',
  rule: 'var(--rule)',
  ink: 'var(--ink)',
  inkSoft: 'var(--ink-soft)',
  muted: 'var(--muted)',
  faint: 'var(--faint)',
  accent: 'var(--accent)',
  todo: 'var(--todo)',
  done: 'var(--done)',
  overdue: 'var(--overdue)',
};

const THEME_STORAGE_KEY = 'workspace-theme';

const mix = (colorA, pctA, colorB) =>
  `color-mix(in srgb, ${colorA} ${pctA}%, ${colorB})`;

function buildCssVarMap(palette, themeName) {
  const isDark = themeName === 'dark';
  const contrastOnAccent = isDark ? palette.ink : palette.page;
  const cardSurface = isDark
    ? mix(palette.sidebar, 68, palette.page)
    : mix(palette.page, 78, palette.sidebar);
  const boxSurface = isDark
    ? mix(palette.sidebar, 55, palette.page)
    : mix(palette.page, 85, palette.sidebar);
  const hoverSurface = isDark
    ? mix(palette.ink, 7, palette.sidebar)
    : palette.sidebar;
  const shadowColor = isDark ? '#000000' : palette.ink;

  return {
    // Core 11 palette tokens
    '--page': palette.page,
    '--sidebar': palette.sidebar,
    '--rule': palette.rule,
    '--ink': palette.ink,
    '--ink-soft': palette.inkSoft,
    '--muted': palette.muted,
    '--faint': palette.faint,
    '--accent': palette.accent,
    '--todo': palette.todo,
    '--done': palette.done,
    '--overdue': palette.overdue,

    // Surfaces & borders
    '--body-surface': palette.page,
    '--card-bg': cardSurface,
    '--box-bg': boxSurface,
    '--box-row-hover-bg': hoverSurface,
    '--pill-hover-bg': hoverSurface,
    '--menu-hover-bg': hoverSurface,
    '--tinted-pill-bg': mix(palette.accent, isDark ? 12 : 8, palette.page),
    '--pure-white': contrastOnAccent,

    '--border-control': palette.rule,
    '--border-control-hover': palette.faint,
    '--border-search-focus': palette.muted,
    '--border-soft': palette.rule,
    '--border-soft-hover': palette.faint,
    '--border-card': palette.rule,
    '--border-card-alt': palette.rule,
    '--border-table-head': palette.rule,
    '--border-table-row': mix(palette.rule, 70, palette.page),
    '--border-metric': palette.rule,
    '--border-divider': palette.rule,
    '--border-tinted-pill': mix(palette.accent, 22, palette.rule),
    '--switch-off-bg': palette.faint,

    // Text hierarchy
    '--ink-strong': palette.ink,
    '--ink-warm': palette.ink,
    '--ink-search-icon': palette.ink,
    '--ink-dark-muted': palette.inkSoft,
    '--ink-meta': palette.inkSoft,
    '--ink-muted-slate': palette.inkSoft,
    '--ink-label-muted': palette.muted,
    '--ink-eyebrow': palette.muted,
    '--ink-code-id': palette.muted,
    '--ink-total': palette.inkSoft,

    // Green (--done) tokens
    '--green-primary': palette.done,
    '--green-primary-hover': mix(palette.done, 82, palette.ink),
    '--green-switch-on': palette.done,
    '--green-bar': palette.done,
    '--green-active-bg': mix(palette.done, isDark ? 22 : 18, palette.page),
    '--green-active-ink': mix(palette.done, isDark ? 40 : 55, palette.ink),
    '--green-selected-bg': mix(palette.done, isDark ? 18 : 14, palette.page),
    '--green-selected-ink': mix(palette.done, isDark ? 35 : 55, palette.ink),
    '--green-selected-card-bg': mix(palette.done, isDark ? 16 : 12, palette.page),
    '--green-subtitle-active': mix(palette.done, isDark ? 45 : 65, palette.ink),
    '--green-card-border': mix(palette.done, 36, palette.rule),
    '--green-card-top': palette.done,
    '--green-track-bg': mix(palette.done, 20, palette.page),
    '--green-badge-text': palette.done,
    '--green-done-text': palette.done,

    '--on-track-border': mix(palette.done, 34, palette.rule),
    '--on-track-header-bg': mix(palette.done, isDark ? 18 : 14, palette.page),
    '--on-track-header-border': mix(palette.done, 30, palette.rule),
    '--on-track-icon-bg': palette.done,
    '--on-track-title': mix(palette.done, isDark ? 45 : 65, palette.ink),
    '--on-track-tab-border': mix(palette.done, 48, palette.rule),

    // Completed tokens
    '--completed-border': palette.rule,
    '--completed-header-bg': palette.sidebar,
    '--completed-header-border': palette.rule,
    '--completed-icon-bg': palette.inkSoft,
    '--completed-title': palette.inkSoft,
    '--completed-tab-border': palette.muted,
    '--completed-tab-ink': palette.ink,

    // Danger (--overdue) tokens
    '--danger-accent': palette.overdue,
    '--danger-strong': palette.overdue,
    '--danger-title': mix(palette.overdue, isDark ? 65 : 82, palette.ink),
    '--danger-tag-ink': mix(palette.overdue, isDark ? 65 : 82, palette.ink),
    '--danger-active-ink': mix(palette.overdue, isDark ? 65 : 78, palette.ink),
    '--danger-arrow-ink': mix(palette.overdue, 50, palette.ink),
    '--danger-card-bg': mix(palette.overdue, isDark ? 16 : 10, palette.page),
    '--danger-card-border': mix(palette.overdue, 28, palette.rule),
    '--danger-track-bg': mix(palette.overdue, 18, palette.page),

    '--attention-box-border': mix(palette.overdue, 28, palette.rule),
    '--attention-header-bg': mix(palette.overdue, isDark ? 16 : 10, palette.page),
    '--attention-header-border': mix(palette.overdue, 26, palette.rule),
    '--attention-tab-border': mix(palette.overdue, 48, palette.rule),
    '--attention-tag-urgent-bg': mix(palette.overdue, isDark ? 20 : 14, palette.page),

    // Warning (--accent) tokens
    '--warning-accent': palette.accent,
    '--warning-icon-bg': palette.accent,
    '--warning-text': mix(palette.accent, isDark ? 65 : 82, palette.ink),
    '--warning-metric-ink': mix(palette.accent, isDark ? 65 : 82, palette.ink),
    '--warning-title': mix(palette.accent, isDark ? 60 : 76, palette.ink),
    '--warning-active-ink': mix(palette.accent, isDark ? 60 : 76, palette.ink),
    '--warning-arrow-ink': mix(palette.accent, 50, palette.ink),
    '--warning-card-bg': mix(palette.accent, isDark ? 17 : 13, palette.page),
    '--warning-card-border': mix(palette.accent, 32, palette.rule),
    '--warning-track-bg': mix(palette.accent, 20, palette.page),

    '--in-progress-box-border': mix(palette.accent, 32, palette.rule),
    '--in-progress-header-bg': mix(palette.accent, isDark ? 17 : 13, palette.page),
    '--in-progress-header-border': mix(palette.accent, 28, palette.rule),
    '--in-progress-tab-border': mix(palette.accent, 48, palette.rule),

    // Status Pills
    '--pill-blocked-bg': mix(palette.accent, isDark ? 28 : 28, palette.page),
    '--pill-blocked-ink': mix(palette.accent, isDark ? 55 : 72, palette.ink),
    '--pill-review-bg': mix(palette.accent, isDark ? 19 : 15, palette.page),
    '--pill-review-ink': mix(palette.accent, isDark ? 60 : 76, palette.ink),
    '--pill-in-progress-bg': mix(palette.done, isDark ? 22 : 18, palette.page),
    '--pill-in-progress-ink': mix(palette.done, isDark ? 45 : 60, palette.ink),
    '--pill-todo-bg': palette.sidebar,
    '--pill-todo-ink': palette.inkSoft,
    '--pill-done-bg': mix(palette.done, isDark ? 18 : 14, palette.page),
    '--pill-done-ink': palette.done,

    // Hovers, focus rings & shadows
    '--nav-hover-bg': mix(palette.ink, isDark ? 7 : 5, 'transparent'),
    '--workload-hover-bg': mix(palette.ink, isDark ? 6 : 4, 'transparent'),
    '--shadow-control': `0 1px 2px ${mix(shadowColor, isDark ? 25 : 5, 'transparent')}`,
    '--shadow-box': `0 1px 4px ${mix(shadowColor, isDark ? 25 : 5, 'transparent')}`,
    '--shadow-card-hover': `0 6px 16px ${mix(shadowColor, isDark ? 35 : 7, 'transparent')}`,
    '--shadow-client-card-hover': `0 6px 16px ${mix(shadowColor, isDark ? 32 : 6, 'transparent')}`,
    '--shadow-selected-card': `0 1px 4px ${mix(palette.done, 20, 'transparent')}`,
    '--shadow-menu': `0 8px 20px ${mix(shadowColor, isDark ? 45 : 9, 'transparent')}`,
    '--shadow-popover': `0 10px 24px ${mix(shadowColor, isDark ? 50 : 10, 'transparent')}`,
    '--shadow-switch-thumb': `0 1px 2px ${mix(shadowColor, isDark ? 40 : 18, 'transparent')}`,
    '--shadow-search-focus': `0 0 0 2px ${mix(palette.ink, 8, 'transparent')}`,
    '--focus-ink-ring': mix(palette.ink, 28, 'transparent'),
    '--focus-green-ring': mix(palette.done, 40, 'transparent'),
    '--focus-switch-ring': mix(palette.done, 40, 'transparent'),
    '--danger-icon-halo': mix(palette.overdue, 18, 'transparent'),
    '--danger-arrow-bg': mix(palette.overdue, 14, 'transparent'),
    '--warning-arrow-bg': mix(palette.accent, 16, 'transparent'),
    '--success-arrow-bg': mix(palette.done, 16, 'transparent'),
    '--search-highlight-bg': mix(palette.accent, 26, 'transparent'),
    '--search-highlight-active-bg': mix(palette.done, 26, 'transparent'),
  };
}

/**
 * Returns the initial theme preference from localStorage or system prefers-color-scheme.
 */
export function getInitialTheme() {
  if (typeof window === 'undefined') return 'light';
  const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
  if (stored === 'light' || stored === 'dark') return stored;
  if (window.matchMedia?.('(prefers-color-scheme: dark)').matches) {
    return 'dark';
  }
  return 'light';
}

/**
 * Dynamically applies the selected light or dark theme palette to :root and Bootstrap 5.
 */
export function applyThemeColors(
  themeName = getInitialTheme(),
  root = typeof document !== 'undefined' ? document.documentElement : null
) {
  if (!root) return 'light';
  const resolvedTheme = themeName === 'dark' ? 'dark' : 'light';
  const palette = THEMES[resolvedTheme];
  const vars = buildCssVarMap(palette, resolvedTheme);

  for (const [token, value] of Object.entries(vars)) {
    root.style.setProperty(token, value);
  }

  root.setAttribute('data-theme', resolvedTheme);
  root.setAttribute('data-bs-theme', resolvedTheme);

  if (typeof window !== 'undefined') {
    window.localStorage.setItem(THEME_STORAGE_KEY, resolvedTheme);
  }

  const themeMeta = document.querySelector('meta[name="theme-color"]');
  if (themeMeta) {
    themeMeta.setAttribute('content', palette.page);
  }

  return resolvedTheme;
}

export default COLORS;
