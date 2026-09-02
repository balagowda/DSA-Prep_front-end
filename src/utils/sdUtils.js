/** Learning states a System Design topic moves through. */
export const TOPIC_STATUSES = [
  { key: 'not-started', label: 'Not Started', tone: 'muted' },
  { key: 'learning', label: 'Learning', tone: 'blue' },
  { key: 'revising', label: 'Revising', tone: 'amber' },
  { key: 'mastered', label: 'Mastered', tone: 'green' }
];

/** Progress states for a case study. */
export const CASE_STATUSES = [
  { key: 'not-started', label: 'Not Started', tone: 'muted' },
  { key: 'in-progress', label: 'In Progress', tone: 'blue' },
  { key: 'done', label: 'Done', tone: 'green' }
];

export const DIFFICULTIES = [
  { key: 'easy', label: 'Easy', tone: 'green' },
  { key: 'medium', label: 'Medium', tone: 'amber' },
  { key: 'hard', label: 'Hard', tone: 'red' }
];

const byKey = (list) => Object.fromEntries(list.map((item) => [item.key, item]));

export const TOPIC_STATUS_MAP = byKey(TOPIC_STATUSES);
export const CASE_STATUS_MAP = byKey(CASE_STATUSES);
export const DIFFICULTY_MAP = byKey(DIFFICULTIES);

/** Fraction of a case study's seven interview passes that are ticked off. */
export function caseProgress(caseStudy, steps) {
  if (!steps?.length) return { done: 0, total: 0, ratio: 0 };
  const done = steps.filter((step) => caseStudy.checklist?.[step.key]).length;
  return { done, total: steps.length, ratio: done / steps.length };
}

/** Roll a topic list up into counts per status, plus a mastery ratio. */
export function topicStats(topics) {
  const counts = Object.fromEntries(TOPIC_STATUSES.map((s) => [s.key, 0]));
  for (const topic of topics) {
    const key = topic.status in counts ? topic.status : 'not-started';
    counts[key] += 1;
  }
  const started = topics.length - counts['not-started'];
  return {
    counts,
    total: topics.length,
    started,
    mastered: counts.mastered,
    ratio: topics.length ? counts.mastered / topics.length : 0
  };
}

export function caseStats(cases, steps) {
  const counts = Object.fromEntries(CASE_STATUSES.map((s) => [s.key, 0]));
  let stepsDone = 0;
  for (const item of cases) {
    const key = item.status in counts ? item.status : 'not-started';
    counts[key] += 1;
    stepsDone += caseProgress(item, steps).done;
  }
  return {
    counts,
    total: cases.length,
    done: counts.done,
    stepsDone,
    stepsTotal: cases.length * (steps?.length || 0)
  };
}

/** Latency figures worth having memorised before an estimation question. */
export const LATENCY_FACTS = [
  { label: 'L1 cache reference', value: '0.5 ns' },
  { label: 'Main memory reference', value: '100 ns' },
  { label: 'SSD random read', value: '150 µs' },
  { label: 'Round trip within a datacenter', value: '0.5 ms' },
  { label: 'Disk seek', value: '10 ms' },
  { label: 'Packet CA → Netherlands → CA', value: '150 ms' }
];

/** Rules of thumb for back-of-envelope capacity math. */
export const CAPACITY_RULES = [
  { label: 'Seconds in a day', value: '86,400 ≈ 10⁵' },
  { label: '1M writes/day', value: '≈ 12 writes/sec' },
  { label: 'Peak traffic', value: '2–3× the daily average' },
  { label: 'One commodity server', value: '~1,000 QPS' },
  { label: 'Read:write ratio, social feeds', value: '100:1' },
  { label: 'A single SQL node', value: 'tops out near 10 TB' }
];
