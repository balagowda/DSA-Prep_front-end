import { useState, useEffect, useCallback, useRef } from 'react';
import LandingPage from './components/LandingPage';
import LoginPage from './components/AuthPages';
import DsaHome from './components/DsaHome';
import NotesPage from './components/NotesPage';
import ProfilePage from './components/ProfilePage';
import DialogModal from './components/DialogModal';
import TopicPanel from './components/TopicPanel';
import ProblemPanel from './components/ProblemPanel';
import ProblemModal from './components/ProblemModal';
import SysDHome from './components/sysd/SysDHome';
import SysDTopicsPage from './components/sysd/SysDTopicsPage';
import SysDCasesPage from './components/sysd/SysDCasesPage';
import Icon from './components/shared/Icon';
import * as api from './utils/api';
import { matchRoute, buildPath, slugify, findBySlug, isPublicRoute } from './utils/router';
import { normalizeTopic, getDynamicReminderCategory, naturalSort } from './utils/dsaUtils';

const USER_KEY = 'dsa-prep-user';
const ALL_PROBLEMS = 'All Problems';
const ALL_NOTES = 'All Notes';
const ALL_CONCEPTS = 'All Concepts';

const readStoredUser = () => {
  try {
    const stored = localStorage.getItem(USER_KEY);
    return stored ? JSON.parse(stored) : null;
  } catch {
    return null;
  }
};

const EMPTY_DATA = {
  topics: [], problems: [], notes: [],
  sdTopics: [], sdCases: [], sdNotes: []
};

/**
 * Resolve the route for a cold page load. Landing on a protected URL without a
 * session sends you to sign-in and remembers where you were headed, so you are
 * returned there once you are in.
 */
function resolveInitialRoute() {
  const requested = matchRoute(window.location.pathname);
  if (requested.public || api.getToken()) return { route: requested, pending: null };
  const loginPath = buildPath('login');
  window.history.replaceState(null, '', loginPath);
  return { route: matchRoute(loginPath), pending: requested };
}

