const STORAGE_KEY = "dsa-prep-tracker-v1";
const SIDEBAR_WIDTH_KEY = "dsa-prep-sidebar-width";
const MIN_SIDEBAR_WIDTH = 300;
const MAX_SIDEBAR_WIDTH = 560;
const SYSTEM_TOPIC_ALL = "All Problems";
const SYSTEM_TOPIC_REMINDERS = "Reminders";

function generateUUID() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

const starterState = {
  topics: ["Array", "Sliding Window", "Backtracking"],
  selectedTopic: "Array",
  problems: [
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
  ]
};

let state = loadState();
let tagSearchQuery = "";
let dialogResolver = null;
let searchMode = "name";
let problemSearchQuery = "";
let chartSegments = [];
let sortColumn = "number";
let sortDirection = "asc";

const elements = {
  appShell: document.querySelector("#appShell"),
  panelResizer: document.querySelector("#panelResizer"),
  addTopicBtn: document.querySelector("#addTopicBtn"),
  topicForm: document.querySelector("#topicForm"),
  topicInput: document.querySelector("#topicInput"),
  cancelTopicBtn: document.querySelector("#cancelTopicBtn"),
  topicList: document.querySelector("#topicList"),
  topicPieChart: document.querySelector("#topicPieChart"),
  pieTotal: document.querySelector("#pieTotal"),
  chartTooltip: document.querySelector("#chartTooltip"),
  chartLegend: document.querySelector("#chartLegend"),
  selectedTopicTitle: document.querySelector("#selectedTopicTitle"),
  renameTopicBtn: document.querySelector("#renameTopicBtn"),
  deleteTopicBtn: document.querySelector("#deleteTopicBtn"),
  topicSettingsContainer: document.querySelector("#topicSettingsContainer"),
  topicSettingsBtn: document.querySelector("#topicSettingsBtn"),
  topicSettingsDropdown: document.querySelector("#topicSettingsDropdown"),
  addProblemBtn: document.querySelector("#addProblemBtn"),
  topicCount: document.querySelector("#topicCount"),
  problemCount: document.querySelector("#problemCount"),
  multiTagCount: document.querySelector("#multiTagCount"),
  progressPercent: document.querySelector("#progressPercent"),
  progressFill: document.querySelector("#progressFill"),
  solvedCount: document.querySelector("#solvedCount"),
  unsolvedCount: document.querySelector("#unsolvedCount"),
  progressSummary: document.querySelector("#progressSummary"),
  remindersBtn: document.querySelector("#remindersBtn"),
  remindersFilterSummary: document.querySelector("#remindersFilterSummary"),
  statsStrip: document.querySelector("#statsStrip"),
  statTopics: document.querySelector("#statTopics"),
  statMulti: document.querySelector("#statMulti"),
  searchMode: document.querySelector("#searchMode"),
  problemSearchInput: document.querySelector("#problemSearchInput"),
  problemRows: document.querySelector("#problemRows"),
  sortNumberBtn: document.querySelector("#sortNumberBtn"),
  sortNameBtn: document.querySelector("#sortNameBtn"),
  emptyState: document.querySelector("#emptyState"),
  defaultTableWrap: document.querySelector("#defaultTableWrap"),
  remindersContainer: document.querySelector("#remindersContainer"),
  tableTools: document.querySelector(".table-tools"),
  problemModal: document.querySelector("#problemModal"),
  modalTitle: document.querySelector("#modalTitle"),
  closeModalBtn: document.querySelector("#closeModalBtn"),
  problemForm: document.querySelector("#problemForm"),
  problemId: document.querySelector("#problemId"),
  questionNumber: document.querySelector("#questionNumber"),
  problemName: document.querySelector("#problemName"),
  problemLink: document.querySelector("#problemLink"),
  problemSolved: document.querySelector("#problemSolved"),
  problemReminder: document.querySelector("#problemReminder"),
  tagSearchInput: document.querySelector("#tagSearchInput"),
  tagSearchBtn: document.querySelector("#tagSearchBtn"),
  tagOptions: document.querySelector("#tagOptions"),
  addTagFromSearchBtn: document.querySelector("#addTagFromSearchBtn"),
  descriptionEditor: document.querySelector("#descriptionEditor"),
  deleteProblemBtn: document.querySelector("#deleteProblemBtn"),
  dialogModal: document.querySelector("#dialogModal"),
  dialogTone: document.querySelector("#dialogTone"),
  dialogTitle: document.querySelector("#dialogTitle"),
  dialogMessage: document.querySelector("#dialogMessage"),
  dialogInput: document.querySelector("#dialogInput"),
  dialogCloseBtn: document.querySelector("#dialogCloseBtn"),
  dialogCancelBtn: document.querySelector("#dialogCancelBtn"),
  dialogConfirmBtn: document.querySelector("#dialogConfirmBtn")
};

applyStoredSidebarWidth();

elements.addTopicBtn.addEventListener("click", () => {
  elements.topicForm.classList.toggle("is-hidden");
  elements.topicInput.focus();
});

elements.cancelTopicBtn.addEventListener("click", () => {
  elements.topicInput.value = "";
  elements.topicForm.classList.add("is-hidden");
});

