import Icon from './Icon';

export default function ThemeToggle({ theme, onToggleTheme }) {
  return (
    <button
      className="theme-toggle-btn"
      type="button"
      aria-label="Toggle theme"
      title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
      onClick={onToggleTheme}
    >
      <Icon name={theme === 'dark' ? 'sun' : 'moon'} className="theme-icon" />
    </button>
  );
}
