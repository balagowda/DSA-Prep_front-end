import { useState } from 'react';
import { todayString, getDateAfterDays } from '../utils/dsaUtils';

/** Mounted only while open and keyed by the problem being edited, so the form
 *  starts from the right values without a prop-sync effect. */
export default function ProblemModal({ 
  onClose, 
  problem, 
  topics, 
  onSave, 
  onDelete,
  onAddTopic,
  showDialog 
}) {
  const [number, setNumber] = useState(problem?.number || '');
  const [name, setName] = useState(problem?.name || '');
  const [link, setLink] = useState(problem?.link || '');
  const [solved, setSolved] = useState(problem?.solved || false);
  const [reminderDays, setReminderDays] = useState(problem?.reminderDays || '');
  const [selectedTags, setSelectedTags] = useState(problem?.tags || []);
  const [descriptions, setDescriptions] = useState(problem?.descriptions || {});
  const [tagSearchQuery, setTagSearchQuery] = useState('');

  const query = tagSearchQuery.trim().toLowerCase();
  const availableTopics = query
    ? topics.filter((t) => t.toLowerCase().includes(query))
    : [...new Set([...topics.slice(0, 4), ...selectedTags])];

  const handleTagToggle = async (topic, checked) => {
    if (checked) {
      if (selectedTags.length >= 2) {
        await showDialog({
          title: "Tag Limit",
          message: "A question can have at most 2 topics.",
          confirmText: "Got it",
          cancelText: "",
          tone: "Notice"
        });
        return;
      }
      setSelectedTags([...selectedTags, topic]);
    } else {
      setSelectedTags(selectedTags.filter((t) => t !== topic));
    }
  };

  const handleAddCustomTag = () => {
    const formatted = tagSearchQuery.trim().replace(/\s+/g, " ");
    if (!formatted || topics.includes(formatted) || formatted.toLowerCase() === "all problems") return;
    onAddTopic(formatted);
    setSelectedTags([...selectedTags, formatted]);
    setTagSearchQuery('');
  };

  const handleDescriptionChange = (tag, text) => {
    setDescriptions(prev => ({
      ...prev,
      [tag]: text
    }));
  };

  const handleDeleteClick = async () => {
    if (!problem) return;
    const confirmed = await showDialog({
      title: "Delete Problem",
      message: "Delete this problem from every topic?",
      confirmText: "Delete",
      danger: true,
      tone: "Delete"
    });
    if (!confirmed) return;
    onDelete(problem.id);
    onClose();
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) return;

    if (link.trim()) {
      try {
        new URL(link.trim());
      } catch {
        showDialog({
          title: "Invalid URL",
          message: "Please enter a valid HTTP/HTTPS link.",
          confirmText: "Got it",
          cancelText: "",
          tone: "Notice"
        });
        return;
      }
    }

    const rSetAt = reminderDays ? (problem?.reminderDays === reminderDays ? problem.reminderSetAt : todayString()) : '';
    const rDueDate = reminderDays ? (problem?.reminderDays === reminderDays ? problem.reminderDueDate || getDateAfterDays(problem.reminderSetAt, Number.parseInt(reminderDays, 10)) : getDateAfterDays(todayString(), Number.parseInt(reminderDays, 10))) : '';

    const savedData = {
      id: problem ? problem.id : undefined,
      number: number.trim(),
      name: name.trim(),
      link: link.trim(),
      solved,
      reminderDays,
      reminderSetAt: rSetAt,
      reminderDueDate: rDueDate,
      tags: selectedTags,
      descriptions: Object.fromEntries(
        selectedTags.map((tag) => [tag, descriptions[tag] || ''])
      )
    };

    onSave(savedData);
    onClose();
  };

  const canAdd = tagSearchQuery && !topics.some(t => t.toLowerCase() === query);

  return (
    <div 
      className="modal-backdrop is-open"
      id="problemModal"
      onClick={(e) => {
        if (e.target.id === 'problemModal') onClose();
      }}
    >
      <section className="modal" role="dialog" aria-modal="true" aria-labelledby="modalTitle">
        <div className="modal-header">
          <h2 id="modalTitle">{problem ? 'Edit Problem' : 'Add Problem'}</h2>
          <button className="icon-button subtle" type="button" aria-label="Close" title="Close" onClick={onClose}>x</button>
        </div>
        <form onSubmit={handleSubmit} className="problem-form" id="problemForm">
          <label>
            Question number
            <input 
              type="text" 
              placeholder="1" 
              required
              maxLength="12"
              value={number}
              onChange={(e) => setNumber(e.target.value)}
            />
          </label>
          <label>
            Problem name
            <input 
              type="text" 
              placeholder="Two Sum" 
              required 
              maxLength="80"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </label>
          <label>
            Link
            <input 
              type="url" 
              placeholder="https://leetcode.com/problems/two-sum/" 
              required
              value={link}
              onChange={(e) => setLink(e.target.value)}
            />
          </label>

          <div className="form-grid">
            <label className="check-label">
              <input 
                type="checkbox" 
                checked={solved}
                onChange={(e) => setSolved(e.target.checked)}
              />
              <span>Solved</span>
            </label>
            <label>
              Reminder
              <select 
                value={reminderDays}
                onChange={(e) => setReminderDays(e.target.value)}
              >
                <option value="">No reminder</option>
                <option value="3">Remind in 3 days</option>
                <option value="7">Remind in 7 days</option>
                <option value="15">Remind in 15 days</option>
              </select>
            </label>
          </div>

          <fieldset>
            <legend>Tags</legend>
            <p className="field-note">Choose up to 2 topics. Search existing topics or add a missing one.</p>
            <div className="tag-search">
              <input 
                type="search" 
                placeholder="Search tags" 
                autoComplete="off" 
                value={tagSearchQuery}
                onChange={(e) => setTagSearchQuery(e.target.value)}
              />
            </div>
            <div className="tag-options">
              {availableTopics.map((topic) => (
                <label key={topic} className="tag-choice">
                  <input 
                    type="checkbox" 
                    checked={selectedTags.includes(topic)}
                    onChange={(e) => handleTagToggle(topic, e.target.checked)}
                  />
                  <span>{topic}</span>
                </label>
              ))}
              {availableTopics.length === 0 && (
                <p className="tag-empty">No matching tags.</p>
              )}
            </div>
            {canAdd && (
              <button 
                className="add-tag-button" 
                type="button"
                onClick={handleAddCustomTag}
              >
                + Add "{tagSearchQuery}"
              </button>
            )}
          </fieldset>

          <div className="description-editor">
            {selectedTags.map((tag) => (
              <label key={tag}>
                Tips for {tag}
                <textarea 
                  placeholder="Pattern, edge cases, mistakes to avoid..."
                  value={descriptions[tag] || ''}
                  onChange={(e) => handleDescriptionChange(tag, e.target.value)}
                />
              </label>
            ))}
          </div>

          <div className="modal-actions">
            {problem && (
              <button 
                className="ghost-button" 
                type="button" 
                onClick={handleDeleteClick}
                style={{ color: 'var(--danger)', borderColor: 'var(--danger)' }}
              >
                Delete
              </button>
            )}
            <button className="primary-button" type="submit">Save Problem</button>
          </div>
        </form>
      </section>
    </div>
  );
}
