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
  generateUUID, 
  normalizeTopic, 
  todayString, 
  getDynamicReminderCategory,
  naturalSort,
  getDateAfterDays
} from './utils/dsaUtils';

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

const getInitialTopics = () => {
  const STORAGE_KEY = "dsa-prep-tracker-v1";
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (stored && Array.isArray(stored.topics) && stored.topics.length > 0) {
      return stored.topics;
    }
  } catch (e) {}
  return ["Array", "Sliding Window", "Backtracking"];
};

const getInitialProblems = (topicsList) => {
  const STORAGE_KEY = "dsa-prep-tracker-v1";
  let storedProblems = null;
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (stored && Array.isArray(stored.problems)) {
      storedProblems = stored.problems;
    }
  } catch (e) {}

  if (!storedProblems) {
    storedProblems = [
      {
        id: generateUUID(),
        number: "1",
        name: "Two Sum",
        link: "https://leetcode.com/problems/two-sum/",
        tags: ["Array"],
        descriptions: {
          Array: "Use a hash map to remember complements while scanning once."
        },
        solved: false,
        reminderDays: ""
      },
      {
        id: generateUUID(),
        number: "2",
        name: "Longest Substring Without Repeating Characters",
        link: "https://leetcode.com/problems/longest-substring-without-repeating-characters/",
        tags: ["Sliding Window", "Array"],
        descriptions: {
          "Sliding Window": "Move left pointer past the previous matching character.",
          Array: "Track last seen indexes in an array/map for O(n)."
        },
        solved: true,
        reminderDays: "7",
        reminderSetAt: todayString()
      }
    ];
  }

  return storedProblems.map((problem) => {
    const rDays = ["3", "7", "15"].includes(String(problem.reminderDays)) ? String(problem.reminderDays) : "";
    const rSetAt = rDays ? problem.reminderSetAt || todayString() : "";
    const rDueDate = rDays ? problem.reminderDueDate || getDateAfterDays(rSetAt, Number.parseInt(rDays, 10)) : "";
    return {
      ...problem,
      tags: (problem.tags || []).filter((tag) => topicsList.includes(tag)).slice(0, 2),
      solved: Boolean(problem.solved),
      reminderDays: rDays,
      reminderSetAt: rSetAt,
      reminderDueDate: rDueDate
    };
  });
};

const getInitialNotes = () => {
  const STORAGE_KEY = "dsa-prep-notes-v1";
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (stored && Array.isArray(stored)) {
      return stored;
    }
  } catch (e) {}
  
  return [
    {
      id: "note-1",
      topic: "Array",
      title: "Two Pointer Approach",
      description: "Initialize one pointer at the start and one at the end of a sorted array. Move them inward based on the target sum comparison to achieve O(N) time complexity instead of O(N²)."
    },
    {
      id: "note-2",
      topic: "Sliding Window",
      title: "Dynamic Window Template",
      description: "Keep expanding the window by moving the right boundary. When the constraint is violated, shrink from the left until the constraint holds. Record maximum or minimum lengths at each valid step."
    },
    {
      id: "note-3",
      topic: "Backtracking",
      title: "State Decisions and Undo",
      description: "When traversing tree decision paths, add current choice to state, recurse deeper, and then remove the choice (backtrack) to explore other candidate branches cleanly."
    }
  ];
};

export default function App() {
  const [topics, setTopics] = useState(getInitialTopics);
  const [problems, setProblems] = useState(() => getInitialProblems(getInitialTopics()));
  const [notes, setNotes] = useState(getInitialNotes);

  // Persist Notes state to LocalStorage on change
  useEffect(() => {
    localStorage.setItem("dsa-prep-notes-v1", JSON.stringify(notes));
  }, [notes]);
  
  const [user, setUser] = useState(() => {
    try {
      const stored = localStorage.getItem('dsa-prep-user');
      return stored ? JSON.parse(stored) : null;
    } catch (e) {
      return null;
    }
  });

  const handleNavigate = (page) => {
    if (page === 'landing' || page === 'login' || page === 'signup') {
      setUser(null);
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
    const initialRoute = parseUrlPath(window.location.pathname, getInitialTopics(), !!storedUser);
    return initialRoute.page;
  });

  const [selectedTopic, setSelectedTopic] = useState(() => {
    const storedUser = localStorage.getItem('dsa-prep-user');
    const initialRoute = parseUrlPath(window.location.pathname, getInitialTopics(), !!storedUser);
    return initialRoute.topic;
  });

  const [activeReminderFilter, setActiveReminderFilter] = useState(() => {
    const STORAGE_KEY = "dsa-prep-tracker-v1";
    try {
      const stored = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (stored && stored.activeReminderFilter) {
        return stored.activeReminderFilter;
      }
    } catch (e) {}
    return "3";
  });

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

  // Persist State to LocalStorage on change
  useEffect(() => {
    if (topics.length > 0) {
      const STORAGE_KEY = "dsa-prep-tracker-v1";
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        topics,
        problems,
        selectedTopic,
        activeReminderFilter
      }));
    }
  }, [topics, problems, selectedTopic, activeReminderFilter]);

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
  const handleAddTopic = (newTopic) => {
    setTopics([...topics, newTopic]);
    setSelectedTopic(newTopic);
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

    const nextTopics = topics.filter((t) => t !== topic);
    setTopics(nextTopics);
    setProblems(problems.map((problem) => ({
      ...problem,
      tags: problem.tags.filter((tag) => tag !== topic)
    })));
    setSelectedTopic(nextTopics[0]);
  };

  // Problem Handlers
  const handleToggleSolved = (id, isSolved) => {
    setProblems(problems.map((problem) => {
      if (problem.id !== id) return problem;
      return {
        ...problem,
        solved: isSolved
      };
    }));
  };

  const handleEditProblem = (problem) => {
    setEditingProblem(problem);
    setIsProblemModalOpen(true);
  };

  const handleAddProblemClick = () => {
    setEditingProblem(null);
    setIsProblemModalOpen(true);
  };

  const handleSaveProblem = (savedProblem) => {
    if (savedProblem.id) {
      // Edit
      setProblems(problems.map((p) => p.id === savedProblem.id ? savedProblem : p));
    } else {
      // Create
      const newProblem = {
        ...savedProblem,
        id: generateUUID()
      };
      setProblems([...problems, newProblem]);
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

  const handleDeleteProblem = (id) => {
    setProblems(problems.filter((p) => p.id !== id));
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
        onAddTopic={(tag) => setTopics([...topics, tag])}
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
