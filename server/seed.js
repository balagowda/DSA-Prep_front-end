import { newId } from './store.js';

export const DSA_TOPICS = [
  'Array', 'String', 'Hash Map', 'Two Pointers', 'Sliding Window',
  'Stack', 'Queue', 'Linked List', 'Binary Search', 'Sorting',
  'Recursion', 'Backtracking', 'Trees', 'Graphs', 'Heap',
  'Greedy', 'Dynamic Programming', 'Bit Manipulation', 'Trie', 'Math'
];

export const SD_CATEGORIES = [
  'Fundamentals',
  'Networking & Delivery',
  'Data Storage',
  'Caching',
  'Communication',
  'Reliability & Scale',
  'Operations'
];

/** The seven passes of a system-design interview, tracked per case study. */
export const CASE_STEPS = [
  { key: 'requirements', label: 'Requirements', hint: 'Functional + non-functional scope, and what you explicitly leave out.' },
  { key: 'estimation', label: 'Estimation', hint: 'DAU, QPS, read/write ratio, storage and bandwidth per year.' },
  { key: 'api', label: 'API Design', hint: 'The handful of endpoints or RPCs the clients actually call.' },
  { key: 'dataModel', label: 'Data Model', hint: 'Entities, access patterns, and the storage engine each one justifies.' },
  { key: 'highLevel', label: 'High-Level Design', hint: 'Boxes and arrows: clients, gateway, services, stores, queues.' },
  { key: 'deepDive', label: 'Deep Dive', hint: 'One component taken to the bottom — the part the interviewer probes.' },
  { key: 'bottlenecks', label: 'Bottlenecks', hint: 'Hot spots, single points of failure, and the trade-offs you accepted.' }
];

const T = (name, category) => ({
  id: newId(),
  name,
  category,
  status: 'not-started',
  confidence: 0,
  keyPoints: '',
  resources: [],
  reminderDays: '',
  reminderSetAt: '',
  reminderDueDate: ''
});

export const SD_TOPICS = [
  T('Client–Server & Request Lifecycle', 'Fundamentals'),
  T('Latency Numbers & Back-of-Envelope Math', 'Fundamentals'),
  T('CAP Theorem & PACELC', 'Fundamentals'),
  T('Consistency Models', 'Fundamentals'),
  T('Availability, SLAs & Redundancy', 'Fundamentals'),
  T('Vertical vs Horizontal Scaling', 'Fundamentals'),

  T('DNS & Anycast Routing', 'Networking & Delivery'),
  T('Load Balancing: L4 vs L7', 'Networking & Delivery'),
  T('Reverse Proxies & API Gateways', 'Networking & Delivery'),
  T('CDNs & Edge Caching', 'Networking & Delivery'),

  T('SQL vs NoSQL Trade-offs', 'Data Storage'),
  T('Indexing & Query Planning', 'Data Storage'),
  T('Replication: Leader–Follower & Multi-Leader', 'Data Storage'),
  T('Sharding & Partitioning Strategies', 'Data Storage'),
  T('Consistent Hashing', 'Data Storage'),
  T('Object & Blob Storage', 'Data Storage'),
  T('Bloom Filters & Probabilistic Structures', 'Data Storage'),

  T('Cache-Aside, Write-Through & Write-Back', 'Caching'),
  T('Eviction Policies & Invalidation', 'Caching'),
  T('Distributed Caching with Redis', 'Caching'),

  T('Message Queues & Pub/Sub', 'Communication'),
  T('Event Streaming with Kafka', 'Communication'),
  T('Polling, Long Polling & Webhooks', 'Communication'),
  T('WebSockets & Server-Sent Events', 'Communication'),
  T('REST vs gRPC vs GraphQL', 'Communication'),

  T('Rate Limiting Algorithms', 'Reliability & Scale'),
  T('Circuit Breakers, Retries & Backoff', 'Reliability & Scale'),
  T('Idempotency & Exactly-Once Delivery', 'Reliability & Scale'),
  T('Leader Election & Consensus (Raft)', 'Reliability & Scale'),
  T('Distributed Transactions & Sagas', 'Reliability & Scale'),

  T('Observability: Metrics, Logs & Traces', 'Operations'),
  T('Blue-Green & Canary Deployments', 'Operations'),
  T('Monolith vs Microservices', 'Operations'),
  T('AuthN, AuthZ, TLS & Secrets', 'Operations')
];

