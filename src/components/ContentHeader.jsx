import React from 'react';
import SettingsDropdown from './SettingsDropdown';

export default function ContentHeader({ 
  selectedTopic, 
  isSystemTopic, 
  onRenameTopic, 
  onDeleteTopic, 
  onAddProblem,
  theme,
  onToggleTheme,
  onGoHome
}) {
  const isReminders = selectedTopic === 'Reminders';

  return (
    <header className="content-header">
      <div>
        <p className="eyebrow">Selected topic</p>
        <h2 id="selectedTopicTitle">{selectedTopic}</h2>
      </div>
      <div className="header-actions">
        <button 
          className="ghost-button home-back-btn" 
          type="button" 
          onClick={onGoHome}
          title="Back to Home"
          style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
        >
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
            <polyline points="9 22 9 12 15 12 15 22"></polyline>
          </svg>
          <span>Home</span>
        </button>
        {selectedTopic === 'All Problems' && (
          <button 
            className="theme-toggle-btn" 
            type="button" 
            aria-label="Toggle theme" 
            title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            onClick={onToggleTheme}
          >
            {theme === 'dark' ? (
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="theme-icon">
                <circle cx="12" cy="12" r="5"></circle>
                <line x1="12" y1="1" x2="12" y2="3"></line>
                <line x1="12" y1="21" x2="12" y2="23"></line>
                <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line>
                <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line>
                <line x1="1" y1="12" x2="3" y2="12"></line>
                <line x1="21" y1="12" x2="23" y2="12"></line>
                <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line>
                <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="theme-icon">
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>
              </svg>
            )}
          </button>
        )}
        {!isSystemTopic && !isReminders && (
          <SettingsDropdown 
            onRename={onRenameTopic} 
            onDelete={onDeleteTopic} 
          />
        )}
        {!isReminders && (
          <button 
            className="primary-button" 
            type="button"
            onClick={onAddProblem}
          >
            Add Problem
          </button>
        )}
      </div>
    </header>
  );
}
