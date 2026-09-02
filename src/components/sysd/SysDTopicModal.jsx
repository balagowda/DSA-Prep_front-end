import { useState } from 'react';
import Icon from '../shared/Icon';
import { TOPIC_STATUSES } from '../../utils/sdUtils';
import { todayString, getDateAfterDays } from '../../utils/dsaUtils';

const REMINDER_CHOICES = [
  { value: '', label: 'No reminder' },
  { value: '3', label: 'Revise in 3 days' },
  { value: '7', label: 'Revise in 7 days' },
  { value: '15', label: 'Revise in 15 days' }
];

const blankTopic = (categories) => ({
  name: '',
  category: categories[0] || 'Fundamentals',
  status: 'not-started',
  confidence: 0,
  keyPoints: '',
  resources: [],
  reminderDays: '',
  reminderSetAt: '',
  reminderDueDate: ''
});

/** The parent mounts this only while open, keyed by the record being edited,
 *  so the draft always starts from the right values without a sync effect. */
export default function SysDTopicModal({ topic, categories, onClose, onSave, onDelete }) {
  const [draft, setDraft] = useState(
    () => (topic ? { ...blankTopic(categories), ...topic } : blankTopic(categories))
  );
  const [error, setError] = useState('');

  const set = (patch) => setDraft((current) => ({ ...current, ...patch }));

  const handleReminderChange = (value) => {
    if (!value) {
      set({ reminderDays: '', reminderSetAt: '', reminderDueDate: '' });
      return;
    }
    const today = todayString();
    set({
      reminderDays: value,
      reminderSetAt: today,
      reminderDueDate: getDateAfterDays(today, Number.parseInt(value, 10))
    });
  };

  const updateResource = (index, patch) => {
    set({
      resources: draft.resources.map((resource, i) =>
        (i === index ? { ...resource, ...patch } : resource))
    });
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const name = draft.name.trim();
    if (!name) {
      setError('Give the concept a name.');
      return;
    }
    onSave({
      ...draft,
      name,
      keyPoints: draft.keyPoints.trim(),
      resources: draft.resources
        .map((r) => ({ label: r.label.trim(), url: r.url.trim() }))
        .filter((r) => r.label || r.url)
    });
  };

  return (
    <div
      className="modal-backdrop is-open"
      id="sdTopicBackdrop"
      onClick={(event) => { if (event.target.id === 'sdTopicBackdrop') onClose(); }}
    >
      <section className="modal sd-modal" role="dialog" aria-modal="true" aria-labelledby="sdTopicTitle">
        <div className="modal-header">
          <h2 id="sdTopicTitle">{topic ? 'Edit Concept' : 'New Concept'}</h2>
          <button className="icon-button subtle" type="button" aria-label="Close" onClick={onClose}>
            <Icon name="close" size={16} />
          </button>
        </div>

        <form className="problem-form" onSubmit={handleSubmit}>
          <label>
            Concept
            <input
              type="text"
              value={draft.name}
              placeholder="e.g. Consistent Hashing"
              onChange={(event) => set({ name: event.target.value })}
              autoComplete="off"
              autoFocus
            />
          </label>

          <div className="form-row">
            <label>
              Category
              <select value={draft.category} onChange={(event) => set({ category: event.target.value })}>
                {categories.map((category) => (
                  <option key={category} value={category}>{category}</option>
                ))}
              </select>
            </label>

            <label>
              Status
              <select value={draft.status} onChange={(event) => set({ status: event.target.value })}>
                {TOPIC_STATUSES.map((status) => (
                  <option key={status.key} value={status.key}>{status.label}</option>
                ))}
              </select>
            </label>
          </div>

          <div className="form-row">
            <label>
              Confidence
              <div className="modal-confidence">
                {[1, 2, 3, 4, 5].map((level) => (
                  <button
                    key={level}
                    type="button"
                    className={`confidence-dot ${level <= draft.confidence ? 'is-filled' : ''}`}
                    aria-label={`Confidence ${level} of 5`}
                    onClick={() => set({ confidence: draft.confidence === level ? 0 : level })}
                  />
                ))}
                <span className="confidence-readout">{draft.confidence}/5</span>
              </div>
            </label>

            <label>
              Revision reminder
              <select value={draft.reminderDays} onChange={(event) => handleReminderChange(event.target.value)}>
                {REMINDER_CHOICES.map((choice) => (
                  <option key={choice.value} value={choice.value}>{choice.label}</option>
                ))}
              </select>
            </label>
          </div>

          {draft.reminderDueDate && (
            <p className="form-hint">Next review on {draft.reminderDueDate}.</p>
          )}

          <label>
            Key points
            <textarea
              rows="6"
              value={draft.keyPoints}
              placeholder="The mechanism in your own words, when it applies, and what it costs you."
              onChange={(event) => set({ keyPoints: event.target.value })}
            />
          </label>

          <div className="resource-editor">
            <div className="resource-editor-head">
              <span>Resources</span>
              <button
                type="button"
                className="ghost-button tiny"
                onClick={() => set({ resources: [...draft.resources, { label: '', url: '' }] })}
              >
                <Icon name="plus" size={13} />
                <span>Add link</span>
              </button>
            </div>

            {draft.resources.length === 0 && (
              <p className="resource-empty">No links yet — papers, talks, or blog posts go here.</p>
            )}

            {draft.resources.map((resource, index) => (
              <div key={index} className="resource-row">
                <input
                  type="text"
                  placeholder="Label"
                  value={resource.label}
                  onChange={(event) => updateResource(index, { label: event.target.value })}
                />
                <input
                  type="url"
                  placeholder="https://"
                  value={resource.url}
                  onChange={(event) => updateResource(index, { url: event.target.value })}
                />
                <button
                  type="button"
                  className="icon-button subtle"
                  aria-label="Remove link"
                  onClick={() => set({ resources: draft.resources.filter((_, i) => i !== index) })}
                >
                  <Icon name="close" size={14} />
                </button>
              </div>
            ))}
          </div>

          {error && <p className="auth-error" role="alert"><span>{error}</span></p>}

          <div className="modal-actions">
            {topic && (
              <button type="button" className="ghost-button danger" onClick={() => onDelete(topic)}>
                <Icon name="trash" size={15} />
                <span>Delete</span>
              </button>
            )}
            <div className="modal-actions-right">
              <button type="button" className="ghost-button" onClick={onClose}>Cancel</button>
              <button type="submit" className="primary-button">Save</button>
            </div>
          </div>
        </form>
      </section>
    </div>
  );
}
