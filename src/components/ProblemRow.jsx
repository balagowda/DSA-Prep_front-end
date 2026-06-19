import React, { useState } from 'react';
import { 
  getPlatform, 
  getReminderClass, 
  getReminderLabel, 
  getDateAfterDays,
  todayString
} from '../utils/dsaUtils';

export default function ProblemRow({ 
  problem, 
  topics, 
  onToggleSolved, 
  onEdit 
}) {
  const [isExpanded, setIsExpanded] = useState(false);

  const platform = getPlatform(problem.link);
  const dueDate = problem.reminderDueDate || (problem.reminderDays && problem.reminderSetAt ? getDateAfterDays(problem.reminderSetAt, Number.parseInt(problem.reminderDays, 10)) : "");
  const isOverdue = !problem.solved && dueDate && (todayString() > dueDate);

  const activeTags = problem.tags.filter((tag) => topics.includes(tag));

  return (
    <article className="problem-entry">
      <div className="problem-row" role="row">
        <div role="cell" className="solved-cell">
          <input 
            className="solved-check" 
            type="checkbox" 
            aria-label={`Mark ${problem.name} solved`} 
            checked={problem.solved} 
            onChange={(e) => onToggleSolved(problem.id, e.target.checked)}
          />
        </div>
        <div role="cell">{problem.number}</div>
        <div role="cell" className="name-cell">
          {isOverdue && <span className="overdue-tag">OVERDUE</span>}
          <a className="problem-link" href={problem.link} target="_blank" rel="noreferrer">
            <span className={`platform-icon ${platform.className}`} aria-hidden="true">
              {platform.icon}
            </span>
            <span>{problem.name}</span>
          </a>
        </div>
        <div role="cell" className="tips-cell">
          <button 
            className="description-toggle" 
            type="button" 
            aria-label={`Show tips for ${problem.name}`} 
            aria-expanded={isExpanded}
            onClick={() => setIsExpanded(!isExpanded)}
          >
            <span>{isExpanded ? '-' : '+'}</span><strong>Tips</strong>
          </button>
        </div>
        <div role="cell" className="reminder-cell">
          <span 
            className={`reminder-dot ${getReminderClass(problem)}`} 
            title={getReminderLabel(problem)} 
            aria-label={getReminderLabel(problem)}
          />
        </div>
        <div role="cell" className="edit-cell">
          <button 
            className="edit-row-button" 
            type="button" 
            aria-label={`Edit ${problem.name}`} 
            title="Edit problem"
            onClick={() => onEdit(problem)}
          >
            <span aria-hidden="true">Edit</span>
          </button>
        </div>
      </div>
      
      <div className={`description-details ${isExpanded ? '' : 'is-hidden'}`}>
        {activeTags.map((tag) => {
          const text = problem.descriptions[tag] || "No tip added yet.";
          return (
            <section key={tag} className="tip-block">
              <h4>{tag}</h4>
              <p>{text}</p>
            </section>
          );
        })}
      </div>
    </article>
  );
}
