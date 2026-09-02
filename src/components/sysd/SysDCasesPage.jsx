import { useState, useMemo } from 'react';
import Icon from '../shared/Icon';
import Donut from '../shared/Donut';
import ThemeToggle from '../shared/ThemeToggle';
import ProfileMenu from '../shared/ProfileMenu';
import SysDCaseModal from './SysDCaseModal';
import { StatusPill, ChecklistPips } from './StatusControls';
import {
  CASE_STATUSES, CASE_STATUS_MAP, DIFFICULTIES, DIFFICULTY_MAP,
  caseProgress, caseStats
} from '../../utils/sdUtils';

export default function SysDCasesPage({
  cases, caseSteps, topicNames,
  user, theme, onToggleTheme, onNavigate, onSignOut,
  onSaveCase, onPatchCase, onDeleteCase, showDialog
}) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [difficultyFilter, setDifficultyFilter] = useState('all');
  const [modalCase, setModalCase] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const stats = caseStats(cases, caseSteps);

  const visible = useMemo(() => {
    const query = search.trim().toLowerCase();
    return cases.filter((item) => {
      if (statusFilter !== 'all' && item.status !== statusFilter) return false;
      if (difficultyFilter !== 'all' && item.difficulty !== difficultyFilter) return false;
      if (!query) return true;
      return item.title.toLowerCase().includes(query)
        || (item.prompt || '').toLowerCase().includes(query)
        || (item.tags || []).some((tag) => tag.toLowerCase().includes(query));
    });
  }, [cases, search, statusFilter, difficultyFilter]);

  const openNew = () => { setModalCase(null); setIsModalOpen(true); };
  const openEdit = (item) => { setModalCase(item); setIsModalOpen(true); };

  const handleSave = async (draft) => {
    await onSaveCase(modalCase ? { ...draft, id: modalCase.id } : draft);
    setIsModalOpen(false);
  };

  const handleDelete = async (item) => {
    const confirmed = await showDialog({
      title: 'Delete Case Study',
      message: `Delete "${item.title}" and the design written under it?`,
      confirmText: 'Delete',
      danger: true,
      tone: 'Delete'
    });
    if (!confirmed) return;
    await onDeleteCase(item.id);
    setIsModalOpen(false);
  };

  // Patch from the record's latest value, so ticking several passes quickly
  // does not overwrite the ticks that came just before.
  const togglePip = (id, key, value) => onPatchCase(id, (item) => {
    const checklist = { ...item.checklist, [key]: value };
    const doneCount = caseSteps.filter((step) => checklist[step.key]).length;
    let status = item.status;
    if (doneCount === caseSteps.length) status = 'done';
    else if (doneCount > 0 && item.status === 'not-started') status = 'in-progress';
    else if (doneCount === 0 && item.status === 'done') status = 'in-progress';
    return { ...item, checklist, status };
  });

  const stepRatio = stats.stepsTotal ? stats.stepsDone / stats.stepsTotal : 0;

  return (
    <div className="app-shell sd-shell" id="appShell">
      <aside className="topic-panel" aria-label="Case study filters">
        <div className="topics-top">
          <div className="panel-header">
            <div className="panel-header-inner">
              <p className="eyebrow">System Design</p>
              <div className="panel-header-title-row">
                <h1>Case Studies</h1>
              </div>
            </div>
          </div>

          <div className="mastery-summary">
            <Donut ratio={stepRatio} accent="var(--violet)" size={96}>
              <span className="donut-value">{Math.round(stepRatio * 100)}%</span>
              <span className="donut-caption">passes</span>
            </Donut>
            <div className="mastery-legend">
              {CASE_STATUSES.map((status) => (
                <div key={status.key} className="mastery-legend-row">
                  <span className={`legend-dot tone-${status.tone}`} />
                  <span className="legend-label">{status.label}</span>
                  <span className="legend-count">{stats.counts[status.key]}</span>
                </div>
              ))}
              <div className="mastery-legend-row">
                <span className="legend-dot tone-violet" />
                <span className="legend-label">Passes done</span>
                <span className="legend-count">{stats.stepsDone}/{stats.stepsTotal}</span>
              </div>
            </div>
          </div>

          <button
            type="button"
            className={`all-problems-btn ${difficultyFilter === 'all' ? 'is-active' : ''}`}
            onClick={() => setDifficultyFilter('all')}
          >
            <div className="all-problems-btn-content">
              <Icon name="grid" size={17} className="all-problems-icon" />
              <span>All Difficulties</span>
            </div>
            <span className="all-problems-count">{cases.length}</span>
          </button>

          <nav className="topic-list">
            {DIFFICULTIES.map((level) => {
              const group = cases.filter((item) => item.difficulty === level.key);
              const done = group.filter((item) => item.status === 'done').length;
              return (
                <button
                  key={level.key}
                  type="button"
                  className={`topic-item category-item ${difficultyFilter === level.key ? 'is-active' : ''}`}
                  onClick={() => setDifficultyFilter(level.key)}
                >
                  <span className="category-name">
                    <span className={`legend-dot tone-${level.tone}`} /> {level.label}
                  </span>
                  <span className="topic-note-badge">{done}/{group.length}</span>
                </button>
              );
            })}
          </nav>

          <div className="sidebar-note">
            <Icon name="clipboard" size={15} />
            <p>
              Each case tracks the same seven passes. Tick them off from the card,
              or open a case to write the design out in full.
            </p>
          </div>
        </div>

        <div className="stats-strip">
          <div className="stats-cell">
            <span className="stats-value">{stats.done}</span>
            <span className="stats-label">Completed</span>
          </div>
          <div className="stats-cell">
            <span className="stats-value">{stats.total}</span>
            <span className="stats-label">Total</span>
          </div>
        </div>
      </aside>

      <div className="panel-resizer" style={{ cursor: 'default' }} />

      <main className="problem-panel">
        <header className="content-header">
          <div>
            <p className="eyebrow">Rehearse the whole design</p>
            <h2>{difficultyFilter === 'all' ? 'All Case Studies' : `${DIFFICULTY_MAP[difficultyFilter].label} Cases`}</h2>
          </div>
          <div className="header-actions">
            <button className="ghost-button home-back-btn" type="button" onClick={() => onNavigate('sd-home')}>
              <Icon name="home" size={17} />
              <span>Home</span>
            </button>
            <ThemeToggle theme={theme} onToggleTheme={onToggleTheme} />
            <ProfileMenu user={user} onNavigate={onNavigate} onSignOut={onSignOut} />
            <button className="primary-button" type="button" onClick={openNew}>
              <Icon name="plus" size={16} />
              <span>Add Case</span>
            </button>
          </div>
        </header>

        <div className="board-toolbar">
          <div className="toolbar-search">
            <Icon name="search" size={15} className="toolbar-search-icon" />
            <input
              type="search"
              placeholder="Search cases, prompts and concepts..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>
          <div className="filter-tabs" role="tablist" aria-label="Filter by status">
            <button
              type="button"
              role="tab"
              aria-selected={statusFilter === 'all'}
              className={`filter-tab ${statusFilter === 'all' ? 'is-active' : ''}`}
              onClick={() => setStatusFilter('all')}
            >
              All <span className="filter-count">{cases.length}</span>
            </button>
            {CASE_STATUSES.map((status) => (
              <button
                key={status.key}
                type="button"
                role="tab"
                aria-selected={statusFilter === status.key}
                className={`filter-tab tone-${status.tone} ${statusFilter === status.key ? 'is-active' : ''}`}
                onClick={() => setStatusFilter(status.key)}
              >
                {status.label} <span className="filter-count">{stats.counts[status.key]}</span>
              </button>
            ))}
          </div>
        </div>

        {visible.length === 0 ? (
          <div className="notes-empty-state">
            <Icon name="clipboard" size={56} strokeWidth={1.3} />
            <h3>No case studies here</h3>
            <p>Nothing matches this filter. Try clearing it, or add a new case study.</p>
            <button className="primary-button" type="button" onClick={openNew} style={{ marginTop: 16 }}>
              Add Case Study
            </button>
          </div>
        ) : (
          <div className="case-grid">
            {visible.map((item) => {
              const progress = caseProgress(item, caseSteps);
              return (
                <article
                  key={item.id}
                  className="case-card"
                  role="button"
                  tabIndex={0}
                  onClick={() => openEdit(item)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter') { event.preventDefault(); openEdit(item); }
                  }}
                >
                  <div className="case-card-top">
                    <span className={`difficulty-tag tone-${DIFFICULTY_MAP[item.difficulty]?.tone || 'muted'}`}>
                      {DIFFICULTY_MAP[item.difficulty]?.label || item.difficulty}
                    </span>
                    <StatusPill meta={CASE_STATUS_MAP[item.status]} size="sm" />
                  </div>

                  <h3 className="case-title">{item.title}</h3>
                  {item.prompt && <p className="case-prompt">{item.prompt}</p>}

                  <div className="case-progress">
                    <div className="case-progress-bar">
                      <span className="case-progress-fill" style={{ width: `${progress.ratio * 100}%` }} />
                    </div>
                    <span className="case-progress-text">{progress.done}/{progress.total} passes</span>
                  </div>

                  <ChecklistPips
                    steps={caseSteps}
                    checklist={item.checklist}
                    onToggle={(key, value) => togglePip(item.id, key, value)}
                  />

                  {item.tags?.length > 0 && (
                    <div className="case-tags">
                      {item.tags.map((tag) => (
                        <span key={tag} className="case-tag">{tag}</span>
                      ))}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </main>

      {isModalOpen && (
        <SysDCaseModal
          key={modalCase?.id || 'new-case'}
          caseStudy={modalCase}
          steps={caseSteps}
          topicNames={topicNames}
          onClose={() => setIsModalOpen(false)}
          onSave={handleSave}
          onDelete={handleDelete}
        />
      )}
    </div>
  );
}
