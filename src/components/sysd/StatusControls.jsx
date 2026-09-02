import Icon from '../shared/Icon';

/** Coloured pill showing a topic or case status. */
export function StatusPill({ meta, size = 'md' }) {
  if (!meta) return null;
  return (
    <span className={`status-pill tone-${meta.tone} ${size === 'sm' ? 'is-small' : ''}`}>
      {meta.label}
    </span>
  );
}

/** Five clickable dots recording how solid a concept feels. */
export function ConfidenceDots({ value = 0, onChange, readOnly = false }) {
  return (
    <div className="confidence-dots" role={readOnly ? undefined : 'group'} aria-label="Confidence">
      {[1, 2, 3, 4, 5].map((level) => {
        const filled = level <= value;
        if (readOnly) {
          return <span key={level} className={`confidence-dot ${filled ? 'is-filled' : ''}`} />;
        }
        return (
          <button
            key={level}
            type="button"
            className={`confidence-dot ${filled ? 'is-filled' : ''}`}
            aria-label={`Set confidence to ${level} of 5`}
            aria-pressed={filled}
            onClick={(event) => {
              event.stopPropagation();
              // Clicking the current level clears it, so 1 is not a floor.
              onChange(value === level ? 0 : level);
            }}
          />
        );
      })}
    </div>
  );
}

/** The seven interview passes as a compact, clickable row. */
export function ChecklistPips({ steps, checklist = {}, onToggle, readOnly = false }) {
  return (
    <div className="checklist-pips">
      {steps.map((step, index) => {
        const done = !!checklist[step.key];
        const className = `checklist-pip ${done ? 'is-done' : ''}`;
        const title = `${index + 1}. ${step.label}${done ? ' — done' : ''}`;
        if (readOnly) {
          return <span key={step.key} className={className} title={title}>{done ? <Icon name="check" size={11} strokeWidth={3.5} /> : index + 1}</span>;
        }
        return (
          <button
            key={step.key}
            type="button"
            className={className}
            title={title}
            aria-label={title}
            aria-pressed={done}
            onClick={(event) => {
              event.stopPropagation();
              onToggle(step.key, !done);
            }}
          >
            {done ? <Icon name="check" size={11} strokeWidth={3.5} /> : index + 1}
          </button>
        );
      })}
    </div>
  );
}