export default function App() {
  const [initial] = useState(resolveInitialRoute);
  const [route, setRoute] = useState(initial.route);
  const [user, setUser] = useState(readStoredUser);
  const [data, setData] = useState(EMPTY_DATA);
  // `data` is mirrored into a ref that updates synchronously, so a burst of
  // clicks (ticking several checklist passes in a row) each builds on the
  // previous change instead of on a stale render snapshot.
  const dataRef = useRef(EMPTY_DATA);
  // Writes to the API are chained so they always reach the server in the order
  // they were made, and a later change can never be overtaken by an earlier one.
  const writeChain = useRef(Promise.resolve());
  const [meta, setMeta] = useState({ categories: [], caseSteps: [] });
  const [isLoading, setIsLoading] = useState(false);
  const [toast, setToast] = useState('');
  const [dialog, setDialog] = useState(null);
  const pendingRoute = useRef(initial.pending);
  // Profile is section-neutral, so its back button returns to wherever you were.
  const lastSection = useRef('dsa');

  const commit = useCallback((updater) => {
    const next = typeof updater === 'function' ? updater(dataRef.current) : updater;
    dataRef.current = next;
    setData(next);
    return next;
  }, []);

  const enqueue = useCallback((task) => {
    const next = writeChain.current.then(task, task);
    writeChain.current = next.catch(() => {});
    return next;
  }, []);

  /* ── Theme ── */
  const [theme, setTheme] = useState(() => localStorage.getItem('dsa-prep-theme') || 'dark');
  useEffect(() => {
    localStorage.setItem('dsa-prep-theme', theme);
    document.documentElement.classList.toggle('light-theme', theme === 'light');
  }, [theme]);
  const toggleTheme = () => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));

  /* ── Navigation ── */
  const go = useCallback((name, params = {}, replace = false) => {
    const path = buildPath(name, params);
    if (window.location.pathname !== path) {
      window.history[replace ? 'replaceState' : 'pushState'](null, '', path);
    }
    setRoute(matchRoute(path));
  }, []);

  const navigate = useCallback((name, params = {}) => {
    if (!isPublicRoute(name) && !api.getToken()) {
      pendingRoute.current = { name, params };
      go('login');
      return;
    }
    go(name, params);
  }, [go]);

  useEffect(() => {
    const handlePopState = () => {
      const next = matchRoute(window.location.pathname);
      if (!next.public && !api.getToken()) {
        go('login', {}, true);
        return;
      }
      setRoute(next);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [go]);

  useEffect(() => {
    if (route.section) lastSection.current = route.section;
  }, [route.section]);

  /* ── Error surface ── */
  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(''), 5000);
    return () => clearTimeout(timer);
  }, [toast]);

  const signOut = useCallback(() => {
    api.removeToken();
    localStorage.removeItem(USER_KEY);
    setUser(null);
    commit(EMPTY_DATA);
    go('landing');
  }, [go, commit]);

  /** Runs an API call, surfacing failures instead of swallowing them. */
  const run = useCallback(async (action) => {
    try {
      return await action();
    } catch (error) {
      setToast(error.message || 'Something went wrong.');
      if (error.status === 401) signOut();
      return undefined;
    }
  }, [signOut]);

  /* ── Data loading ── */
  const loadAll = useCallback(async () => {
    setIsLoading(true);
    try {
      const [topics, problems, notes, sdTopics, sdCases, sdNotes, metaResult] = await Promise.all([
        api.getTopics(), api.problems.list(), api.notes.list(),
        api.sdTopics.list(), api.sdCases.list(), api.sdNotes.list(),
        api.getMeta()
      ]);
      commit({
        topics: topics.map((topic) => topic.name),
        problems, notes,
        sdTopics, sdCases, sdNotes
      });
      setMeta(metaResult);
    } catch (error) {
      setToast(error.message || 'Could not load your data.');
      if (error.status === 401) signOut();
    } finally {
      setIsLoading(false);
    }
  }, [signOut, commit]);

  useEffect(() => {
    // Load once on mount for an already-signed-in session; every later mutation
    // patches state in place rather than refetching.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (api.getToken() && user) loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSignedIn = async (signedInUser) => {
    localStorage.setItem(USER_KEY, JSON.stringify(signedInUser));
    setUser(signedInUser);
    await loadAll();
    const target = pendingRoute.current;
    pendingRoute.current = null;
    go(target?.name || 'dsa-home', target?.params || {});
  };

  /* ── Dialog ── */
  const showDialog = (options) => new Promise((resolve) => {
    setDialog({
      ...options,
      resolve: (value) => { setDialog(null); resolve(value); }
    });
  });

  /* ── Derived selections ── */
  const { slug } = route.params;
  const dsaTopic = !slug
    ? ALL_PROBLEMS
    : slug === 'reminders'
      ? 'Reminders'
      : findBySlug(slug, data.topics) ?? ALL_PROBLEMS;
  const dsaNoteTopic = !slug ? ALL_NOTES : findBySlug(slug, data.topics) ?? ALL_NOTES;
  const sdCategory = !slug ? ALL_CONCEPTS : findBySlug(slug, meta.categories) ?? ALL_CONCEPTS;
  const sdNoteTopic = !slug
    ? ALL_NOTES
    : findBySlug(slug, data.sdTopics.map((topic) => topic.name)) ?? ALL_NOTES;

  const selectRouteTopic = (routeName, topic, allLabel) => {
    if (!topic || topic === allLabel) navigate(routeName);
    else navigate(routeName, { slug: slugify(topic) });
  };

  /* ── DSA: topic mutations ── */
  const handleAddTopic = (name) => run(async () => {
    const clean = normalizeTopic(name);
    if (!clean) return;
    await api.createTopic(clean);
    commit((current) => ({ ...current, topics: [...current.topics, clean] }));
    selectRouteTopic('dsa-problems', clean, ALL_PROBLEMS);
  });

  const handleRenameTopic = () => run(async () => {
    const current = dsaTopic;
    const next = normalizeTopic(await showDialog({
      title: 'Rename Topic',
      message: `Update "${current}" everywhere it is used.`,
      confirmText: 'Save',
      inputValue: current,
      tone: 'Edit'
    }));
    if (!next || next === current) return;
    if (data.topics.includes(next) || next.toLowerCase() === ALL_PROBLEMS.toLowerCase()) {
      setToast(`"${next}" is already taken.`);
      return;
    }

    await api.renameTopic(current, next);
    commit((state) => ({
      ...state,
      topics: state.topics.map((topic) => (topic === current ? next : topic)),
      problems: state.problems.map((problem) => {
        if (!(problem.tags || []).includes(current)) return problem;
        const descriptions = { ...(problem.descriptions || {}) };
        if (current in descriptions) {
          descriptions[next] = descriptions[current];
          delete descriptions[current];
        }
        return { ...problem, tags: problem.tags.map((t) => (t === current ? next : t)), descriptions };
      }),
      notes: state.notes.map((note) => (note.topic === current ? { ...note, topic: next } : note))
    }));
    selectRouteTopic('dsa-problems', next, ALL_PROBLEMS);
  });

  const handleDeleteTopic = () => run(async () => {
    const topic = dsaTopic;
    if (data.topics.length <= 1) {
      await showDialog({
        title: 'Topic Required',
        message: 'Keep at least one topic in the tracker.',
        confirmText: 'Got it',
        cancelText: '',
        tone: 'Notice'
      });
      return;
    }
    const confirmed = await showDialog({
      title: 'Delete Topic',
      message: `Delete "${topic}"? Problems tagged only with it stay, but become untagged.`,
      confirmText: 'Delete',
      danger: true,
      tone: 'Delete'
    });
    if (!confirmed) return;

    await api.deleteTopic(topic);
    commit((state) => ({
      ...state,
      topics: state.topics.filter((t) => t !== topic),
      problems: state.problems.map((problem) => ({
        ...problem,
        tags: (problem.tags || []).filter((t) => t !== topic)
      }))
    }));
    navigate('dsa-problems');
  });

  /* ── Generic collection helpers ── */
  const upsert = (key, record) => commit((state) => ({
    ...state,
    [key]: state[key].some((item) => item.id === record.id)
      ? state[key].map((item) => (item.id === record.id ? record : item))
      : [...state[key], record]
  }));

  const removeFrom = (key, id) => commit((state) => ({
    ...state,
    [key]: state[key].filter((item) => item.id !== id)
  }));

  const saveRecord = (resource, key) => (draft) => run(() => enqueue(async () => {
    const saved = draft.id
      ? await resource.update(draft.id, draft)
      : await resource.create(draft);
    upsert(key, saved);
    return saved;
  }));

  const deleteRecord = (resource, key) => (id) => run(() => enqueue(async () => {
    await resource.remove(id);
    removeFrom(key, id);
  }));

  /**
   * Update one record in place, reading its latest value from the ref rather
   * than from a closed-over render value. Applies optimistically so the UI
   * responds immediately, then reconciles with what the server stored.
   */
  const patchRecord = useCallback((resource, key, id, patch) => {
    const current = dataRef.current[key].find((item) => item.id === id);
    if (!current) return undefined;
    const next = typeof patch === 'function' ? patch(current) : { ...current, ...patch };
    const put = (record) => commit((state) => ({
      ...state,
      [key]: state[key].map((item) => (item.id === record.id ? record : item))
    }));
    put(next);
    return run(() => enqueue(async () => {
      const saved = await resource.update(id, next);
      put(saved);
      return saved;
    }));
  }, [commit, enqueue, run]);

  const saveProblem = saveRecord(api.problems, 'problems');
  const deleteProblem = deleteRecord(api.problems, 'problems');
  const saveDsaNote = saveRecord(api.notes, 'notes');
  const deleteDsaNote = deleteRecord(api.notes, 'notes');
  const saveSdTopic = saveRecord(api.sdTopics, 'sdTopics');
  const deleteSdTopic = deleteRecord(api.sdTopics, 'sdTopics');
  const saveSdCase = saveRecord(api.sdCases, 'sdCases');
  const patchSdCase = (id, patch) => patchRecord(api.sdCases, 'sdCases', id, patch);
  const patchSdTopic = (id, patch) => patchRecord(api.sdTopics, 'sdTopics', id, patch);
  const patchProblem = (id, patch) => patchRecord(api.problems, 'problems', id, patch);
  const deleteSdCase = deleteRecord(api.sdCases, 'sdCases');
  const saveSdNote = saveRecord(api.sdNotes, 'sdNotes');
  const deleteSdNote = deleteRecord(api.sdNotes, 'sdNotes');

  const handleUserUpdate = (updated) => {
    localStorage.setItem(USER_KEY, JSON.stringify(updated));
    setUser(updated);
  };

  const shared = {
    user, theme, onToggleTheme: toggleTheme, onNavigate: navigate, onSignOut: signOut
  };

  /* ── Render ── */
  const page = renderPage();

  return (
    <>
      {page}
      {dialog && (
        <DialogModal
          options={dialog}
          onClose={() => dialog.resolve(null)}
          onConfirm={(value) => dialog.resolve(value)}
        />
      )}
      {toast && (
        <div className="app-toast" role="status">
          <Icon name="bell" size={16} />
          <span>{toast}</span>
          <button type="button" className="icon-button subtle" aria-label="Dismiss" onClick={() => setToast('')}>
            <Icon name="close" size={14} />
          </button>
        </div>
      )}
    </>
  );

  function renderPage() {
    if (route.name === 'landing') {
      return <LandingPage theme={theme} onToggleTheme={toggleTheme} onNavigate={navigate} />;
    }
    if (route.name === 'login') {
      return (
        <LoginPage
          theme={theme}
          onToggleTheme={toggleTheme}
          onNavigate={navigate}
          onSignedIn={handleSignedIn}
        />
      );
    }

    if (isLoading) {
      return (
        <div className="boot-screen">
          <span className="spinner large" />
          <p>Loading your workspace…</p>
        </div>
      );
    }

    switch (route.name) {
      case 'dsa-home':
        return <DsaHome {...shared} problems={data.problems} notes={data.notes} />;

      case 'dsa-notes':
        return (
          <NotesPage
            {...shared}
            sectionLabel="DSA Prep"
            homeRoute="dsa-home"
            accent="var(--green)"
            topics={data.topics}
            notes={data.notes}
            selectedTopic={dsaNoteTopic}
            onSelectTopic={(topic) => selectRouteTopic('dsa-notes', topic, ALL_NOTES)}
            onCreateNote={saveDsaNote}
            onUpdateNote={saveDsaNote}
            onDeleteNote={deleteDsaNote}
            showDialog={showDialog}
          />
        );

      case 'dsa-problems':
        return (
          <DsaTracker
            {...shared}
            data={data}
            selectedTopic={dsaTopic}
            onSelectTopic={(topic) => selectRouteTopic('dsa-problems', topic, ALL_PROBLEMS)}
            onAddTopic={handleAddTopic}
            onRenameTopic={handleRenameTopic}
            onDeleteTopic={handleDeleteTopic}
            onSaveProblem={saveProblem}
            onPatchProblem={patchProblem}
            onDeleteProblem={deleteProblem}
            showDialog={showDialog}
          />
        );

      case 'sd-home':
        return (
          <SysDHome
            {...shared}
            topics={data.sdTopics}
            cases={data.sdCases}
            notes={data.sdNotes}
            caseSteps={meta.caseSteps}
          />
        );

      case 'sd-topics':
        return (
          <SysDTopicsPage
            {...shared}
            topics={data.sdTopics}
            categories={meta.categories}
            selectedCategory={sdCategory}
            onSelectCategory={(category) => selectRouteTopic('sd-topics', category, ALL_CONCEPTS)}
            onSaveTopic={saveSdTopic}
            onPatchTopic={patchSdTopic}
            onDeleteTopic={deleteSdTopic}
            showDialog={showDialog}
          />
        );

      case 'sd-cases':
        return (
          <SysDCasesPage
            {...shared}
            cases={data.sdCases}
            caseSteps={meta.caseSteps}
            topicNames={data.sdTopics.map((topic) => topic.name)}
            onSaveCase={saveSdCase}
            onPatchCase={patchSdCase}
            onDeleteCase={deleteSdCase}
            showDialog={showDialog}
          />
        );

      case 'sd-notes':
        return (
          <NotesPage
            {...shared}
            sectionLabel="System Design"
            homeRoute="sd-home"
            accent="var(--blue)"
            topics={data.sdTopics.map((topic) => topic.name)}
            notes={data.sdNotes}
            selectedTopic={sdNoteTopic}
            onSelectTopic={(topic) => selectRouteTopic('sd-notes', topic, ALL_NOTES)}
            onCreateNote={saveSdNote}
            onUpdateNote={saveSdNote}
            onDeleteNote={deleteSdNote}
            showDialog={showDialog}
          />
        );

      case 'profile':
        return (
          <ProfilePage
            {...shared}
            onUserUpdate={handleUserUpdate}
            backRoute={lastSection.current === 'sd' ? 'sd-home' : 'dsa-home'}
          />
        );

      default:
        return <LandingPage theme={theme} onToggleTheme={toggleTheme} onNavigate={navigate} />;
    }
  }
}

