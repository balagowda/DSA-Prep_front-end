import React from 'react';
import ProblemRow from './ProblemRow';

export default function ProblemTable({ 
  problems, 
  topics, 
  onToggleSolved, 
  onEdit, 
  sortColumn, 
  sortDirection, 
  onSort,
  searchQuery
}) {
  const getSortClass = (column) => {
    return `sortable-header ${sortColumn === column ? 'is-active sort-' + sortDirection : ''}`;
  };

  return (
    <div className="problem-table-wrap" id="defaultTableWrap">
      {problems.length === 0 ? (
        <div className="empty-state" id="emptyState">
          <div className="empty-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="56" height="56" stroke="currentColor" strokeWidth="1.25" fill="none" strokeLinecap="round" strokeLinejoin="round">
              <rect x="2" y="7" width="20" height="14" rx="2" ry="2"></rect>
              <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path>
            </svg>
          </div>
          <h3>{searchQuery ? "No matching problems found" : "No problems here yet"}</h3>
          <p>
            {searchQuery 
              ? "Try a different question number or problem name." 
              : "Add a problem and tag it with this topic to make it appear here."}
          </p>
        </div>
      ) : (
        <div className="problem-table" role="table">
          <div role="rowgroup" className="table-head">
            <div role="columnheader">Solved</div>
            <div 
              role="columnheader" 
              className={getSortClass('number')} 
              onClick={() => onSort('number')}
              tabIndex={0}
              aria-label="Sort by number"
            >
              <span>#</span>
              <svg className="sort-icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" strokeLinecap="round" strokeLinejoin="round">
                <path className="arrow-up" d="M18 11l-6-6-6 6"></path>
                <path className="arrow-down" d="M18 13l-6 6-6 6"></path>
              </svg>
            </div>
            <div 
              role="columnheader" 
              className={getSortClass('name')} 
              onClick={() => onSort('name')}
              tabIndex={0}
              aria-label="Sort by problem name"
            >
              <span>Problem</span>
              <svg className="sort-icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
                <path className="arrow-up" d="M18 11l-6-6-6 6"></path>
                <path className="arrow-down" d="M18 13l-6 6-6 6"></path>
              </svg>
            </div>
            <div role="columnheader">Tips</div>
            <div role="columnheader">Reminder</div>
            <div role="columnheader">Actions</div>
          </div>
          <div role="rowgroup" id="problemRows">
            {problems.map((problem) => (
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
      )}
    </div>
  );
}
