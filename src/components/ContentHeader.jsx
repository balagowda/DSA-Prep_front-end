import React from 'react';
import SettingsDropdown from './SettingsDropdown';

export default function ContentHeader({ 
  selectedTopic, 
  isSystemTopic, 
  onRenameTopic, 
  onDeleteTopic, 
  onAddProblem 
}) {
  const isReminders = selectedTopic === 'Reminders';

  return (
    <header className="content-header">
      <div>
        <p className="eyebrow">Selected topic</p>
        <h2 id="selectedTopicTitle">{selectedTopic}</h2>
      </div>
      <div className="header-actions">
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
