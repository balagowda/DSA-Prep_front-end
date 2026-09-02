import { useState } from 'react';
import Icon from '../shared/Icon';
import { CASE_STATUSES, DIFFICULTIES } from '../../utils/sdUtils';

const blankCase = (steps) => ({
  title: '',
  difficulty: 'medium',
  status: 'not-started',
  prompt: '',
  link: '',
  design: '',
  tags: [],
  checklist: Object.fromEntries(steps.map((step) => [step.key, false])),
  reminderDays: '',
  reminderSetAt: '',
  reminderDueDate: ''
});

/** Mounted only while open and keyed by the case being edited, so the draft
 *  starts from the right values without a prop-sync effect. */
export default function SysDCaseModal({
  caseStudy, steps, topicNames, onClose, onSave, onDelete
}) {
  const [draft, setDraft] = useState(
    () => (caseStudy ? { ...blankCase(steps), ...caseStudy } : blankCase(steps))
  );
  const [error, setError] = useState('');

  const set = (patch) => setDraft((current) => ({ ...current, ...patch }));

  const toggleStep = (key) => {
    const checklist = { ...draft.checklist, [key]: !draft.checklist[key] };
    const doneCount = steps.filter((step) => checklist[step.key]).length;
    // Keep status honest with the checklist rather than making you set both.
    let status = draft.status;
    if (doneCount === steps.length) status = 'done';
    else if (doneCount > 0 && draft.status === 'not-started') status = 'in-progress';
    else if (doneCount === 0 && draft.status === 'done') status = 'in-progress';
    set({ checklist, status });
  };

  const toggleTag = (name) => {
    const tags = draft.tags.includes(name)
      ? draft.tags.filter((tag) => tag !== name)
      : [...draft.tags, name];
    set({ tags });
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const title = draft.title.trim();
    if (!title) {
      setError('Give the case study a title.');
      return;
    }
    onSave({ ...draft, title, prompt: draft.prompt.trim(), design: draft.design.trim() });
  };

  const doneCount = steps.filter((step) => draft.checklist[step.key]).length;

  return (
    <div
      className="modal-backdrop is-open"
      id="sdCaseBackdrop"
      onClick={(event) => { if (event.target.id === 'sdCaseBackdrop') onClose(); }}
    >
      <section className="modal sd-modal wide" role="dialog" aria-modal="true" aria-labelledby="sdCaseTitle">
        <div className="modal-header">
          <h2 id="sdCaseTitle">{caseStudy ? 'Case Study' : 'New Case Study'}</h2>
          <button className="icon-button subtle" type="button" aria-label="Close" onClick={onClose}>
            <Icon name="close" size={16} />
          </button>
        </div>

        <form className="problem-form" onSubmit={handleSubmit}>
          <label>
            Title
            <input
              type="text"
              value={draft.title}
              placeholder="e.g. Design a Rate Limiter"
              onChange={(event) => set({ title: event.target.value })}
              autoComplete="off"
              autoFocus
            />
          </label>

          <div className="form-row">
            <label>
              Difficulty
              <select value={draft.difficulty} onChange={(event) => set({ difficulty: event.target.value })}>
                {DIFFICULTIES.map((item) => (
                  <option key={item.key} value={item.key}>{item.label}</option>
                ))}
              </select>
            </label>
            <label>
              Status
              <select value={draft.status} onChange={(event) => set({ status: event.target.value })}>
                {CASE_STATUSES.map((item) => (
                  <option key={item.key} value={item.key}>{item.label}</option>
                ))}
              </select>
            </label>
          </div>

          <label>
            The prompt
            <textarea
              rows="2"
              value={draft.prompt}
              placeholder="What is actually being asked, and at what scale?"
              onChange={(event) => set({ prompt: event.target.value })}
            />
          </label>

          <div className="checklist-editor">
            <div className="checklist-editor-head">
              <span>Design passes</span>
              <span className="checklist-progress">{doneCount} of {steps.length} complete</span>
            </div>
            {steps.map((step, index) => {
              const done = !!draft.checklist[step.key];
              return (
                <button
                  key={step.key}
                  type="button"
                  className={`checklist-item ${done ? 'is-done' : ''}`}
                  onClick={() => toggleStep(step.key)}
                  aria-pressed={done}
                >
                  <span className="checklist-box">
                    {done ? <Icon name="check" size={13} strokeWidth={3.5} /> : index + 1}
                  </span>
                  <span className="checklist-text">
                    <span className="checklist-label">{step.label}</span>
                    <span className="checklist-hint">{step.hint}</span>
                  </span>
                </button>
              );
            })}
          </div>

          <label>
            Your design
            <textarea
              rows="8"
              value={draft.design}
              placeholder={'Estimates, API sketch, data model, components, and the trade-offs you accepted.'}
              onChange={(event) => set({ design: event.target.value })}
            />
          </label>

          <label>
            Reference link
            <input
              type="url"
              value={draft.link}
              placeholder="https://"
              onChange={(event) => set({ link: event.target.value })}
            />
          </label>

          <div className="tag-picker">
            <span className="tag-picker-label">Related concepts</span>
            <div className="tag-picker-list">
              {topicNames.map((name) => (
                <button
                  key={name}
                  type="button"
                  className={`tag-chip ${draft.tags.includes(name) ? 'is-selected' : ''}`}
                  onClick={() => toggleTag(name)}
                  aria-pressed={draft.tags.includes(name)}
                >
                  {name}
                </button>
              ))}
            </div>
          </div>

          {error && <p className="auth-error" role="alert"><span>{error}</span></p>}

          <div className="modal-actions">
            {caseStudy && (
              <button type="button" className="ghost-button danger" onClick={() => onDelete(caseStudy)}>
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