elements.panelResizer.addEventListener("pointerdown", (event) => {
  if (window.matchMedia("(max-width: 880px)").matches) return;
  event.preventDefault();
  document.body.classList.add("is-resizing");
  elements.panelResizer.setPointerCapture(event.pointerId);
});

elements.panelResizer.addEventListener("pointermove", (event) => {
  if (!document.body.classList.contains("is-resizing")) return;
  const width = clamp(event.clientX, MIN_SIDEBAR_WIDTH, MAX_SIDEBAR_WIDTH);
  setSidebarWidth(width);
});

elements.panelResizer.addEventListener("pointerup", (event) => {
  if (!document.body.classList.contains("is-resizing")) return;
  document.body.classList.remove("is-resizing");
  elements.panelResizer.releasePointerCapture(event.pointerId);
  localStorage.setItem(SIDEBAR_WIDTH_KEY, getComputedStyle(elements.appShell).getPropertyValue("--sidebar-width").trim());
});

elements.topicForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const topic = normalizeTopic(elements.topicInput.value);
  if (!topic || state.topics.includes(topic) || topic.toLowerCase() === SYSTEM_TOPIC_ALL.toLowerCase()) return;
  state.topics.push(topic);
  state.selectedTopic = topic;
  elements.topicInput.value = "";
  elements.topicForm.classList.add("is-hidden");
  persistAndRender();
});

elements.renameTopicBtn.addEventListener("click", async () => {
  const current = state.selectedTopic;
  const next = normalizeTopic(
    await showDialog({
      title: "Rename Topic",
      message: `Update "${current}" everywhere it is used.`,
      confirmText: "Save",
      inputValue: current,
      tone: "Edit"
    })
  );
  if (!next || next === current || state.topics.includes(next) || next.toLowerCase() === SYSTEM_TOPIC_ALL.toLowerCase()) return;

  state.topics = state.topics.map((topic) => (topic === current ? next : topic));
  state.problems = state.problems.map((problem) => {
    if (!problem.tags.includes(current)) return problem;
    const descriptions = { ...problem.descriptions };
    descriptions[next] = descriptions[current] || "";
    delete descriptions[current];
    return {
      ...problem,
      tags: problem.tags.map((tag) => (tag === current ? next : tag)),
      descriptions
    };
  });
  state.selectedTopic = next;
  persistAndRender();
});

elements.deleteTopicBtn.addEventListener("click", async () => {
  const topic = state.selectedTopic;
  if (state.topics.length <= 1) {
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

  state.topics = state.topics.filter((item) => item !== topic);
  state.problems = state.problems.map((problem) => ({
    ...problem,
    tags: problem.tags.filter((tag) => tag !== topic)
  }));
  state.selectedTopic = state.topics[0];
  persistAndRender();
});

if (elements.topicSettingsBtn) {
  elements.topicSettingsBtn.addEventListener("click", (event) => {
    event.stopPropagation();
    elements.topicSettingsDropdown.classList.toggle("is-hidden");
  });
}

document.addEventListener("click", () => {
  if (elements.topicSettingsDropdown) {
    elements.topicSettingsDropdown.classList.add("is-hidden");
  }
});

elements.addProblemBtn.addEventListener("click", () => openProblemModal());
elements.closeModalBtn.addEventListener("click", closeProblemModal);
elements.problemModal.addEventListener("click", (event) => {
  if (event.target === elements.problemModal) closeProblemModal();
});

elements.problemForm.addEventListener("change", (event) => {
  if (event.target.name === "tags") {
    enforceTagLimit(event.target);
    renderDescriptionInputs(readSelectedTags());
  }
});

elements.tagSearchInput.addEventListener("input", () => {
  tagSearchQuery = elements.tagSearchInput.value.trim();
  renderTagOptions(readSelectedTags());
});

elements.tagSearchBtn.addEventListener("click", () => {
  tagSearchQuery = elements.tagSearchInput.value.trim();
  renderTagOptions(readSelectedTags());
  elements.tagSearchInput.focus();
});

elements.addTagFromSearchBtn.addEventListener("click", () => {
  const topic = normalizeTopic(tagSearchQuery || elements.tagSearchInput.value);
  if (!topic || state.topics.includes(topic) || topic.toLowerCase() === SYSTEM_TOPIC_ALL.toLowerCase()) return;
  state.topics.push(topic);
  persist();
  selectTag(topic);
  render();
});

elements.searchMode.addEventListener("change", () => {
  searchMode = elements.searchMode.value;
  renderProblems();
});

elements.problemSearchInput.addEventListener("input", () => {
  problemSearchQuery = elements.problemSearchInput.value.trim();
  renderProblems();
});

if (elements.remindersBtn) {
  elements.remindersBtn.addEventListener("click", () => {
    state.selectedTopic = SYSTEM_TOPIC_REMINDERS;
    persistAndRender();
  });
}

document.querySelectorAll(".reminder-filter-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    state.activeReminderFilter = btn.dataset.reminderFilter;
    persistAndRender();
  });
});

elements.sortNumberBtn.addEventListener("click", () => handleSort("number"));
elements.sortNameBtn.addEventListener("click", () => handleSort("name"));

