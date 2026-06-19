import React from 'react';

export function generateUUID() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export function normalizeTopic(value) {
  return value?.trim().replace(/\s+/g, " ");
}

export function naturalSort(a, b) {
  return String(a).localeCompare(String(b), undefined, { numeric: true, sensitivity: "base" });
}

export function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

export function todayString() {
  return new Date().toISOString().slice(0, 10);
}

export function getDaysElapsed(dateStr) {
  if (!dateStr) return 0;
  const [y1, m1, d1] = dateStr.split("-").map(Number);
  const [y2, m2, d2] = todayString().split("-").map(Number);
  const date1 = new Date(y1, m1 - 1, d1);
  const date2 = new Date(y2, m2 - 1, d2);
  const diffTime = date2 - date1;
  return Math.round(diffTime / (1000 * 60 * 60 * 24));
}

export function isReminderDue(problem) {
  if (!problem.reminderDays || !problem.reminderSetAt) return false;
  const elapsed = getDaysElapsed(problem.reminderSetAt);
  return elapsed >= Number.parseInt(problem.reminderDays, 10);
}

export function getDynamicReminderCategory(problem) {
  if (!problem.reminderDays || !problem.reminderSetAt) return "none";
  const elapsed = getDaysElapsed(problem.reminderSetAt);
  const totalDays = Number.parseInt(problem.reminderDays, 10);
  
  if (!problem.solved && elapsed > totalDays) {
    return "3"; // Red category for overdue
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

export function getReminderClass(problem) {
  const category = getDynamicReminderCategory(problem);
  if (category === "none") return "none";
  const due = isReminderDue(problem);
  return `day-${category}${due ? " due" : ""}`;
}

export function getReminderLabel(problem) {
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

export function getAssignedTopic(problem, topics) {
  const activeTags = problem.tags.filter(tag => topics.includes(tag));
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

export function safeHost(link) {
  try {
    return new URL(link).hostname.toLowerCase();
  } catch {
    return "";
  }
}

export const platformIcons = {
  leetcode: (
    <svg viewBox="0 0 32 32" role="img" focusable="false">
      <path d="M18.8 5.2 8.3 15.7a4.9 4.9 0 0 0 0 6.9l3 3a4.9 4.9 0 0 0 6.9 0l2.5-2.5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>
      <path d="M13.4 10.6 18.8 5.2" fill="none" stroke="#f5a623" stroke-width="3" stroke-linecap="round"/>
      <path d="M13.7 17.2h12.4" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>
    </svg>
  ),
  gfg: (
    <svg viewBox="0 0 32 32" role="img" focusable="false">
      <path d="M14.1 12.5c-1.5-2.7-6.9-2.2-8.7 1.4-2.1 4.3 1.3 8.6 5.7 7.8 2.5-.4 4.3-2.2 4.9-5.7.6 3.5 2.4 5.3 4.9 5.7 4.4.8 7.8-3.5 5.7-7.8-1.8-3.6-7.2-4.1-8.7-1.4" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/>
      <path d="M7.4 16h7.9M16.7 16h7.9" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/>
    </svg>
  ),
  codeforces: (
    <svg viewBox="0 0 32 32" role="img" focusable="false">
      <rect x="6" y="15" width="5" height="11" rx="1.2" fill="#f04444"/>
      <rect x="13.5" y="8" width="5" height="18" rx="1.2" fill="#3aa7ff"/>
      <rect x="21" y="12" width="5" height="14" rx="1.2" fill="#ffd44d"/>
    </svg>
  ),
  hackerrank: (
    <svg viewBox="0 0 32 32" role="img" focusable="false">
      <path d="M16 4 6 9.8v12.4L16 28l10-5.8V9.8L16 4Z" fill="none" stroke="currentColor" stroke-width="2.6"/>
      <path d="M12 10.5v11M20 10.5v11M12 16h8" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>
    </svg>
  ),
  interviewbit: (
    <svg viewBox="0 0 32 32" role="img" focusable="false">
      <rect x="6" y="6" width="20" height="20" rx="5" fill="none" stroke="currentColor" stroke-width="2.8"/>
      <path d="M12 22V10M20 22V10" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/>
    </svg>
  ),
  other: (
    <svg viewBox="0 0 32 32" role="img" focusable="false">
      <path d="M13.2 18.8a5 5 0 0 0 7.1 0l3.1-3.1a5 5 0 0 0-7.1-7.1l-1.8 1.8" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/>
      <path d="M18.8 13.2a5 5 0 0 0-7.1 0l-3.1 3.1a5 5 0 0 0 7.1 7.1l1.8-1.8" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/>
    </svg>
  )
};

export function getPlatform(link) {
  const host = safeHost(link);
  if (host.includes("leetcode")) return { icon: platformIcons.leetcode, className: "leetcode" };
  if (host.includes("geeksforgeeks") || host.includes("gfg")) return { icon: platformIcons.gfg, className: "gfg" };
  if (host.includes("codeforces")) return { icon: platformIcons.codeforces, className: "codeforces" };
  if (host.includes("hackerrank")) return { icon: platformIcons.hackerrank, className: "hackerrank" };
  if (host.includes("interviewbit")) return { icon: platformIcons.interviewbit, className: "interviewbit" };
  return { icon: platformIcons.other, className: "other" };
}