/* ── DSA tracker workspace ─────────────────────────────────── */

function DsaTracker({
  data, selectedTopic, onSelectTopic, onAddTopic, onRenameTopic, onDeleteTopic,
  onSaveProblem, onPatchProblem, onDeleteProblem, showDialog,
  user, theme, onToggleTheme, onNavigate, onSignOut
}) {
  const [activeReminderFilter, setActiveReminderFilter] = useState('3');
  const [searchMode, setSearchMode] = useState('name');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortColumn, setSortColumn] = useState('number');
  const [sortDirection, setSortDirection] = useState('asc');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProblem, setEditingProblem] = useState(null);

  const shellRef = useRef(null);
  const [sidebarWidth, setSidebarWidth] = useState(() => {
    const stored = Number.parseInt(localStorage.getItem('dsa-prep-sidebar-width'), 10);
    return Number.isFinite(stored) ? stored : 300;
  });

  useEffect(() => {
    shellRef.current?.style.setProperty('--sidebar-width', `${sidebarWidth}px`);
  }, [sidebarWidth]);

  const handleResizerPointerDown = (event) => {
    if (window.matchMedia('(max-width: 880px)').matches) return;
    event.preventDefault();
    document.body.classList.add('is-resizing');
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const handleResizerPointerMove = (event) => {
    if (!document.body.classList.contains('is-resizing')) return;
    setSidebarWidth(Math.min(Math.max(event.clientX, 300), 560));
  };
  const handleResizerPointerUp = (event) => {
    if (!document.body.classList.contains('is-resizing')) return;
    document.body.classList.remove('is-resizing');
    event.currentTarget.releasePointerCapture(event.pointerId);
    localStorage.setItem('dsa-prep-sidebar-width', sidebarWidth);
  };

  const handleSort = (column) => {
    if (sortColumn === column) setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    else { setSortColumn(column); setSortDirection('asc'); }
  };

  const baseProblems = selectedTopic === ALL_PROBLEMS
    ? data.problems
    : selectedTopic === 'Reminders'
      ? data.problems.filter((problem) => getDynamicReminderCategory(problem) === activeReminderFilter)
      : data.problems.filter((problem) => (problem.tags || []).includes(selectedTopic));

  let visibleProblems = baseProblems;
  if (selectedTopic !== 'Reminders') {
    const query = searchQuery.toLowerCase();
    const filtered = query
      ? baseProblems.filter((problem) => {
        const value = searchMode === 'number' ? problem.number : problem.name;
        return String(value).toLowerCase().includes(query);
      })
      : baseProblems;

    visibleProblems = [...filtered].sort((a, b) => {
      const comparison = sortColumn === 'number'
        ? naturalSort(a.number, b.number)
        : String(a.name).localeCompare(String(b.name), undefined, { sensitivity: 'base' });
      return sortDirection === 'asc' ? comparison : -comparison;
    });
  }

  const handleToggleSolved = (id, isSolved) => onPatchProblem(id, { solved: isSolved });

  return (
    <div className="app-shell" id="appShell" ref={shellRef}>
      <TopicPanel
        topics={data.topics}
        selectedTopic={selectedTopic}
        onSelectTopic={onSelectTopic}
        problems={data.problems}
        onAddTopic={onAddTopic}
        theme={theme}
      />

      <div
        className="panel-resizer"
        role="separator"
        aria-label="Resize topics panel"
        aria-orientation="vertical"
        onPointerDown={handleResizerPointerDown}
        onPointerMove={handleResizerPointerMove}
        onPointerUp={handleResizerPointerUp}
      />

      <ProblemPanel
        selectedTopic={selectedTopic}
        topics={data.topics}
        visibleProblems={visibleProblems}
        onRenameTopic={onRenameTopic}
        onDeleteTopic={onDeleteTopic}
        onAddProblem={() => { setEditingProblem(null); setIsModalOpen(true); }}
        onToggleSolved={handleToggleSolved}
        onEdit={(problem) => { setEditingProblem(problem); setIsModalOpen(true); }}
        activeReminderFilter={activeReminderFilter}
        onSelectReminderFilter={setActiveReminderFilter}
        searchMode={searchMode}
        onSearchModeChange={setSearchMode}
        searchQuery={searchQuery}
        onSearchQueryChange={setSearchQuery}
        sortColumn={sortColumn}
        sortDirection={sortDirection}
        onSort={handleSort}
        multiTopicCount={data.problems.filter((problem) => (problem.tags || []).length > 1).length}
        theme={theme}
        onToggleTheme={onToggleTheme}
        onGoHome={() => onNavigate('dsa-home')}
        user={user}
        onSignOut={onSignOut}
        onNavigate={onNavigate}
      />

      {isModalOpen && (
        <ProblemModal
          key={editingProblem?.id || 'new-problem'}
          onClose={() => setIsModalOpen(false)}
          problem={editingProblem}
          topics={data.topics}
          onSave={async (problem) => { await onSaveProblem(problem); setIsModalOpen(false); }}
          onDelete={onDeleteProblem}
          onAddTopic={onAddTopic}
          showDialog={showDialog}
        />
      )}
    </div>
  );
}