elements.sortNumberBtn.addEventListener("keydown", (event) => {
  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    handleSort("number");
  }
});
elements.sortNameBtn.addEventListener("keydown", (event) => {
  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    handleSort("name");
  }
});

function handleSort(column) {
  if (sortColumn === column) {
    sortDirection = sortDirection === "asc" ? "desc" : "asc";
  } else {
    sortColumn = column;
    sortDirection = "asc";
  }
  renderProblems();
}

elements.problemForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const tags = readSelectedTags();
  if (!tags.length) {
    await showDialog({
      title: "Choose A Tag",
      message: "Pick at least one topic for this problem.",
      confirmText: "Got it",
      cancelText: "",
      tone: "Notice"
    });
    return;
  }

  const descriptions = Object.fromEntries(
    tags.map((tag) => [tag, document.querySelector(`[data-description-for="${cssEscape(tag)}"]`)?.value.trim() || ""])
  );
  const payload = {
    id: elements.problemId.value || generateUUID(),
    number: elements.questionNumber.value.trim(),
    name: elements.problemName.value.trim(),
    link: elements.problemLink.value.trim(),
    tags,
    descriptions,
    solved: elements.problemSolved.checked,
    reminderDays: elements.problemReminder.value,
    reminderSetAt: elements.problemReminder.value ? todayString() : ""
  };

  const existingIndex = state.problems.findIndex((problem) => problem.id === payload.id);
  if (existingIndex >= 0) state.problems[existingIndex] = payload;
  else state.problems.push(payload);

  closeProblemModal();
  persistAndRender();
});

elements.deleteProblemBtn.addEventListener("click", async () => {
  const id = elements.problemId.value;
  if (!id) return;
  const confirmed = await showDialog({
    title: "Delete Problem",
    message: "Delete this problem from every topic?",
    confirmText: "Delete",
    danger: true,
    tone: "Delete"
  });
  if (!confirmed) return;
  state.problems = state.problems.filter((problem) => problem.id !== id);
  closeProblemModal();
  persistAndRender();
});

elements.dialogCloseBtn.addEventListener("click", () => resolveDialog(null));
elements.dialogCancelBtn.addEventListener("click", () => resolveDialog(null));
elements.dialogConfirmBtn.addEventListener("click", () => {
  const value = elements.dialogInput.classList.contains("is-hidden") ? true : elements.dialogInput.value;
  resolveDialog(value);
});
elements.dialogModal.addEventListener("click", (event) => {
  if (event.target === elements.dialogModal) resolveDialog(null);
});
elements.dialogInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") resolveDialog(elements.dialogInput.value);
});

elements.topicPieChart.addEventListener("mousemove", (event) => {
  if (!chartSegments.length) return;
  const rect = elements.topicPieChart.getBoundingClientRect();
  const x = event.clientX - rect.left - rect.width / 2;
  const y = event.clientY - rect.top - rect.height / 2;
  const angle = (Math.atan2(y, x) * 180) / Math.PI + 90;
  const normalized = angle < 0 ? angle + 360 : angle;
  const segment = chartSegments.find((item) => normalized >= item.start && normalized < item.end) || chartSegments[0];
  elements.chartTooltip.innerHTML = `<strong>${escapeHtml(segment.topic)}</strong>${segment.count} solved`;
  elements.chartTooltip.classList.remove("is-hidden");
});

elements.topicPieChart.addEventListener("mouseleave", () => {
  elements.chartTooltip.classList.add("is-hidden");
});

function render() {
  cleanState();
  renderTopics();
  renderTopicChart();
  renderStats();
  renderProgress();
  renderProblems();
}

function renderTopics() {
  elements.topicList.innerHTML = "";
  
  // Render virtual "All Problems" topic
  const totalCount = state.problems.length;
  const allButton = document.createElement("button");
  allButton.type = "button";
  allButton.className = `topic-item${state.selectedTopic === SYSTEM_TOPIC_ALL ? " is-active" : ""}`;
  allButton.innerHTML = `<span>📂 ${escapeHtml(SYSTEM_TOPIC_ALL)}</span><span>${totalCount}</span>`;
  allButton.addEventListener("click", () => {
    state.selectedTopic = SYSTEM_TOPIC_ALL;
    persistAndRender();
  });
  elements.topicList.append(allButton);

  state.topics.forEach((topic) => {
    const count = state.problems.filter((problem) => problem.tags.includes(topic)).length;
    const button = document.createElement("button");
    button.type = "button";
    button.className = `topic-item${topic === state.selectedTopic ? " is-active" : ""}`;
    button.innerHTML = `<span>${escapeHtml(topic)}</span><span>${count}</span>`;
    button.addEventListener("click", () => {
      state.selectedTopic = topic;
      persistAndRender();
    });
    elements.topicList.append(button);
  });

  if (elements.remindersBtn) {
    elements.remindersBtn.classList.toggle("is-active", state.selectedTopic === SYSTEM_TOPIC_REMINDERS);
  }
}

