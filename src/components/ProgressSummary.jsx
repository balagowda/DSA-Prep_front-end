import React from 'react';

export default function ProgressSummary({ solvedCount, unsolvedCount }) {
  const total = solvedCount + unsolvedCount;
  const percent = total > 0 ? Math.round((solvedCount / total) * 100) : 0;

  return (
    <section className="progress-summary" id="progressSummary" aria-label="Solved progress">
      <div className="progress-info">
        <p className="eyebrow">Progress</p>
        <div className="progress-counts">
          <span><strong>{solvedCount}</strong> solved</span>
          <span className="counts-dot">•</span>
          <span><strong>{unsolvedCount}</strong> unsolved</span>
        </div>
      </div>
      <div className="progress-track-row">
        <div className="horizontal-meter" aria-hidden="true">
          <span id="progressFill" style={{ width: `${percent}%` }}></span>
        </div>
        <h3 id="progressPercent">{percent}%</h3>
      </div>
    </section>
  );
}
