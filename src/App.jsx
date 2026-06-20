import React, { useState, useEffect, useRef } from 'react';
import TopicPanel from './components/TopicPanel';
import ProblemPanel from './components/ProblemPanel';
import ProblemModal from './components/ProblemModal';
import DialogModal from './components/DialogModal';
import LandingPage from './components/LandingPage';
import AuthPages from './components/AuthPages';
import WelcomePage from './components/WelcomePage';
import NotesPage from './components/NotesPage';
import ProfilePage from './components/ProfilePage';
import AppFooter from './components/AppFooter';
import { 
  normalizeTopic, 
  todayString, 
  getDynamicReminderCategory,
  naturalSort,
  getDateAfterDays
} from './utils/dsaUtils';
import * as api from './utils/api';

const findTopicFromSlug = (slug, topicsList) => {
  if (!slug) return "All Problems";
  const cleanSlug = slug.toLowerCase().trim();
  if (cleanSlug === "all-problems" || cleanSlug === "problems") return "All Problems";
  if (cleanSlug === "reminders") return "Reminders";
  
  const match = topicsList.find(t => t.toLowerCase().replace(/\s+/g, '-') === cleanSlug);
  if (match) return match;
  
  if (cleanSlug === "backtrack") {
    const bt = topicsList.find(t => t.toLowerCase().includes("backtrack"));
    if (bt) return bt;
  }
  
  const partialMatch = topicsList.find(t => t.toLowerCase().replace(/\s+/g, '').includes(cleanSlug.replace(/-/g, '')));
  if (partialMatch) return partialMatch;
  
  return null;
};

const parseUrlPath = (pathname, topicsList, hasUser) => {
  const path = pathname.replace(/^\/+/g, '').replace(/\/+$/g, '');
  
  if (!hasUser) {
    if (path === 'signin') return { page: 'login', topic: 'All Problems' };
    if (path === 'signup') return { page: 'signup', topic: 'All Problems' };
    return { page: 'landing', topic: 'All Problems' };
  }
  
  if (path === 'signin' || path === 'signup' || !path || path === 'home') {
    return { page: 'welcome', topic: 'All Problems' };
  }
  if (path === 'profile') {
    return { page: 'profile', topic: 'All Problems' };
  }
  if (path === 'problems') {
    return { page: 'tracker', topic: 'All Problems' };
  }
  if (path === 'notes') {
    return { page: 'notes', topic: 'All Notes' };
  }
  if (path.startsWith('problem/')) {
    const slug = path.substring('problem/'.length);
    const topic = findTopicFromSlug(slug, topicsList);
    if (topic) {
      return { page: 'tracker', topic };
    }
    return { page: 'tracker', topic: 'All Problems' };
  }
  if (path.startsWith('notes/')) {
    const slug = path.substring('notes/'.length);
    const topic = findTopicFromSlug(slug, topicsList);
    if (topic) {
      return { page: 'notes', topic };
    }
    return { page: 'notes', topic: 'All Notes' };
  }
  
  return { page: 'welcome', topic: 'All Problems' };
};