function renderStats() {
  const visibleProblems = getBaseVisibleProblems();
  elements.selectedTopicTitle.textContent = state.selectedTopic;
  
  const isSystemTopic = state.selectedTopic === SYSTEM_TOPIC_ALL;
  const isReminders = state.selectedTopic === SYSTEM_TOPIC_REMINDERS;
  
  if (elements.topicSettingsContainer) {
    elements.topicSettingsContainer.classList.toggle("is-hidden", isSystemTopic || isReminders);
  }
  if (elements.topicSettingsDropdown) {
    elements.topicSettingsDropdown.classList.add("is-hidden");
  }

  elements.renameTopicBtn.classList.toggle("is-hidden", isSystemTopic || isReminders);
  elements.deleteTopicBtn.classList.toggle("is-hidden", isSystemTopic || isReminders);
  elements.addProblemBtn.classList.toggle("is-hidden", isReminders);

  // Toggle visibility of stats cards
  elements.statTopics.classList.toggle("is-hidden", !isSystemTopic);
  elements.statMulti.classList.toggle("is-hidden", !isSystemTopic);
  
  if (isSystemTopic) {
    elements.statsStrip.style.gridTemplateColumns = "repeat(3, minmax(0, 1fr))";
  } else {
    elements.statsStrip.style.gridTemplateColumns = "repeat(4, minmax(0, 1fr))";
  }

  elements.topicCount.textContent = state.topics.length;
  elements.problemCount.textContent = visibleProblems.length;
  elements.multiTagCount.textContent = state.problems.filter((problem) => problem.tags.length > 1).length;
}

function renderProgress() {
  const isReminders = state.selectedTopic === SYSTEM_TOPIC_REMINDERS;
  
  if (elements.progressSummary) {
    elements.progressSummary.classList.toggle("is-hidden", isReminders);
  }
  if (elements.remindersFilterSummary) {
    elements.remindersFilterSummary.classList.toggle("is-hidden", !isReminders);
  }

  if (isReminders) {
    document.querySelectorAll(".reminder-filter-btn").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.reminderFilter === state.activeReminderFilter);
    });
  }

  const visibleProblems = getBaseVisibleProblems();
  const solved = visibleProblems.filter((problem) => problem.solved).length;
  const unsolved = visibleProblems.length - solved;
  const percent = visibleProblems.length ? Math.round((solved / visibleProblems.length) * 100) : 0;
  elements.progressPercent.textContent = `${percent}%`;
  elements.progressFill.style.width = `${percent}%`;
  elements.solvedCount.textContent = solved;
  elements.unsolvedCount.textContent = unsolved;
}

function renderTopicChart() {
  const solvedByTopic = state.topics.map((topic, index) => ({
    topic,
    count: state.problems.filter((problem) => problem.solved && problem.tags.includes(topic)).length,
    color: `hsla(151, 82%, ${34 + (index % 5) * 8}%, ${0.88 - (index % 4) * 0.08})`
  }));
  
  // Display the actual total unique solved questions in the center of the pie chart
  const uniqueSolved = state.problems.filter((problem) => problem.solved).length;
  elements.pieTotal.textContent = uniqueSolved;

  // Use the sum of topic solved counts to size the conic sections correctly
  const totalSectors = solvedByTopic.reduce((sum, item) => sum + item.count, 0);
  chartSegments = [];

  if (!totalSectors) {
    elements.topicPieChart.style.background = "conic-gradient(rgba(32, 230, 134, 0.18) 0deg 360deg)";
  } else {
    let cursor = 0;
    const gradient = solvedByTopic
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
    elements.topicPieChart.style.background = `conic-gradient(${gradient})`;
  }

  elements.chartLegend.innerHTML = solvedByTopic
    .map((item) => `
      <div class="legend-item">
        <span><i style="background:${item.color}"></i>${escapeHtml(item.topic)}</span>
        <strong>${item.count}</strong>
      </div>
    `)
    .join("");
}

