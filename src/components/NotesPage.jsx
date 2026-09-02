import { useState, useMemo } from 'react';
import Icon from './shared/Icon';
import ThemeToggle from './shared/ThemeToggle';
import ProfileMenu from './shared/ProfileMenu';

const ALL = 'All Notes';

/**
 * The notes workspace, shared by both sections. It is told which topic list to
 * file notes under and where "Home" goes, so DSA and System Design get the same
 * behaviour without a second copy of this screen.
 */
export default function NotesPage({
  sectionLabel, homeRoute, accent = 'var(--green)',
  topics, notes, selectedTopic, onSelectTopic,
  onCreateNote, onUpdateNote, onDeleteNote,
  user, theme, onToggleTheme, onNavigate, onSignOut, showDialog
}) {
  const [sidebarSearch, setSidebarSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingNote, setEditingNote] = useState(null);
  const [draft, setDraft] = useState({ topic: '', title: '', description: '' });
  const [error, setError] = useState('');

  const isAll = !selectedTopic || selectedTopic === ALL;
  const activeTopic = isAll ? ALL : selectedTopic;

  const filteredTopics = topics.filter((topic) =>
    topic.toLowerCase().includes(sidebarSearch.toLowerCase()));

  const visibleNotes = useMemo(
    () => (isAll ? notes : notes.filter((note) => note.topic === selectedTopic)),
    [notes, selectedTopic, isAll]
  );

  const openAdd = () => {
    setEditingNote(null);
    setDraft({ topic: isAll ? (topics[0] || '') : selectedTopic, title: '', description: '' });
    setError('');
    setIsModalOpen(true);
  };

  const openEdit = (note) => {
    setEditingNote(note);
    setDraft({ topic: note.topic, title: note.title, description: note.description });
    setError('');
    setIsModalOpen(true);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const title = draft.title.trim();
    const description = draft.description.trim();
    if (!title || !description) {
      setError('A note needs both a title and a description.');
      return;
    }
    const payload = { topic: draft.topic, title, description };
    if (editingNote) {
      await onUpdateNote({ ...editingNote, ...payload });
    } else {
      await onCreateNote(payload);
    }
    setIsModalOpen(false);
  };

  const handleDelete = async (note) => {
    const confirmed = await showDialog({
      title: 'Delete Note',
      message: `Delete "${note.title}"? This cannot be undone.`,
      confirmText: 'Delete',
      danger: true,
      tone: 'Delete'
    });
    if (confirmed) await onDeleteNote(note.id);
  };

  return (
    <div className="app-shell" id="appShell">
      <aside className="topic-panel" aria-label="Note topics">
        <div className="topics-top">
          <div className="panel-header">
            <div className="panel-header-inner">
              <p className="eyebrow">{sectionLabel}</p>
              <div className="panel-header-title-row">
                <h1>Notes</h1>
              </div>
            </div>
          </div>

          <button
            type="button"
            className={`all-problems-btn ${isAll ? 'is-active' : ''}`}
            onClick={() => onSelectTopic(ALL)}
          >
            <div className="all-problems-btn-content">
              <Icon name="folder" size={17} className="all-problems-icon" />
              <span>All Notes</span>
            </div>
            <span className="all-problems-count">{notes.length}</span>
          </button>

          <div className="sidebar-search-container">
            <Icon name="search" size={14} className="sidebar-search-icon" />
            <input
              type="search"
              className="sidebar-search-input"
              placeholder="Search topics..."
              value={sidebarSearch}
              onChange={(event) => setSidebarSearch(event.target.value)}
            />
          </div>

          <nav className="topic-list">
            {filteredTopics.map((topic) => {
              const count = notes.filter((note) => note.topic === topic).length;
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
            {filteredTopics.length === 0 && <p className="sidebar-search-empty">Topic not found</p>}
          </nav>
        </div>
      </aside>

      <div className="panel-resizer" style={{ cursor: 'default' }} />

      <main className="problem-panel notes-content-panel">
        <header className="content-header">
          <div>
            <p className="eyebrow">Notes topic</p>
            <h2>{activeTopic}</h2>
          </div>
          <div className="header-actions">
            <button className="ghost-button home-back-btn" type="button" onClick={() => onNavigate(homeRoute)}>
              <Icon name="home" size={17} />
              <span>Home</span>
            </button>
            <ThemeToggle theme={theme} onToggleTheme={onToggleTheme} />
            <ProfileMenu user={user} onNavigate={onNavigate} onSignOut={onSignOut} />
            <button className="primary-button" type="button" onClick={openAdd}>
              <Icon name="plus" size={16} />
              <span>Add Note</span>
            </button>
          </div>
        </header>

        {visibleNotes.length === 0 ? (
          <div className="notes-empty-state">
            <Icon name="notes" size={56} strokeWidth={1.3} />
            <h3>No notes yet</h3>
            <p>
              Start one for {isAll ? 'any topic' : `"${activeTopic}"`} — the reasoning fades
              faster than the conclusion.
            </p>
            <button className="primary-button" type="button" onClick={openAdd} style={{ marginTop: 16 }}>
              Create a Note
            </button>
          </div>
        ) : (
          <div className="notes-track-list">
            {visibleNotes.map((note, index) => {
              const isFirst = index === 0;
              const isLast = index === visibleNotes.length - 1;
              return (
                <div key={note.id} className="note-track-row">
                  <div className="note-track-visual">
                    <svg viewBox="0 0 76 100" preserveAspectRatio="none" className="note-track-svg">
                      <line x1="34" y1={isFirst ? 50 : 0} x2="34" y2={isLast ? 50 : 100} stroke={accent} strokeWidth="4" opacity="0.08" />
                      <line x1="42" y1={isFirst ? 50 : 0} x2="42" y2={isLast ? 50 : 100} stroke={accent} strokeWidth="4" opacity="0.08" />
                      <line x1="34" y1={isFirst ? 50 : 0} x2="34" y2={isLast ? 50 : 100} stroke={accent} strokeWidth="1.5" opacity="0.4" />
                      <line x1="42" y1={isFirst ? 50 : 0} x2="42" y2={isLast ? 50 : 100} stroke={accent} strokeWidth="1.5" opacity="0.4" />
                      {!isFirst && <line x1="26" y1="20" x2="50" y2="20" stroke={accent} strokeWidth="2" opacity="0.15" strokeLinecap="round" />}
                      <line x1="26" y1="50" x2="50" y2="50" stroke={accent} strokeWidth="2" opacity="0.15" strokeLinecap="round" />
                      {!isLast && <line x1="26" y1="80" x2="50" y2="80" stroke={accent} strokeWidth="2" opacity="0.15" strokeLinecap="round" />}
                      <line x1="38" y1="50" x2="76" y2="50" stroke={accent} strokeWidth="1" strokeDasharray="3 2" opacity="0.45" />
                    </svg>
                    <div className="note-track-node-wrapper">
                      <div className="note-track-node" style={{ '--node-accent': accent }}>
                        <span className="note-node-number">{index + 1}</span>
                      </div>
                    </div>
                  </div>

                  <div className="note-card-wrapper">
                    <div className="track-note-card">
                      <div className="note-card-header">
                        <div className="note-card-header-left">
                          <span className="note-card-topic-tag">{note.topic}</span>
                          <h4>{note.title}</h4>
                        </div>
                        <div className="note-card-tools">
                          <button
                            type="button"
                            className="note-tool-btn"
                            title="Edit note"
                            aria-label={`Edit ${note.title}`}
                            onClick={() => openEdit(note)}
                          >
                            <Icon name="edit" size={14} />
                          </button>
                          <button
                            type="button"
                            className="note-tool-btn danger"
                            title="Delete note"
                            aria-label={`Delete ${note.title}`}
                            onClick={() => handleDelete(note)}
                          >
                            <Icon name="trash" size={14} />
                          </button>
                        </div>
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

      {isModalOpen && (
        <div
          className="modal-backdrop is-open"
          id="noteModalBackdrop"
          onClick={(event) => { if (event.target.id === 'noteModalBackdrop') setIsModalOpen(false); }}
        >
          <section className="modal note-modal" role="dialog" aria-modal="true" aria-labelledby="noteModalTitle">
            <div className="modal-header">
              <h2 id="noteModalTitle">{editingNote ? 'Edit Note' : 'Add Note'}</h2>
              <button className="icon-button subtle" type="button" aria-label="Close" onClick={() => setIsModalOpen(false)}>
                <Icon name="close" size={16} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="problem-form">
              <label>
                Topic
                <select
                  value={draft.topic}
                  onChange={(event) => setDraft({ ...draft, topic: event.target.value })}
                  required
                >
                  {topics.map((topic) => <option key={topic} value={topic}>{topic}</option>)}
                </select>
              </label>

              <label>
                Title
                <input
                  type="text"
                  placeholder="e.g. Why write-back beats write-through here"
                  value={draft.title}
                  onChange={(event) => setDraft({ ...draft, title: event.target.value })}
                  maxLength="80"
                  autoComplete="off"
                />
              </label>

              <label>
                Description
                <textarea
                  rows="7"
                  placeholder="The detail you would otherwise have to re-derive."
                  value={draft.description}
                  onChange={(event) => setDraft({ ...draft, description: event.target.value })}
                />
              </label>

              {error && <p className="auth-error" role="alert"><span>{error}</span></p>}

              <div className="modal-actions">
                <div className="modal-actions-right">
                  <button type="button" className="ghost-button" onClick={() => setIsModalOpen(false)}>Cancel</button>
                  <button type="submit" className="primary-button">{editingNote ? 'Save Changes' : 'Save Note'}</button>
                </div>
              </div>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}
