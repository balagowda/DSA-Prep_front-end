import { useState, useMemo } from 'react';
import Icon from '../shared/Icon';
import Donut from '../shared/Donut';
import ThemeToggle from '../shared/ThemeToggle';
import ProfileMenu from '../shared/ProfileMenu';
import SysDTopicModal from './SysDTopicModal';
import { StatusPill, ConfidenceDots } from './StatusControls';
import { TOPIC_STATUSES, TOPIC_STATUS_MAP, topicStats } from '../../utils/sdUtils';
import { getReminderClass, getReminderLabel, getDaysRemaining } from '../../utils/dsaUtils';

const ALL = 'All Concepts';

/** Reminder helpers were written for problems; a mastered concept plays the
 *  same role a solved problem does when deciding if a review is overdue. */
const asReminderSubject = (topic) => ({ ...topic, solved: topic.status === 'mastered' });

export default function SysDTopicsPage({
  topics, categories, selectedCategory, onSelectCategory,
  user, theme, onToggleTheme, onNavigate, onSignOut,
  onSaveTopic, onPatchTopic, onDeleteTopic, showDialog
}) {
  const [sidebarSearch, setSidebarSearch] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [modalTopic, setModalTopic] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const isAll = !selectedCategory || selectedCategory === ALL;
  const activeCategory = isAll ? ALL : selectedCategory;

  const inCategory = useMemo(
    () => (isAll ? topics : topics.filter((topic) => topic.category === selectedCategory)),
    [topics, selectedCategory, isAll]
  );

  const visible = useMemo(() => {
    const query = search.trim().toLowerCase();
    return inCategory.filter((topic) => {
      if (statusFilter !== 'all' && topic.status !== statusFilter) return false;
      if (!query) return true;
      return topic.name.toLowerCase().includes(query)
        || (topic.keyPoints || '').toLowerCase().includes(query);
    });
  }, [inCategory, search, statusFilter]);

  const stats = topicStats(inCategory);
  const overallStats = topicStats(topics);
  const filteredCategories = categories.filter((category) =>
    category.toLowerCase().includes(sidebarSearch.toLowerCase()));

  const openNew = () => { setModalTopic(null); setIsModalOpen(true); };
  const openEdit = (topic) => { setModalTopic(topic); setIsModalOpen(true); };

  const handleSave = async (draft) => {
    await onSaveTopic(modalTopic ? { ...draft, id: modalTopic.id } : draft);
    setIsModalOpen(false);
  };

  const handleDelete = async (topic) => {
    const confirmed = await showDialog({
      title: 'Delete Concept',
      message: `Delete "${topic.name}"? Notes filed under it are kept.`,
      confirmText: 'Delete',
      danger: true,
      tone: 'Delete'
    });
    if (!confirmed) return;
    await onDeleteTopic(topic.id);
    setIsModalOpen(false);
  };

  return (
    <div className="app-shell sd-shell" id="appShell">
      <aside className="topic-panel" aria-label="Concept categories">
        <div className="topics-top">
          <div className="panel-header">
            <div className="panel-header-inner">
              <p className="eyebrow">System Design</p>
              <div className="panel-header-title-row">
                <h1>Concepts</h1>
              </div>
            </div>
          </div>

          <div className="mastery-summary">
            <Donut ratio={overallStats.ratio} accent="var(--blue)" size={96}>
              <span className="donut-value">{Math.round(overallStats.ratio * 100)}%</span>
              <span className="donut-caption">mastered</span>
            </Donut>
            <div className="mastery-legend">
              {TOPIC_STATUSES.map((status) => (
                <div key={status.key} className="mastery-legend-row">
                  <span className={`legend-dot tone-${status.tone}`} />
                  <span className="legend-label">{status.label}</span>
                  <span className="legend-count">{overallStats.counts[status.key]}</span>
                </div>
              ))}
            </div>
          </div>

          <button
            type="button"
            className={`all-problems-btn ${isAll ? 'is-active' : ''}`}
            onClick={() => onSelectCategory(ALL)}
          >
            <div className="all-problems-btn-content">
              <Icon name="grid" size={17} className="all-problems-icon" />
              <span>All Concepts</span>
            </div>
            <span className="all-problems-count">{topics.length}</span>
          </button>

          <div className="sidebar-search-container">
            <Icon name="search" size={14} className="sidebar-search-icon" />
            <input
              type="search"
              className="sidebar-search-input"
              placeholder="Search categories..."
              value={sidebarSearch}
              onChange={(event) => setSidebarSearch(event.target.value)}
            />
          </div>

          <nav className="topic-list">
            {filteredCategories.map((category) => {
              const group = topics.filter((topic) => topic.category === category);
              const mastered = group.filter((topic) => topic.status === 'mastered').length;
              const ratio = group.length ? mastered / group.length : 0;
              return (
                <button
                  key={category}
                  type="button"
                  className={`topic-item category-item ${activeCategory === category ? 'is-active' : ''}`}
                  onClick={() => onSelectCategory(category)}
                >
                  <span className="category-name">{category}</span>
                  <span className="category-meter" aria-hidden="true">
                    <span className="category-meter-fill" style={{ width: `${ratio * 100}%` }} />
                  </span>
                  <span className="topic-note-badge">{mastered}/{group.length}</span>
                </button>
              );
            })}
            {filteredCategories.length === 0 && <p className="sidebar-search-empty">No category found</p>}
          </nav>
        </div>

        <div className="stats-strip">
          <div className="stats-cell">
            <span className="stats-value">{overallStats.started}</span>
            <span className="stats-label">Started</span>
          </div>
          <div className="stats-cell">
            <span className="stats-value">{overallStats.mastered}</span>
            <span className="stats-label">Mastered</span>
          </div>
        </div>
      </aside>

      <div className="panel-resizer" style={{ cursor: 'default' }} />

      <main className="problem-panel">
        <header className="content-header">
          <div>
            <p className="eyebrow">{isAll ? 'Every category' : 'Category'}</p>
            <h2>{activeCategory}</h2>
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
              <span>Add Concept</span>
            </button>
          </div>
        </header>

        <div className="board-toolbar">
          <div className="toolbar-search">
            <Icon name="search" size={15} className="toolbar-search-icon" />
            <input
              type="search"
              placeholder="Search concepts and key points..."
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
              All <span className="filter-count">{inCategory.length}</span>
            </button>
            {TOPIC_STATUSES.map((status) => (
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
            <Icon name="network" size={56} strokeWidth={1.3} />
            <h3>Nothing here yet</h3>
            <p>
              {search || statusFilter !== 'all'
                ? 'No concept matches this filter.'
                : `Add your first concept to ${activeCategory}.`}
            </p>
            <button className="primary-button" type="button" onClick={openNew} style={{ marginTop: 16 }}>
              Add Concept
            </button>
          </div>
        ) : (
          <div className="concept-grid">
            {visible.map((topic) => {
              const subject = asReminderSubject(topic);
              const reminderClass = getReminderClass(subject);
              const hasReminder = reminderClass !== 'none';
              return (
                <article
                  key={topic.id}
                  className="concept-card"
                  role="button"
                  tabIndex={0}
                  onClick={() => openEdit(topic)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter') { event.preventDefault(); openEdit(topic); }
                  }}
                >
                  <div className="concept-card-top">
                    <span className="concept-category">{topic.category}</span>
                    <StatusPill meta={TOPIC_STATUS_MAP[topic.status]} size="sm" />
                  </div>

                  <h3 className="concept-name">{topic.name}</h3>

                  {topic.keyPoints
                    ? <p className="concept-points">{topic.keyPoints}</p>
                    : <p className="concept-points is-empty">No key points written yet.</p>}

                  <div className="concept-card-foot">
                    <ConfidenceDots
                      value={topic.confidence}
                      onChange={(confidence) => onPatchTopic(topic.id, { confidence })}
                    />
                    <div className="concept-foot-right">
                      {topic.resources?.length > 0 && (
                        <span className="concept-chip" title={`${topic.resources.length} saved link(s)`}>
                          <Icon name="folder" size={12} />
                          {topic.resources.length}
                        </span>
                      )}
                      {hasReminder && (
                        <span className={`reminder-chip ${reminderClass}`} title={getReminderLabel(subject)}>
                          <Icon name="bell" size={12} />
                          {getDaysRemaining(subject) <= 0 ? 'Due' : `${getDaysRemaining(subject)}d`}
                        </span>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>

      {isModalOpen && (
        <SysDTopicModal
          key={modalTopic?.id || 'new-concept'}
          topic={modalTopic}
          categories={categories}
          onClose={() => setIsModalOpen(false)}
          onSave={handleSave}
          onDelete={handleDelete}
        />
      )}
    </div>
  );
}