function createProblemRowElement(problem) {
  const entry = document.createElement("article");
  entry.className = "problem-entry";

  const platform = getPlatform(problem.link);
  const detailsId = `details-${problem.id}`;
  const elapsed = getDaysElapsed(problem.reminderSetAt);
  const totalDays = Number.parseInt(problem.reminderDays, 10);
  const isOverdue = !problem.solved && problem.reminderDays && (elapsed > totalDays);

  entry.innerHTML = `
    <div class="problem-row" role="row">
      <div role="cell" class="solved-cell">
        <input class="solved-check" type="checkbox" aria-label="Mark ${escapeAttribute(problem.name)} solved" ${problem.solved ? "checked" : ""} />
      </div>
      <div role="cell">${escapeHtml(problem.number)}</div>
      <div role="cell" class="name-cell">
        ${isOverdue ? '<span class="overdue-tag">OVERDUE</span>' : ''}
        <a class="problem-link" href="${escapeAttribute(problem.link)}" target="_blank" rel="noreferrer">
          <span class="platform-icon ${platform.className}" aria-hidden="true">${platform.icon}</span>
          <span>${escapeHtml(problem.name)}</span>
        </a>
      </div>
      <div role="cell" class="tips-cell">
        <button class="description-toggle" type="button" aria-label="Show tips for ${escapeAttribute(problem.name)}" aria-expanded="false" aria-controls="${detailsId}">
          <span>+</span><strong>Tips</strong>
        </button>
      </div>
      <div role="cell" class="reminder-cell">
        <span class="reminder-dot ${getReminderClass(problem)}" title="${escapeAttribute(getReminderLabel(problem))}" aria-label="${escapeAttribute(getReminderLabel(problem))}"></span>
      </div>
      <div role="cell" class="edit-cell">
        <button class="edit-row-button" type="button" aria-label="Edit ${escapeAttribute(problem.name)}" title="Edit problem">
          <span aria-hidden="true">Edit</span>
        </button>
      </div>
    </div>
    <div class="description-details is-hidden" id="${detailsId}"></div>
  `;

  const details = entry.querySelector(".description-details");
  details.innerHTML = problem.tags
    .filter((tag) => state.topics.includes(tag))
    .map((tag) => {
      const text = problem.descriptions[tag] || "No tip added yet.";
      return `
        <section class="tip-block">
          <h4>${escapeHtml(tag)}</h4>
          <p>${escapeHtml(text)}</p>
        </section>
      `;
    })
    .join("");

  entry.querySelector(".description-toggle").addEventListener("click", (event) => {
    const button = event.currentTarget;
    const expanded = button.getAttribute("aria-expanded") === "true";
    button.setAttribute("aria-expanded", String(!expanded));
    button.querySelector("span").textContent = expanded ? "+" : "-";
    details.classList.toggle("is-hidden", expanded);
  });
  
  entry.querySelector(".solved-check").addEventListener("change", (event) => {
    problem.solved = event.target.checked;
    persistAndRender();
  });
  
  entry.querySelector(".edit-row-button").addEventListener("click", () => openProblemModal(problem));
  
  return entry;
}

function renderProblems() {
  const isReminders = state.selectedTopic === SYSTEM_TOPIC_REMINDERS;
  
  if (elements.defaultTableWrap) {
    elements.defaultTableWrap.classList.toggle("is-hidden", isReminders);
  }
  if (elements.remindersContainer) {
    elements.remindersContainer.classList.toggle("is-hidden", !isReminders);
  }
  if (elements.tableTools) {
    elements.tableTools.classList.toggle("is-hidden", isReminders);
  }
  
  const visibleProblems = getVisibleProblems();
  
  if (isReminders) {
    elements.remindersContainer.innerHTML = "";
    
    if (visibleProblems.length === 0) {
      elements.remindersContainer.innerHTML = `
        <div class="empty-state">
          <div class="empty-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="56" height="56" stroke="currentColor" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round">
              <rect x="2" y="7" width="20" height="14" rx="2" ry="2"></rect>
              <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path>
            </svg>
          </div>
          <h3>No reminder problems found</h3>
          <p>Try selecting a different filter interval or add a reminder.</p>
        </div>
      `;
      return;
    }
    
    const groups = {};
    visibleProblems.forEach((problem) => {
      const topic = getAssignedTopic(problem);
      if (!groups[topic]) groups[topic] = [];
      groups[topic].push(problem);
    });
    
    const sortedTopics = Object.keys(groups).sort((a, b) => {
      if (a === "Uncategorized") return 1;
      if (b === "Uncategorized") return -1;
      return a.localeCompare(b);
    });
    
    sortedTopics.forEach((topic) => {
      const groupProblems = groups[topic];
      groupProblems.sort((a, b) => {
        let comp = 0;
        if (sortColumn === "number") {
          comp = naturalSort(a.number, b.number);
        } else {
          comp = String(a.name).localeCompare(String(b.name), undefined, { sensitivity: "base" });
        }
        return sortDirection === "asc" ? comp : -comp;
      });
      
      const groupSection = document.createElement("section");
      groupSection.className = "topic-group-section";
      
      const heading = document.createElement("h3");
      heading.className = "topic-group-heading";
      heading.textContent = topic;
      groupSection.appendChild(heading);
      
      const tableWrap = document.createElement("div");
      tableWrap.className = "problem-table-wrap";
      
      const table = document.createElement("div");
      table.className = "problem-table";
      tableWrap.appendChild(table);
      
      groupProblems.forEach((problem) => {
        const row = createProblemRowElement(problem);
        table.appendChild(row);
      });
      
      groupSection.appendChild(tableWrap);
      elements.remindersContainer.appendChild(groupSection);
    });
    
  } else {
    elements.problemRows.innerHTML = "";
    elements.emptyState.classList.toggle("is-hidden", visibleProblems.length > 0);
    elements.emptyState.querySelector("h3").textContent = problemSearchQuery ? "No matching problems found" : "No problems here yet";
    elements.emptyState.querySelector("p").textContent = problemSearchQuery
      ? "Try a different question number or problem name."
      : "Add a problem and tag it with this topic to make it appear here.";
      
    const sortedProblems = [...visibleProblems].sort((a, b) => {
      let comp = 0;
      if (sortColumn === "number") {
        comp = naturalSort(a.number, b.number);
      } else {
        comp = String(a.name).localeCompare(String(b.name), undefined, { sensitivity: "base" });
      }
      return sortDirection === "asc" ? comp : -comp;
    });
    
    sortedProblems.forEach((problem) => {
      const entry = createProblemRowElement(problem);
      elements.problemRows.appendChild(entry);
    });
  }
  
  // Apply active classes to table headers
  elements.sortNumberBtn.className = `sortable-header${sortColumn === "number" ? " is-active sort-" + sortDirection : ""}`;
  elements.sortNameBtn.className = `sortable-header${sortColumn === "name" ? " is-active sort-" + sortDirection : ""}`;
}

