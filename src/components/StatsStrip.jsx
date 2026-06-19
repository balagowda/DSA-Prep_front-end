import React from 'react';

export default function StatsStrip({ 
  selectedTopic, 
  topicsCount, 
  multiTopicCount, 
  visibleProblemsCount 
}) {
  const isAllProblems = selectedTopic === 'All Problems';
  
  const gridStyle = {
    gridTemplateColumns: isAllProblems ? 'repeat(3, minmax(0, 1fr))' : 'repeat(4, minmax(0, 1fr))'
  };

  return (
    <section className="stats-strip" style={gridStyle} aria-label="Topic statistics">
      {isAllProblems && (
        <>
          <div id="statTopics">
            <span>{topicsCount}</span>
            <p>topics</p>
          </div>
          <div id="statMulti">
            <span>{multiTopicCount}</span>
            <p>multi-topic</p>
          </div>
        </>
      )}
      <div id="statProblems">
        <span>{visibleProblemsCount}</span>
        <p>visible problems</p>
      </div>
    </section>
  );
}
