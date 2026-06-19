import React, { useState } from 'react';
import { normalizeTopic } from '../utils/dsaUtils';

export default function TopicPanel({ 
  topics, 
  selectedTopic, 
  onSelectTopic, 
  problems, 
  onAddTopic 
}) {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [topicInput, setTopicInput] = useState('');
  const [tooltip, setTooltip] = useState({ show: false, topic: '', count: 0 });

  const handleAddSubmit = (e) => {
    e.preventDefault();
    const topic = normalizeTopic(topicInput);
    if (!topic || topics.includes(topic) || topic.toLowerCase() === "all problems") return;
    onAddTopic(topic);
    setTopicInput('');
    setIsFormOpen(false);
  };

  // Pie chart computations
  const solvedByTopic = topics.map((topic, index) => {
    const count = problems.filter((p) => p.solved && p.tags.includes(topic)).length;
    const color = `hsla(151, 82%, ${34 + (index % 5) * 8}%, ${0.88 - (index % 4) * 0.08})`;
    return { topic, count, color };
  });

  const uniqueSolved = problems.filter((p) => p.solved).length;
  const totalSectors = solvedByTopic.reduce((sum, item) => sum + item.count, 0);

  let gradient = '';
  const chartSegments = [];
  if (!totalSectors) {
    gradient = "rgba(32, 230, 134, 0.18) 0deg 360deg";
  } else {
    let cursor = 0;
    gradient = solvedByTopic
      .filter((item) => item.count > 0)
      .map((item) => {
        const size = (item.count / totalSectors) * 360;
        const start = cursor;
        const end = cursor + size;
        cursor = end;
        chartSegments.push({ ...item, start, end });
        return `${item.color} ${start}deg ${end}deg`;
      })
      .join(", ");
  }

  const handleMouseMove = (event) => {
    if (!chartSegments.length) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - rect.left - rect.width / 2;
    const y = event.clientY - rect.top - rect.height / 2;
    const angle = (Math.atan2(y, x) * 180) / Math.PI + 90;
    const normalized = angle < 0 ? angle + 360 : angle;
    const segment = chartSegments.find((item) => normalized >= item.start && normalized < item.end) || chartSegments[0];
    
    setTooltip({
      show: true,
      topic: segment.topic,
      count: segment.count
    });
  };

  const handleMouseLeave = () => {
    setTooltip({ show: false, topic: '', count: 0 });
  };

  return (
    <aside className="topic-panel" aria-label="Topics">
      <div className="topics-top">
        <div className="panel-header">
          <div className="panel-header-inner">
            <p className="eyebrow">DSA Prep</p>
            <div className="panel-header-title-row">
              <h1>Topics</h1>
              <button 
                className="icon-button" 
                type="button" 
                aria-label="Add topic" 
                title="Add topic"
                onClick={() => setIsFormOpen(!isFormOpen)}
              >
                +
              </button>
            </div>
          </div>
        </div>

        <form className={`topic-form ${isFormOpen ? '' : 'is-hidden'}`} onSubmit={handleAddSubmit}>
          <input 
            type="text" 
            placeholder="New topic" 
            autoComplete="off" 
            maxLength="36" 
            value={topicInput}
            onChange={(e) => setTopicInput(e.target.value)}
          />
          <button type="submit">Add</button>
          <button 
            className="topic-cancel" 
            type="button"
            onClick={() => {
              setTopicInput('');
              setIsFormOpen(false);
            }}
          >
            Cancel
          </button>
        </form>

        <button 
          className={`reminders-section-btn ${selectedTopic === 'Reminders' ? 'is-active' : ''}`}
          type="button"
          onClick={() => onSelectTopic('Reminders')}
        >
          <svg className="reminders-icon" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 0 1-3.46 0"></path>
          </svg>
          <span>Reminders</span>
        </button>

        <nav className="topic-list">
          {/* Virtual "All Problems" topic */}
          <button 
            type="button"
            className={`topic-item ${selectedTopic === 'All Problems' ? 'is-active' : ''}`}
            onClick={() => onSelectTopic('All Problems')}
          >
            <span>📂 All Problems</span>
            <span>{problems.length}</span>
          </button>

          {/* User topics */}
          {topics.map((topic) => {
            const count = problems.filter((p) => p.tags.includes(topic)).length;
            return (
              <button 
                key={topic}
                type="button"
                className={`topic-item ${selectedTopic === topic ? 'is-active' : ''}`}
                onClick={() => onSelectTopic(topic)}
              >
                <span>{topic}</span>
                <span>{count}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <section className="topic-chart-panel" aria-label="Solved by topic">
        <div>
          <p className="eyebrow">Solved Map</p>
          <h2>Topic Split</h2>
        </div>
        <div 
          className="pie-chart" 
          aria-label="Solved questions by topic"
          style={{ background: `conic-gradient(${gradient})` }}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
        >
          <span id="pieTotal">{uniqueSolved}</span>
        </div>
        <div className={`chart-tooltip ${tooltip.show ? '' : 'is-hidden'}`}>
          <strong>{tooltip.topic}</strong>
          {tooltip.count} solved
        </div>
        <div className="chart-legend">
          {solvedByTopic.map((item) => (
            <div key={item.topic} className="legend-item">
              <span className="legend-dot" style={{ backgroundColor: item.color }} />
              <span className="legend-name">{item.topic}</span>
              <span className="legend-count">{item.count}</span>
            </div>
          ))}
        </div>
      </section>
    </aside>
  );
}
