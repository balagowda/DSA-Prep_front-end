import React from 'react';

export default function TableTools({ 
  searchMode, 
  onSearchModeChange, 
  searchQuery, 
  onSearchQueryChange 
}) {
  return (
    <section className="table-tools" aria-label="Problem search">
      <label>
        Search by
        <select 
          id="searchMode" 
          value={searchMode}
          onChange={(e) => onSearchModeChange(e.target.value)}
        >
          <option value="name">Problem name</option>
          <option value="number">Question number</option>
        </select>
      </label>
      <label>
        Query
        <input 
          id="problemSearchInput" 
          type="search" 
          placeholder="Search problems" 
          autoComplete="off" 
          value={searchQuery}
          onChange={(e) => onSearchQueryChange(e.target.value)}
        />
      </label>
    </section>
  );
}
