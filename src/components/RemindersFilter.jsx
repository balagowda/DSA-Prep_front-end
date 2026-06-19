import React from 'react';

export default function RemindersFilter({ activeFilter, onSelectFilter }) {
  const intervals = [
    { value: '3', label: '3 Days', dotClass: 'day-3' },
    { value: '7', label: '7 Days', dotClass: 'day-7' },
    { value: '15', label: '15 Days', dotClass: 'day-15' }
  ];

  return (
    <section className="reminders-filter-summary" id="remindersFilterSummary" aria-label="Reminder filters">
      <div className="reminder-filter-info">
        <p className="eyebrow">Filter Reminders</p>
      </div>
      <div className="reminder-filter-options">
        {intervals.map((item) => (
          <button 
            key={item.value}
            className={`reminder-filter-btn ${activeFilter === item.value ? 'is-active' : ''}`}
            type="button"
            onClick={() => onSelectFilter(item.value)}
          >
            <span className="filter-label">{item.label}</span>
            <span className={`reminder-dot ${item.dotClass}`}></span>
          </button>
        ))}
      </div>
    </section>
  );
}
