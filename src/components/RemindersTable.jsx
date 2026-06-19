import React from 'react';
import ProblemRow from './ProblemRow';
import { getAssignedTopic, naturalSort } from '../utils/dsaUtils';

export default function RemindersTable({ 
  problems, 
  topics, 
  onToggleSolved, 
  onEdit,
  sortColumn,
  sortDirection
}) {
  if (problems.length === 0) {
    return (
      <div className="reminders-container" id="remindersContainer">
        <div className="empty-state">
          <div className="empty-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="56" height="56" stroke="currentColor" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round">
              <rect x="2" y="7" width="20" height="14" rx="2" ry="2"></rect>
              <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path>
            </svg>
          </div>
          <h3>No reminder problems found</h3>
          <p>Try selecting a different filter interval or add a reminder.</p>
        </div>
      </div>
    );
  }

  // Group problems by assigned topic
  const groups = {};
  problems.forEach((problem) => {
    const topic = getAssignedTopic(problem, topics);
    if (!groups[topic]) groups[topic] = [];
    groups[topic].push(problem);
  });

  // Sort topics alphabetically, placing Uncategorized at the end
  const sortedTopics = Object.keys(groups).sort((a, b) => {
    if (a === "Uncategorized") return 1;
    if (b === "Uncategorized") return -1;
    return a.localeCompare(b);
  });

  return (
    <div className="reminders-container" id="remindersContainer">
      {sortedTopics.map((topicName) => {
        const groupProblems = [...groups[topicName]];
        
        // Sort problems inside this group
        groupProblems.sort((a, b) => {
          let comp = 0;
          if (sortColumn === "number") {
            comp = naturalSort(a.number, b.number);
          } else {
            comp = String(a.name).localeCompare(String(b.name), undefined, { sensitivity: "base" });
          }
          return sortDirection === "asc" ? comp : -comp;
        });

        return (
          <section key={topicName} className="topic-group-section">
            <h3 className="topic-group-heading">{topicName}</h3>
            <div className="problem-table-wrap">
              <div className="problem-table" role="table">
                <div role="rowgroup">
                  {groupProblems.map((problem) => (
                    <ProblemRow 
                      key={problem.id}
                      problem={problem}
                      topics={topics}
                      onToggleSolved={onToggleSolved}
                      onEdit={onEdit}
                    />
                  ))}
                </div>
              </div>
            </div>
          </section>
        );
      })}
    </div>
  );
}