const emptyChecklist = () =>
  Object.fromEntries(CASE_STEPS.map((s) => [s.key, false]));

const C = (title, difficulty, tags, prompt) => ({
  id: newId(),
  title,
  difficulty,
  status: 'not-started',
  tags,
  prompt,
  link: '',
  design: '',
  checklist: emptyChecklist(),
  reminderDays: '',
  reminderSetAt: '',
  reminderDueDate: ''
});

export const SD_CASES = [
  C('Design a URL Shortener', 'easy', ['Consistent Hashing', 'SQL vs NoSQL Trade-offs'],
    'Short codes, redirect latency, custom aliases, and analytics on click volume.'),
  C('Design a Rate Limiter', 'easy', ['Rate Limiting Algorithms', 'Distributed Caching with Redis'],
    'Per-user and per-IP limits that stay correct across many gateway instances.'),
  C('Design Pastebin', 'easy', ['Object & Blob Storage', 'CDNs & Edge Caching'],
    'Large text blobs, expiry, and read-heavy traffic on a small write volume.'),
  C('Design a Key-Value Store', 'medium', ['Consistent Hashing', 'Replication: Leader–Follower & Multi-Leader'],
    'Partitioning, replication factor, quorum reads/writes, and failure detection.'),
  C('Design Twitter', 'medium', ['Cache-Aside, Write-Through & Write-Back', 'Message Queues & Pub/Sub'],
    'Fan-out on write vs read, the celebrity problem, and timeline assembly.'),
  C('Design a Chat System', 'medium', ['WebSockets & Server-Sent Events', 'Message Queues & Pub/Sub'],
    'Delivery guarantees, presence, ordering, and offline message sync.'),
  C('Design a Web Crawler', 'medium', ['Bloom Filters & Probabilistic Structures', 'Message Queues & Pub/Sub'],
    'Politeness, URL frontier, dedupe at scale, and trap avoidance.'),
  C('Design Typeahead / Autocomplete', 'medium', ['Distributed Caching with Redis', 'CDNs & Edge Caching'],
    'Sub-100ms suggestions, trie sharding, and ranking by popularity.'),
  C('Design a Notification Service', 'medium', ['Idempotency & Exactly-Once Delivery', 'Circuit Breakers, Retries & Backoff'],
    'Multi-channel delivery, retries without duplicates, and user preferences.'),
  C('Design YouTube', 'hard', ['Object & Blob Storage', 'CDNs & Edge Caching'],
    'Upload pipeline, transcoding fan-out, adaptive bitrate, and view counting.'),
  C('Design Uber', 'hard', ['Sharding & Partitioning Strategies', 'WebSockets & Server-Sent Events'],
    'Geospatial indexing, driver matching, and continuous location updates.'),
  C('Design Google Drive', 'hard', ['Object & Blob Storage', 'Distributed Transactions & Sagas'],
    'Chunked upload, dedupe, delta sync, and conflict resolution across devices.'),
  C('Design a Distributed Job Scheduler', 'hard', ['Leader Election & Consensus (Raft)', 'Idempotency & Exactly-Once Delivery'],
    'At-least-once execution, cron semantics, and rebalancing after node loss.'),
  C('Design a Ticket Booking System', 'hard', ['Distributed Transactions & Sagas', 'Consistency Models'],
    'Seat locking under contention, payment timeouts, and no double-booking.')
];
