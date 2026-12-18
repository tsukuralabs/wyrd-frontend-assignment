import { HalfMoonIcon, SunIcon } from '../../icons/icons';
import './ThemeToggle.css';

/**
 * Dynamic Light / Dark theme toggle using Sun and Half Moon icons.
 */
const ThemeToggle = ({
  theme = 'light',
  onChangeTheme,
  compact = false,
}) => {
  const isLight = theme === 'light';
  const isDark = theme === 'dark';

  return (
    <div
      className={`theme-toggle ${
        compact ? 'theme-toggle--compact' : 'theme-toggle--full'
      }`}
      role="group"
      aria-label="Theme mode"
    >
      <button
        type="button"
        className={`theme-toggle__btn ${isLight ? 'is-active' : ''}`}
        aria-pressed={isLight}
        aria-label="Light theme"
        title="Light theme"
        onClick={() => onChangeTheme?.('light')}
      >
        <SunIcon size={compact ? 14 : 15} />
        {!compact && <span>Light</span>}
      </button>

      <button
        type="button"
        className={`theme-toggle__btn ${isDark ? 'is-active' : ''}`}
        aria-pressed={isDark}
        aria-label="Dark theme"
        title="Dark theme"
        onClick={() => onChangeTheme?.('dark')}
      >
        <HalfMoonIcon size={compact ? 13 : 14} />
        {!compact && <span>Dark</span>}
      </button>
    </div>
  );
};

export default ThemeToggle;