function openProblemModal(problem = null) {
  tagSearchQuery = "";
  elements.modalTitle.textContent = problem ? "Edit Problem" : "Add Problem";
  elements.problemId.value = problem?.id || "";
  elements.questionNumber.value = problem?.number || "";
  elements.problemName.value = problem?.name || "";
  elements.problemLink.value = problem?.link || "";
  elements.problemSolved.checked = Boolean(problem?.solved);
  elements.problemReminder.value = problem?.reminderDays || "";
  elements.deleteProblemBtn.classList.toggle("is-hidden", !problem);

  const defaultTopic = (state.selectedTopic === SYSTEM_TOPIC_ALL || state.selectedTopic === SYSTEM_TOPIC_REMINDERS) ? state.topics[0] : state.selectedTopic;
  const selectedTags = problem?.tags?.filter((tag) => state.topics.includes(tag)) || [defaultTopic].filter(Boolean);
  elements.tagSearchInput.value = "";
  renderTagOptions(selectedTags);
  renderDescriptionInputs(selectedTags, problem?.descriptions || {});
  elements.problemModal.classList.add("is-open");
  elements.problemModal.setAttribute("aria-hidden", "false");
  elements.questionNumber.focus();
}

function closeProblemModal() {
  elements.problemModal.classList.remove("is-open");
  elements.problemModal.setAttribute("aria-hidden", "true");
  elements.problemForm.reset();
}

function renderTagOptions(selectedTags) {
  elements.tagOptions.innerHTML = "";
  const query = tagSearchQuery.toLowerCase();
  const availableTopics = query
    ? state.topics.filter((topic) => topic.toLowerCase().includes(query))
    : [...new Set([...state.topics.slice(0, 4), ...selectedTags])];
  availableTopics.forEach((topic) => {
    const label = document.createElement("label");
    label.className = "tag-choice";
    label.innerHTML = `
      <input type="checkbox" name="tags" value="${escapeAttribute(topic)}" ${selectedTags.includes(topic) ? "checked" : ""} />
      <span>${escapeHtml(topic)}</span>
    `;
    elements.tagOptions.append(label);
  });

  const canAdd = Boolean(tagSearchQuery && !availableTopics.length);
  elements.addTagFromSearchBtn.classList.toggle("is-hidden", !canAdd);
  elements.addTagFromSearchBtn.textContent = canAdd ? `+ Add "${tagSearchQuery}"` : "";

  if (!availableTopics.length) {
    const empty = document.createElement("p");
    empty.className = "tag-empty";
    empty.textContent = "No matching tags.";
    elements.tagOptions.append(empty);
  }
}

function renderDescriptionInputs(tags, existingDescriptions = collectCurrentDescriptions()) {
  elements.descriptionEditor.innerHTML = "";
  tags.forEach((tag) => {
    const label = document.createElement("label");
    label.innerHTML = `
      Tips for ${escapeHtml(tag)}
      <textarea data-description-for="${escapeAttribute(tag)}" placeholder="Pattern, edge cases, mistakes to avoid...">${escapeHtml(existingDescriptions[tag] || "")}</textarea>
    `;
    elements.descriptionEditor.append(label);
  });
}

function enforceTagLimit(changedInput) {
  const selected = readSelectedTags();
  if (selected.length <= 2) return;
  changedInput.checked = false;
  showDialog({
    title: "Tag Limit",
    message: "A question can have at most 2 topics.",
    confirmText: "Got it",
    cancelText: "",
    tone: "Notice"
  });
}

function readSelectedTags() {
  return [...elements.tagOptions.querySelectorAll('input[name="tags"]:checked')].map((input) => input.value);
}

function collectCurrentDescriptions() {
  return Object.fromEntries(
    [...elements.descriptionEditor.querySelectorAll("textarea")].map((textarea) => [
      textarea.dataset.descriptionFor,
      textarea.value
    ])
  );
}

function getVisibleProblems() {
  const base = getBaseVisibleProblems();
  if (state.selectedTopic === SYSTEM_TOPIC_REMINDERS) return base;
  if (!problemSearchQuery) return base;
  const query = problemSearchQuery.toLowerCase();
  return base.filter((problem) => {
    const value = searchMode === "number" ? problem.number : problem.name;
    return String(value).toLowerCase().includes(query);
  });
}

function getBaseVisibleProblems() {
  if (state.selectedTopic === SYSTEM_TOPIC_ALL) {
    return state.problems;
  }
  if (state.selectedTopic === SYSTEM_TOPIC_REMINDERS) {
    return state.problems.filter((problem) => {
      return getDynamicReminderCategory(problem) === state.activeReminderFilter;
    });
  }
  return state.problems.filter((problem) => problem.tags.includes(state.selectedTopic));
}

