import SettingsDropdown from './SettingsDropdown';
import Icon from './shared/Icon';
import ThemeToggle from './shared/ThemeToggle';
import ProfileMenu from './shared/ProfileMenu';

export default function ContentHeader({
  selectedTopic,
  isSystemTopic,
  onRenameTopic,
  onDeleteTopic,
  onAddProblem,
  theme,
  onToggleTheme,
  onGoHome,
  user,
  onNavigate,
  onSignOut
}) {
  const isReminders = selectedTopic === 'Reminders';

  return (
    <header className="content-header">
      <div>
        <p className="eyebrow">Selected topic</p>
        <h2 id="selectedTopicTitle">{selectedTopic}</h2>
      </div>
      <div className="header-actions">
        <button className="ghost-button home-back-btn" type="button" onClick={onGoHome} title="Back to Home">
          <Icon name="home" size={17} />
          <span>Home</span>
        </button>

        <ThemeToggle theme={theme} onToggleTheme={onToggleTheme} />
        {onNavigate && <ProfileMenu user={user} onNavigate={onNavigate} onSignOut={onSignOut} />}

        {!isSystemTopic && !isReminders && (
          <SettingsDropdown onRename={onRenameTopic} onDelete={onDeleteTopic} />
        )}

        {!isReminders && (
          <button className="primary-button" type="button" onClick={onAddProblem}>
            <Icon name="plus" size={16} />
            <span>Add Problem</span>
          </button>
        )}
      </div>
    </header>
  );
}
