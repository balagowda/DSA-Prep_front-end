import React, { useState } from 'react';
import * as api from '../utils/api';

export default function NotesPage({
  topics,
  selectedTopic,
  onSelectTopic,
  notes,
  setNotes,
  theme,
  onToggleTheme,
  onNavigate,
  showDialog
}) {
  const [sidebarSearch, setSidebarSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [noteTitle, setNoteTitle] = useState('');
  const [noteDescription, setNoteDescription] = useState('');
  const [noteTopic, setNoteTopic] = useState('');

  // Filter topics in sidebar
  const filteredTopics = topics.filter((topic) =>
    topic.toLowerCase().includes(sidebarSearch.toLowerCase())
  );

  // Filter notes by selected topic
  // Note: selectedTopic can be "All Notes"
  const isAllNotes = selectedTopic === 'All Notes' || selectedTopic === 'All Problems';
  const activeTopic = isAllNotes ? 'All Notes' : selectedTopic;

  const filteredNotes = isAllNotes
    ? notes
    : notes.filter((note) => note.topic === selectedTopic);

  // Handle open modal
  const handleOpenAddModal = () => {
    // Default to currently selected topic if it's a specific one, else first topic
    setNoteTopic(isAllNotes ? (topics[0] || 'Array') : selectedTopic);
    setNoteTitle('');
    setNoteDescription('');
    setIsModalOpen(true);
  };

  // Handle save note
  const handleSaveNote = async (e) => {
    e.preventDefault();
    if (!noteTitle.trim() || !noteDescription.trim()) return;

    try {
      const created = await api.createNote({
        topic: noteTopic,
        title: noteTitle.trim(),
        description: noteDescription.trim()
      });
      setNotes([...notes, created]);
      setIsModalOpen(false);
    } catch (error) {
      console.error("Failed to save note", error);
    }
  };

  // Handle delete note
  const handleDeleteNote = async (id) => {
    const confirmed = await showDialog({
      title: "Delete Note",
      message: "Are you sure you want to delete this note?",
      confirmText: "Delete",
      danger: true,
      tone: "Delete"
    });
    if (confirmed) {
      try {
        await api.deleteNote(id);
        setNotes(notes.filter((note) => note.id !== id));
      } catch (error) {
        console.error("Failed to delete note", error);
      }
    }
  };

  return (
    <div className="app-shell" id="appShell">
      {/* ── Left Sidebar (Topics list) ── */}
      <aside className="topic-panel" aria-label="Notes Topics">
        <div className="topics-top">
          <div className="panel-header" style={{ marginBottom: '24px' }}>
            <div className="panel-header-inner">
              <p className="eyebrow">DSA Prep</p>
              <div className="panel-header-title-row">
                <h1>Notes</h1>
              </div>
            </div>
          </div>

          {/* All Notes virtual button */}
          <button
            type="button"
            className={`all-problems-btn ${activeTopic === 'All Notes' ? 'is-active' : ''}`}
            onClick={() => onSelectTopic('All Notes')}
            style={{ marginBottom: '12px' }}
          >
            <div className="all-problems-btn-content">
              <svg className="all-problems-icon" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></path>
              </svg>
              <span>All Notes</span>
            </div>
            <span className="all-problems-count">{notes.length}</span>
          </button>

          {/* Topics Search */}
          <div className="sidebar-search-container">
            <svg className="sidebar-search-icon" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="8"></circle>
              <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
            </svg>
            <input
              type="search"
              className="sidebar-search-input"
              placeholder="Search topics..."
              value={sidebarSearch}
              onChange={(e) => setSidebarSearch(e.target.value)}
            />
          </div>

          <nav className="topic-list" style={{ marginTop: '4px' }}>
            {filteredTopics.map((topic) => {
              const count = notes.filter((n) => n.topic === topic).length;
              return (
                <button
                  key={topic}
                  type="button"
                  className={`topic-item ${activeTopic === topic ? 'is-active' : ''}`}
                  onClick={() => onSelectTopic(topic)}
                >
                  <span>{topic}</span>
                  <span className="topic-note-badge">{count}</span>
                </button>
              );
            })}
            {filteredTopics.length === 0 && (
              <p className="sidebar-search-empty">Topic not found</p>
            )}
          </nav>
        </div>
      </aside>

      {/* Resize Bar (Static in Notes layout, matches tracker aesthetic) */}
      <div className="panel-resizer" style={{ cursor: 'default' }} />

      {/* ── Right Content Area ── */}
      <main className="problem-panel notes-content-panel">
        {/* Header */}
        <header className="content-header">
          <div>
            <p className="eyebrow">Notes Topic</p>
            <h2 id="selectedTopicTitle">{activeTopic}</h2>
          </div>
          <div className="header-actions">
            {/* Home Back Button */}
            <button
              className="ghost-button home-back-btn"
              type="button"
              onClick={() => onNavigate('welcome')}
              title="Back to Dashboard"
              style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
            >
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
                <polyline points="9 22 9 12 15 12 15 22"></polyline>
              </svg>
              <span>Home</span>
            </button>

            {/* Theme Toggle */}
            <button
              className="theme-toggle-btn"
              type="button"
              aria-label="Toggle theme"
              title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              onClick={onToggleTheme}
            >
              {theme === 'dark' ? (
                <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="theme-icon">
                  <circle cx="12" cy="12" r="5"></circle>
                  <line x1="12" y1="1" x2="12" y2="3"></line>
                  <line x1="12" y1="21" x2="12" y2="23"></line>
                  <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line>
                  <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line>
                  <line x1="1" y1="12" x2="3" y2="12"></line>
                  <line x1="21" y1="12" x2="23" y2="12"></line>
                  <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line>
                  <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>
                </svg>
              ) : (
                <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="theme-icon">
                  <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>
                </svg>
              )}
            </button>

            {/* Add Note Button */}
            <button
              className="primary-button"
              type="button"
              onClick={handleOpenAddModal}
            >
              Add Note
            </button>
          </div>
        </header>

        {/* Notes list with straight railway track layout */}
        {filteredNotes.length === 0 ? (
          <div className="notes-empty-state">
            <svg viewBox="0 0 24 24" width="60" height="60" fill="none" stroke="var(--muted)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
              <polyline points="14 2 14 8 20 8"></polyline>
              <line x1="16" y1="13" x2="8" y2="13"></line>
              <line x1="16" y1="17" x2="8" y2="17"></line>
              <polyline points="10 9 9 9 8 9"></polyline>
            </svg>
            <h3>No Notes Found</h3>
            <p>Get started by adding your first note for {activeTopic === 'All Notes' ? 'any topic' : `"${activeTopic}"`}.</p>
            <button className="primary-button" type="button" onClick={handleOpenAddModal} style={{ marginTop: '16px' }}>
              Create a Note
            </button>
          </div>
        ) : (
          <div className="notes-track-list">
            {filteredNotes.map((note, index) => {
              const isFirst = index === 0;
              const isLast = index === filteredNotes.length - 1;
              const yStart = isFirst ? 50 : 0;
              const yEnd = isLast ? 50 : 100;

              return (
                <div key={note.id} className="note-track-row">
                  {/* Dynamic continuous SVG railway track segment */}
                  <div className="note-track-visual">
                    <svg viewBox="0 0 76 100" preserveAspectRatio="none" className="note-track-svg">
                      {/* Glow blur effect behind rails */}
                      <line x1="34" y1={yStart} x2="34" y2={yEnd} stroke="var(--blue)" strokeWidth="4" opacity="0.08" />
                      <line x1="42" y1={yStart} x2="42" y2={yEnd} stroke="var(--blue)" strokeWidth="4" opacity="0.08" />

                      {/* Double rail lines */}
                      <line x1="34" y1={yStart} x2="34" y2={yEnd} stroke="var(--blue)" strokeWidth="1.5" opacity="0.4" />
                      <line x1="42" y1={yStart} x2="42" y2={yEnd} stroke="var(--blue)" strokeWidth="1.5" opacity="0.4" />

                      {/* Sleepers (repeating ties) */}
                      {!isFirst && <line x1="26" y1="20" x2="50" y2="20" stroke="var(--blue)" strokeWidth="2" opacity="0.15" strokeLinecap="round" />}
                      <line x1="26" y1="50" x2="50" y2="50" stroke="var(--blue)" strokeWidth="2" opacity="0.15" strokeLinecap="round" />
                      {!isLast && <line x1="26" y1="80" x2="50" y2="80" stroke="var(--blue)" strokeWidth="2" opacity="0.15" strokeLinecap="round" />}
                      <line x1="38" y1="50" x2="76" y2="50" stroke="var(--blue)" strokeWidth="1" strokeDasharray="3 2" opacity="0.45" />
                    </svg>

                    {/* Circular numbered node */}
                    <div className="note-track-node-wrapper">
                      <div className="note-track-node">
                        <span className="note-node-number">{index + 1}</span>
                      </div>
                    </div>
                  </div>

                  {/* Note card details */}
                  <div className="note-card-wrapper">
                    <div className="track-note-card">
                      <div className="note-card-header">
                        <div className="note-card-header-left">
                          <span className="note-card-topic-tag">{note.topic}</span>
                          <h4>{note.title}</h4>
                        </div>
                        <button
                          type="button"
                          className="note-delete-btn"
                          title="Delete note"
                          onClick={() => handleDeleteNote(note.id)}
                        >
                          <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                            <polyline points="3 6 5 6 21 6"></polyline>
                            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                          </svg>
                        </button>
                      </div>
                      <p className="note-card-description">{note.description}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* ── Add Note Modal ── */}
      {isModalOpen && (
        <div 
          className="modal-backdrop is-open"
          id="noteModalBackdrop"
          onClick={(e) => {
            if (e.target.id === 'noteModalBackdrop') setIsModalOpen(false);
          }}
        >
          <section className="modal note-modal" role="dialog" aria-modal="true" aria-labelledby="modalTitle">
            <div className="modal-header">
              <h2 id="modalTitle">Add New Note</h2>
              <button 
                className="icon-button subtle" 
                type="button" 
                aria-label="Close" 
                title="Close" 
                onClick={() => setIsModalOpen(false)}
              >
                x
              </button>
            </div>
            <form onSubmit={handleSaveNote} className="problem-form">
              <label>
                Topic
                <select
                  id="note-topic-select"
                  value={noteTopic}
                  onChange={(e) => setNoteTopic(e.target.value)}
                  required
                >
                  {topics.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Title
                <input
                  id="note-title-input"
                  type="text"
                  placeholder="e.g. DFS Tree Traversal Pattern"
                  value={noteTitle}
                  onChange={(e) => setNoteTitle(e.target.value)}
                  maxLength="50"
                  required
                  autoComplete="off"
                />
              </label>

              <label>
                Description
                <textarea
                  id="note-desc-textarea"
                  placeholder="Write your study notes, cheat sheets, or key learnings here..."
                  value={noteDescription}
                  onChange={(e) => setNoteDescription(e.target.value)}
                  rows="5"
                  required
                />
              </label>

              <div className="modal-actions">
                <button
                  type="button"
                  className="ghost-button"
                  onClick={() => setIsModalOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="primary-button">
                  Save Note
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}