function cleanState() {
  if (!state.topics.length) state.topics = ["Array"];
  if (!state.selectedTopic || (!state.topics.includes(state.selectedTopic) && state.selectedTopic !== SYSTEM_TOPIC_ALL && state.selectedTopic !== SYSTEM_TOPIC_REMINDERS)) {
    state.selectedTopic = SYSTEM_TOPIC_ALL;
  }
  if (!state.activeReminderFilter) {
    state.activeReminderFilter = "3";
  }
  state.problems = state.problems.map((problem) => ({
    ...problem,
    tags: problem.tags.filter((tag) => state.topics.includes(tag)).slice(0, 2),
    solved: Boolean(problem.solved),
    reminderDays: ["3", "7", "15"].includes(String(problem.reminderDays)) ? String(problem.reminderDays) : "",
    reminderSetAt: problem.reminderDays ? problem.reminderSetAt || todayString() : ""
  }));
}

function loadState() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (parsed?.topics && parsed?.problems) return parsed;
  } catch {
    localStorage.removeItem(STORAGE_KEY);
  }
  return structuredClone(starterState);
}

function persist() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function persistAndRender() {
  persist();
  render();
}

function applyStoredSidebarWidth() {
  const stored = Number.parseInt(localStorage.getItem(SIDEBAR_WIDTH_KEY), 10);
  setSidebarWidth(Number.isFinite(stored) ? stored : MIN_SIDEBAR_WIDTH);
}

function setSidebarWidth(width) {
  elements.appShell.style.setProperty("--sidebar-width", `${clamp(width, MIN_SIDEBAR_WIDTH, MAX_SIDEBAR_WIDTH)}px`);
}

function selectTag(topic) {
  const selected = readSelectedTags();
  const nextSelected = selected.includes(topic) ? selected : [...selected, topic].slice(-2);
  tagSearchQuery = "";
  elements.tagSearchInput.value = "";
  renderTagOptions(nextSelected);
  renderDescriptionInputs(nextSelected);
}

function showDialog({ title, message, confirmText = "Confirm", cancelText = "Cancel", inputValue = null, danger = false, tone = "Action" }) {
  elements.dialogTone.textContent = tone;
  elements.dialogTitle.textContent = title;
  elements.dialogMessage.textContent = message;
  elements.dialogConfirmBtn.textContent = confirmText;
  elements.dialogCancelBtn.textContent = cancelText || "Cancel";
  elements.dialogCancelBtn.classList.toggle("is-hidden", !cancelText);
  elements.dialogConfirmBtn.classList.toggle("danger-confirm", danger);
  elements.dialogInput.classList.toggle("is-hidden", inputValue === null);
  elements.dialogInput.value = inputValue || "";
  elements.dialogModal.classList.toggle("danger-dialog", danger);
  elements.dialogModal.classList.add("is-open");
  elements.dialogModal.setAttribute("aria-hidden", "false");
  if (inputValue !== null) {
    elements.dialogInput.focus();
    elements.dialogInput.select();
  } else {
    elements.dialogConfirmBtn.focus();
  }
  return new Promise((resolve) => {
    dialogResolver = resolve;
  });
}

function resolveDialog(value) {
  if (!dialogResolver) return;
  elements.dialogModal.classList.remove("is-open");
  elements.dialogModal.setAttribute("aria-hidden", "true");
  const resolver = dialogResolver;
  dialogResolver = null;
  resolver(value);
}

function normalizeTopic(value) {
  return value?.trim().replace(/\s+/g, " ");
}

function naturalSort(a, b) {
  return String(a).localeCompare(String(b), undefined, { numeric: true, sensitivity: "base" });
}

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

function todayString() {
  return new Date().toISOString().slice(0, 10);
}

function getDaysElapsed(dateStr) {
  if (!dateStr) return 0;
  const [y1, m1, d1] = dateStr.split("-").map(Number);
  const [y2, m2, d2] = todayString().split("-").map(Number);
  const date1 = new Date(y1, m1 - 1, d1);
  const date2 = new Date(y2, m2 - 1, d2);
  const diffTime = date2 - date1;
  return Math.round(diffTime / (1000 * 60 * 60 * 24));
}

function isReminderDue(problem) {
  if (!problem.reminderDays || !problem.reminderSetAt) return false;
  const elapsed = getDaysElapsed(problem.reminderSetAt);
  return elapsed >= Number.parseInt(problem.reminderDays, 10);
}

function getDynamicReminderCategory(problem) {
  if (!problem.reminderDays || !problem.reminderSetAt) return "none";
  const elapsed = getDaysElapsed(problem.reminderSetAt);
  const totalDays = Number.parseInt(problem.reminderDays, 10);
  
  // Overdue check
  if (!problem.solved && elapsed > totalDays) {
    return "3"; // Red category
  }
  
  const daysRemaining = totalDays - elapsed;
  
  if (totalDays === 15) {
    if (daysRemaining > 7) {
      return "15"; // Blue
    } else if (daysRemaining >= 3) {
      return "7"; // Yellow
    } else {
      return "3"; // Red
    }
  } else if (totalDays === 7) {
    if (daysRemaining >= 3) {
      return "7"; // Yellow
    } else {
      return "3"; // Red
    }
  } else if (totalDays === 3) {
    return "3"; // Red
  }
  
  return "none";
}