export default function App() {
  const [topics, setTopics] = useState([]);
  const [problems, setProblems] = useState([]);
  const [notes, setNotes] = useState([]);
  const [isDataLoaded, setIsDataLoaded] = useState(false);

  const [user, setUser] = useState(() => {
    try {
      const stored = localStorage.getItem('dsa-prep-user');
      return stored ? JSON.parse(stored) : null;
    } catch (e) {
      return null;
    }
  });

  const loadUserData = async () => {
    try {
      const [topicsRes, problemsRes, notesRes] = await Promise.all([
        api.getTopics(),
        api.getProblems(),
        api.getNotes()
      ]);
      const fetchedTopics = (topicsRes || []).map(t => t.name);
      setTopics(fetchedTopics);
      setProblems(problemsRes || []);
      setNotes(notesRes || []);
      setIsDataLoaded(true);

      const storedUser = localStorage.getItem('dsa-prep-user');
      const route = parseUrlPath(window.location.pathname, fetchedTopics, !!storedUser);
      if (route.topic) {
        setSelectedTopic(route.topic);
      }
    } catch (error) {
      console.error("Failed to load user data", error);
    }
  };

  useEffect(() => {
    if (api.getToken() && user) {
      loadUserData();
    }
  }, [user]);

  const handleNavigate = (page) => {
    if (page === 'landing' || page === 'login' || page === 'signup') {
      setUser(null);
      api.removeToken();
      setTopics([]);
      setProblems([]);
      setNotes([]);
      setIsDataLoaded(false);
    } else {
      try {
        const stored = localStorage.getItem('dsa-prep-user');
        if (stored) setUser(JSON.parse(stored));
      } catch (e) {}
    }
    setCurrentPage(page);
  };

  const [currentPage, setCurrentPage] = useState(() => {
    const storedUser = localStorage.getItem('dsa-prep-user');
    const initialRoute = parseUrlPath(window.location.pathname, [], !!storedUser);
    return initialRoute.page;
  });

  const [selectedTopic, setSelectedTopic] = useState(() => {
    const storedUser = localStorage.getItem('dsa-prep-user');
    const initialRoute = parseUrlPath(window.location.pathname, [], !!storedUser);
    return initialRoute.topic;
  });

  const [activeReminderFilter, setActiveReminderFilter] = useState("3");

  const [searchMode, setSearchMode] = useState("name");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortColumn, setSortColumn] = useState("number");
  const [sortDirection, setSortDirection] = useState("asc");

  // Modal states
  const [isProblemModalOpen, setIsProblemModalOpen] = useState(false);
  const [editingProblem, setEditingProblem] = useState(null);
  const [dialog, setDialog] = useState(null); // Custom promise-based dialog state

  // Theme state
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem("dsa-prep-theme") || "dark";
  });

  // Handle theme changes
  useEffect(() => {
    localStorage.setItem("dsa-prep-theme", theme);
    if (theme === "light") {
      document.documentElement.classList.add("light-theme");
    } else {
      document.documentElement.classList.remove("light-theme");
    }
  }, [theme]);

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  };

  // Sidebar width resizer state
  const appShellRef = useRef(null);
  const [sidebarWidth, setSidebarWidth] = useState(() => {
    const stored = parseInt(localStorage.getItem('dsa-prep-sidebar-width'), 10);
    return isFinite(stored) ? stored : 300;
  });

  const isFirstRender = useRef(true);

  // Synchronize URL path with React state
  useEffect(() => {
    let targetPath = '/';
    if (currentPage === 'login') {
      targetPath = '/signin';
    } else if (currentPage === 'signup') {
      targetPath = '/signup';
    } else if (currentPage === 'welcome') {
      targetPath = '/home';
    } else if (currentPage === 'profile') {
      targetPath = '/profile';
    } else if (currentPage === 'tracker') {
      if (selectedTopic === 'All Problems' || selectedTopic === 'All Notes') {
        targetPath = '/problems';
      } else if (selectedTopic === 'Reminders') {
        targetPath = '/problem/reminders';
      } else {
        const slug = selectedTopic.toLowerCase().replace(/\s+/g, '-');
        targetPath = `/problem/${slug}`;
      }
    } else if (currentPage === 'notes') {
      if (selectedTopic === 'All Notes' || selectedTopic === 'All Problems') {
        targetPath = '/notes';
      } else {
        const slug = selectedTopic.toLowerCase().replace(/\s+/g, '-');
        targetPath = `/notes/${slug}`;
      }
    }

    if (window.location.pathname !== targetPath) {
      if (isFirstRender.current) {
        window.history.replaceState(null, '', targetPath);
      } else {
        window.history.pushState(null, '', targetPath);
      }
    }
    isFirstRender.current = false;
  }, [currentPage, selectedTopic]);

  // Handle browser back/forward buttons (popstate)
  useEffect(() => {
    const handlePopState = () => {
      const storedUser = localStorage.getItem('dsa-prep-user');
      const { page, topic } = parseUrlPath(window.location.pathname, topics, !!storedUser);
      
      // Enforce auth check during popstate
      if (!storedUser) {
        if (page === 'login' || page === 'signup') {
          setCurrentPage(page);
        } else {
          setCurrentPage('landing');
          if (window.location.pathname !== '/') {
            window.history.replaceState(null, '', '/');
          }
        }
      } else {
        if (page === 'landing' || page === 'login' || page === 'signup') {
          setCurrentPage('welcome');
          if (window.location.pathname !== '/home') {
            window.history.replaceState(null, '', '/home');
          }
        } else {
          setCurrentPage(page);
          let cleanedTopic = topic;
          if (page === 'notes' && topic === 'All Problems') {
            cleanedTopic = 'All Notes';
          } else if (page === 'tracker' && topic === 'All Notes') {
            cleanedTopic = 'All Problems';
          }
          setSelectedTopic(cleanedTopic);
        }
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [topics]);

  // Removed LocalStorage persistence for topics/problems

  // Adjust sidebar width property on shell element
  useEffect(() => {
    const shell = appShellRef.current;
    if (shell) {
      shell.style.setProperty('--sidebar-width', `${sidebarWidth}px`);
    }
  }, [sidebarWidth]);

  // Resizer Pointer Events
  const handleResizerPointerDown = (e) => {
    if (window.matchMedia("(max-width: 880px)").matches) return;
    e.preventDefault();
    document.body.classList.add("is-resizing");
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handleResizerPointerMove = (e) => {
    if (!document.body.classList.contains("is-resizing")) return;
    const width = Math.min(Math.max(e.clientX, 300), 560);
    setSidebarWidth(width);
  };

  const handleResizerPointerUp = (e) => {
    if (!document.body.classList.contains("is-resizing")) return;
    document.body.classList.remove("is-resizing");
    e.currentTarget.releasePointerCapture(e.pointerId);
    localStorage.setItem('dsa-prep-sidebar-width', sidebarWidth);
  };

  // Promise-based Dialog Trigger
  const showDialog = (options) => {
    return new Promise((resolve) => {
      setDialog({
        ...options,
        resolve: (value) => {
          setDialog(null);
          resolve(value);
        }
      });
    });
  };

  // Topic Handlers
  const handleAddTopic = async (newTopic) => {
    try {
      await api.createTopic({ name: newTopic });
      setTopics([...topics, newTopic]);
      setSelectedTopic(newTopic);
    } catch (error) {
      console.error("Failed to add topic", error);
    }
  };

  const handleRenameTopic = async () => {
    const current = selectedTopic;
    const next = normalizeTopic(
      await showDialog({
        title: "Rename Topic",
        message: `Update "${current}" everywhere it is used.`,
        confirmText: "Save",
        inputValue: current,
        tone: "Edit"
      })
    );
    if (!next || next === current || topics.includes(next) || next.toLowerCase() === "all problems") return;

    try {
      await api.renameTopic(current, next);
      setTopics(topics.map((t) => (t === current ? next : t)));
      setProblems(problems.map((problem) => {
        if (!problem.tags.includes(current)) return problem;
        const descriptionsCopy = { ...problem.descriptions };
        descriptionsCopy[next] = descriptionsCopy[current] || "";
        delete descriptionsCopy[current];
        return {
          ...problem,
          tags: problem.tags.map((tag) => (tag === current ? next : tag)),
          descriptions: descriptionsCopy
        };
      }));
      setSelectedTopic(next);
    } catch (error) {
      console.error("Failed to rename topic", error);
    }
  };

  const handleDeleteTopic = async () => {
    const topic = selectedTopic;
    if (topics.length <= 1) {
      await showDialog({
        title: "Topic Required",
        message: "Keep at least one topic in the tracker.",
        confirmText: "Got it",
        cancelText: "",
        tone: "Notice"
      });
      return;
    }
    const confirmed = await showDialog({
      title: "Delete Topic",
      message: `Delete "${topic}"? Problems tagged only with this topic will be kept but hidden until retagged.`,
      confirmText: "Delete",
      danger: true,
      tone: "Delete"
    });
    if (!confirmed) return;

    try {
      await api.deleteTopic(topic);
      const nextTopics = topics.filter((t) => t !== topic);
      setTopics(nextTopics);
      setProblems(problems.map((problem) => ({
        ...problem,
        tags: problem.tags.filter((tag) => tag !== topic)
      })));
      setSelectedTopic(nextTopics[0]);
    } catch (error) {
      console.error("Failed to delete topic", error);
    }
  };

  // Problem Handlers
  const handleToggleSolved = async (id, isSolved) => {
    try {
      const problem = problems.find(p => p.id === id);
      if (problem) {
        await api.updateProblem(id, { ...problem, solved: isSolved });
        setProblems(problems.map((p) => {
          if (p.id !== id) return p;
          return {
            ...p,
            solved: isSolved
          };
        }));
      }
    } catch (error) {
      console.error("Failed to toggle solved status", error);
    }
  };

  const handleEditProblem = (problem) => {
    setEditingProblem(problem);
    setIsProblemModalOpen(true);
  };

  const handleAddProblemClick = () => {
    setEditingProblem(null);
    setIsProblemModalOpen(true);
  };

  const handleSaveProblem = async (savedProblem) => {
    try {
      if (savedProblem.id) {
        // Edit
        const updated = await api.updateProblem(savedProblem.id, savedProblem);
        setProblems(problems.map((p) => p.id === updated.id ? updated : p));
      } else {
        // Create
        const created = await api.createProblem(savedProblem);
        setProblems([...problems, created]);
      }
    } catch (error) {
      console.error("Failed to save problem", error);
    }
  };

  // Sorting Handler
  const handleSort = (column) => {
    if (sortColumn === column) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortColumn(column);
      setSortDirection('asc');
    }
  };

  const handleDeleteProblem = async (id) => {
    try {
      await api.deleteProblem(id);
      setProblems(problems.filter((p) => p.id !== id));
    } catch (error) {
      console.error("Failed to delete problem", error);
    }
  };

  // Compute base visible problems list
  const getBaseVisibleProblems = () => {
    if (selectedTopic === "All Problems") {
      return problems;
    }
    if (selectedTopic === "Reminders") {
      return problems.filter((problem) => {
        return getDynamicReminderCategory(problem) === activeReminderFilter;
      });
    }
    return problems.filter((problem) => problem.tags.includes(selectedTopic));
  };

  // Filter and sort visible problems list
  const getVisibleProblems = () => {
    const base = getBaseVisibleProblems();
    if (selectedTopic === "Reminders") return base; // Reminders handles grouping and sorting internally
    
    let filtered = base;
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = base.filter((problem) => {
        const value = searchMode === "number" ? problem.number : problem.name;
        return String(value).toLowerCase().includes(query);
      });
    }

    return [...filtered].sort((a, b) => {
      let comp = 0;
      if (sortColumn === "number") {
        comp = naturalSort(a.number, b.number);
      } else {
        comp = String(a.name).localeCompare(String(b.name), undefined, { sensitivity: "base" });
      }
      return sortDirection === "asc" ? comp : -comp;
    });
  };

  const visibleProblems = getVisibleProblems();
  const multiTopicCount = problems.filter((problem) => (problem.tags || []).length > 1).length;

  // ──────────────────────────────────────────────────────────
  // Non-tracker pages (Landing, Auth, Welcome)
  // ──────────────────────────────────────────────────────────
  if (currentPage === 'landing') {
    return (
      <>
        <LandingPage
          theme={theme}
          onToggleTheme={handleToggleTheme}
          onNavigate={handleNavigate}
        />
        <AppFooter />
      </>
    );
  }

  if (currentPage === 'login') {
    return (
      <AuthPages
        initialMode="login"
        theme={theme}
        onToggleTheme={handleToggleTheme}
        onNavigate={handleNavigate}
      />
    );
  }

  if (currentPage === 'signup') {
    return (
      <AuthPages
        initialMode="signup"
        theme={theme}
        onToggleTheme={handleToggleTheme}
        onNavigate={handleNavigate}
      />
    );
  }

  if (currentPage === 'welcome') {
    return (
      <WelcomePage
        user={user}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        onNavigate={handleNavigate}
      />
    );
  }

  if (currentPage === 'profile') {
    return (
      <ProfilePage
        user={user}
        onUserUpdate={setUser}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        onNavigate={handleNavigate}
      />
    );
  }

  if (currentPage === 'notes') {
    return (
      <NotesPage
        topics={topics}
        selectedTopic={selectedTopic}
        onSelectTopic={setSelectedTopic}
        notes={notes}
        setNotes={setNotes}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        onNavigate={handleNavigate}
        showDialog={showDialog}
      />
    );
  }

  // ──────────────────────────────────────────────────────────
  // Main DSA Tracker Workspace (currentPage === 'tracker')
  // ──────────────────────────────────────────────────────────
  return (
    <div className="app-shell" id="appShell" ref={appShellRef}>
      <TopicPanel 
        topics={topics}
        selectedTopic={selectedTopic}
        onSelectTopic={setSelectedTopic}
        problems={problems}
        onAddTopic={handleAddTopic}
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
        topics={topics}
        problems={problems}
        visibleProblems={visibleProblems}
        onRenameTopic={handleRenameTopic}
        onDeleteTopic={handleDeleteTopic}
        onAddProblem={handleAddProblemClick}
        onToggleSolved={handleToggleSolved}
        onEdit={handleEditProblem}
        activeReminderFilter={activeReminderFilter}
        onSelectReminderFilter={setActiveReminderFilter}
        searchMode={searchMode}
        onSearchModeChange={setSearchMode}
        searchQuery={searchQuery}
        onSearchQueryChange={setSearchQuery}
        sortColumn={sortColumn}
        sortDirection={sortDirection}
        onSort={handleSort}
        multiTopicCount={multiTopicCount}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        onGoHome={() => handleNavigate('welcome')}
      />

      {/* Modal Dialog */}
      <ProblemModal 
        isOpen={isProblemModalOpen}
        onClose={() => setIsProblemModalOpen(false)}
        problem={editingProblem}
        topics={topics}
        onSave={handleSaveProblem}
        onDelete={handleDeleteProblem}
        onAddTopic={handleAddTopic}
        showDialog={showDialog}
      />

      {/* Custom Promise Alert/Confirm Dialog */}
      {dialog && (
        <DialogModal 
          options={dialog}
          onClose={() => dialog.resolve(null)}
          onConfirm={(val) => dialog.resolve(val)}
        />
      )}
    </div>
  );
}
