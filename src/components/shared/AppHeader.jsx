import Icon from './Icon';
import ThemeToggle from './ThemeToggle';
import ProfileMenu from './ProfileMenu';

/**
 * The header shared by both sections. The centre switcher is what lets you hop
 * between DSA and System Design without detouring through the landing page.
 */
export default function AppHeader({
  section,
  user,
  theme,
  onToggleTheme,
  onNavigate,
  onSignOut,
  transparent = false
}) {
  return (
    <header className={`app-header ${transparent ? 'is-transparent' : ''}`}>
      <button
        type="button"
        className="app-header-logo"
        onClick={() => onNavigate('landing')}
        title="Back to the start"
      >
        <Icon name="layers" size={24} className="logo-icon" />
        <span className="logo-text">Prep<strong>Deck</strong></span>
      </button>

      <nav className="section-switcher" aria-label="Section">
        <button
          type="button"
          className={`switcher-tab ${section === 'dsa' ? 'is-active' : ''}`}
          onClick={() => onNavigate('dsa-home')}
        >
          <Icon name="target" size={15} />
          <span>DSA</span>
        </button>
        <button
          type="button"
          className={`switcher-tab sd ${section === 'sd' ? 'is-active' : ''}`}
          onClick={() => onNavigate('sd-home')}
        >
          <Icon name="server" size={15} />
          <span>System Design</span>
        </button>
      </nav>

      <div className="app-header-actions">
        <ThemeToggle theme={theme} onToggleTheme={onToggleTheme} />
        <ProfileMenu user={user} onNavigate={onNavigate} onSignOut={onSignOut} />
      </div>
    </header>
  );
}