function getReminderClass(problem) {
  const category = getDynamicReminderCategory(problem);
  if (category === "none") return "none";
  const due = isReminderDue(problem);
  return `day-${category}${due ? " due" : ""}`;
}

function getReminderLabel(problem) {
  if (!problem.reminderDays || !problem.reminderSetAt) return "No reminder";
  const elapsed = getDaysElapsed(problem.reminderSetAt);
  const totalDays = Number.parseInt(problem.reminderDays, 10);
  const dynamicCategory = getDynamicReminderCategory(problem);
  const daysRemaining = totalDays - elapsed;

  if (!problem.solved && elapsed > totalDays) {
    return `OVERDUE by ${elapsed - totalDays} days (set ${totalDays} days ago on ${problem.reminderSetAt})`;
  }
  
  if (daysRemaining <= 0) {
    return `Review due today! (set ${totalDays} days ago on ${problem.reminderSetAt})`;
  }
  
  return `Review due in ${daysRemaining} days (set on ${problem.reminderSetAt}, category: ${dynamicCategory} days)`;
}

function getAssignedTopic(problem) {
  const activeTags = problem.tags.filter(tag => state.topics.includes(tag));
  if (activeTags.length === 0) return "Uncategorized";
  if (activeTags.length === 1) return activeTags[0];
  
  let hash = 0;
  const str = problem.id || "";
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  const index = Math.abs(hash) % activeTags.length;
  return activeTags[index];
}

function getPlatform(link) {
  const host = safeHost(link);
  if (host.includes("leetcode")) return { icon: platformIcons.leetcode, className: "leetcode" };
  if (host.includes("geeksforgeeks") || host.includes("gfg")) return { icon: platformIcons.gfg, className: "gfg" };
  if (host.includes("codeforces")) return { icon: platformIcons.codeforces, className: "codeforces" };
  if (host.includes("hackerrank")) return { icon: platformIcons.hackerrank, className: "hackerrank" };
  if (host.includes("interviewbit")) return { icon: platformIcons.interviewbit, className: "interviewbit" };
  return { icon: platformIcons.other, className: "other" };
}

const platformIcons = {
  leetcode: `
    <svg viewBox="0 0 32 32" role="img" focusable="false">
      <path d="M18.8 5.2 8.3 15.7a4.9 4.9 0 0 0 0 6.9l3 3a4.9 4.9 0 0 0 6.9 0l2.5-2.5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>
      <path d="M13.4 10.6 18.8 5.2" fill="none" stroke="#f5a623" stroke-width="3" stroke-linecap="round"/>
      <path d="M13.7 17.2h12.4" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>
    </svg>
  `,
  gfg: `
    <svg viewBox="0 0 32 32" role="img" focusable="false">
      <path d="M14.1 12.5c-1.5-2.7-6.9-2.2-8.7 1.4-2.1 4.3 1.3 8.6 5.7 7.8 2.5-.4 4.3-2.2 4.9-5.7.6 3.5 2.4 5.3 4.9 5.7 4.4.8 7.8-3.5 5.7-7.8-1.8-3.6-7.2-4.1-8.7-1.4" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/>
      <path d="M7.4 16h7.9M16.7 16h7.9" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/>
    </svg>
  `,
  codeforces: `
    <svg viewBox="0 0 32 32" role="img" focusable="false">
      <rect x="6" y="15" width="5" height="11" rx="1.2" fill="#f04444"/>
      <rect x="13.5" y="8" width="5" height="18" rx="1.2" fill="#3aa7ff"/>
      <rect x="21" y="12" width="5" height="14" rx="1.2" fill="#ffd44d"/>
    </svg>
  `,
  hackerrank: `
    <svg viewBox="0 0 32 32" role="img" focusable="false">
      <path d="M16 4 6 9.8v12.4L16 28l10-5.8V9.8L16 4Z" fill="none" stroke="currentColor" stroke-width="2.6"/>
      <path d="M12 10.5v11M20 10.5v11M12 16h8" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>
    </svg>
  `,
  interviewbit: `
    <svg viewBox="0 0 32 32" role="img" focusable="false">
      <rect x="6" y="6" width="20" height="20" rx="5" fill="none" stroke="currentColor" stroke-width="2.8"/>
      <path d="M12 22V10M20 22V10" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/>
    </svg>
  `,
  other: `
    <svg viewBox="0 0 32 32" role="img" focusable="false">
      <path d="M13.2 18.8a5 5 0 0 0 7.1 0l3.1-3.1a5 5 0 0 0-7.1-7.1l-1.8 1.8" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/>
      <path d="M18.8 13.2a5 5 0 0 0-7.1 0l-3.1 3.1a5 5 0 0 0 7.1 7.1l1.8-1.8" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/>
    </svg>
  `
};

render();

function safeHost(link) {
  try {
    return new URL(link).hostname.toLowerCase();
  } catch {
    return "";
  }
}

function cssEscape(value) {
  return window.CSS?.escape ? CSS.escape(value) : value.replace(/"/g, '\\"');
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function escapeAttribute(value) {
  return escapeHtml(value);
}
