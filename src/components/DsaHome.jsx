import AppFooter from './AppFooter';
import AppHeader from './shared/AppHeader';
import Icon from './shared/Icon';
import RailTrack from './shared/RailTrack';
import { getDynamicReminderCategory } from '../utils/dsaUtils';

const CODING_TIPS = [
  {
    num: '01',
    title: 'Draw & Trace Pointers',
    desc: 'Map the structure on paper before coding. Draw pointer shifts at each iteration to catch off-by-ones early.'
  },
  {
    num: '02',
    title: 'Address Edge Cases First',
    desc: 'Empty input, one element, duplicates, negatives — settle the boundaries before you write any logic.'
  },
  {
    num: '03',
    title: 'Audit Time & Space',
    desc: 'Can you trade space for time? A hash map cuts O(n²) to O(n). State the complexity before you type.'
  },
  {
    num: '04',
    title: 'Modularise Helper Logic',
    desc: 'Isolate traversals, reversals and bounds checks into helpers. Cleaner code, and far faster bug isolation.'
  }
];

const PLATFORM_INSIGHTS = [
  {
    platform: 'LeetCode',
    quote: 'A playground for your technical mindset.',
    detail: 'Sliding window, fast/slow pointers and DFS show up everywhere. Learn the pattern, not the problem.'
  },
  {
    platform: 'Codeforces',
    quote: 'Competitive coding builds raw algorithmic speed.',
    detail: 'Tight time limits force mathematical insight, bitwise tricks and greedy proofs you would otherwise skip.'
  },
  {
    platform: 'GeeksforGeeks',
    quote: 'Deep foundations build solid systems.',
    detail: 'Memory layout, hash collision handling and tree balancing are what separate a coder from an engineer.'
  }
];

const NOTE_DECKS = [
  { badge: 'DP', badgeClass: 'tag-dp', title: 'Dynamic Programming', blurb: 'Recurrences, memo tables, and decision trees.' },
  { badge: 'Graph', badgeClass: 'tag-graph', title: 'Graph Algorithms', blurb: 'BFS/DFS traversals, topological sort, invariants.' },
  { badge: 'Basics', badgeClass: 'tag-ds', title: 'Complexity & DS', blurb: 'Big-O tables, hash maps, pointer cheat sheets.' }
];

const TIP_SLOT = 158;
const INSIGHT_SLOT = 210;

export default function DsaHome({
  user, theme, onToggleTheme, onNavigate, onSignOut, problems, notes
}) {
  const solved = problems.filter((problem) => problem.solved).length;
  const dueSoon = problems.filter((problem) => {
    const category = getDynamicReminderCategory(problem);
    return category === '3' || category === '7' || category === '15';
  }).length;

  const stats = [
    { label: 'Problems logged', value: problems.length, icon: 'grid' },
    { label: 'Solved', value: solved, icon: 'check' },
    { label: 'Due for revision', value: dueSoon, icon: 'bell' },
    { label: 'Notes written', value: notes.length, icon: 'notes' }
  ];

  return (
    <div className="section-page dsa-section">
      <AppHeader
        section="dsa"
        user={user}
        theme={theme}
        onToggleTheme={onToggleTheme}
        onNavigate={onNavigate}
        onSignOut={onSignOut}
        transparent
      />

      <section className="section-hero">
        <p className="eyebrow">Welcome back, {user?.name || 'Admin'}</p>
        <h1 className="section-hero-title">Your Algorithmic Launchpad</h1>
        <p className="section-hero-sub">
          Consistency is what separates coding from engineering. Log what you solve,
          revisit it on schedule, and keep the patterns close at hand.
        </p>
        <div className="hero-cta-row">
          <button type="button" className="primary-button hero-cta" onClick={() => onNavigate('dsa-problems')}>
            <Icon name="grid" size={18} />
            <span>Problem Board</span>
            <Icon name="arrowRight" size={18} className="btn-arrow" />
          </button>
          <button type="button" className="ghost-button hero-cta" onClick={() => onNavigate('dsa-notes')}>
            <Icon name="notes" size={18} />
            <span>Open Notes</span>
          </button>
        </div>
      </section>

      <section className="stat-row">
        {stats.map((stat) => (
          <div key={stat.label} className="stat-tile">
            <Icon name={stat.icon} size={17} className="stat-tile-icon" />
            <span className="stat-tile-value">{stat.value}</span>
            <span className="stat-tile-label">{stat.label}</span>
          </div>
        ))}
      </section>

      <section className="welcome-notes-section">
        <div className="section-header-centered">
          <p className="eyebrow">Organise your learnings</p>
          <h2 className="notes-section-title">Your Notes</h2>
          <p className="notes-section-subtitle">
            Cheat sheets, recurrences and gotchas, filed by topic. Click a deck to browse them.
          </p>
        </div>

        <div className="notes-decks-grid">
          {NOTE_DECKS.map((deck) => (
            <div
              key={deck.title}
              className="note-deck"
              role="button"
              tabIndex={0}
              onClick={() => onNavigate('dsa-notes')}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault();
                  onNavigate('dsa-notes');
                }
              }}
            >
              <div className="note-cards-container">
                <div className="note-card back-left"><DeckLines /></div>
                <div className="note-card back-right"><DeckLines /></div>
                <div className="note-card front">
                  <div className={`note-card-badge ${deck.badgeClass}`}>{deck.badge}</div>
                  <h4>{deck.title}</h4>
                  <p>{deck.blurb}</p>
                  <span className="note-click-action">Open Notes →</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <main className="welcome-track-layout">
        <div className="track-half-wrapper">
          <div className="track-section-header">
            <span className="track-badge track-badge-green">Tips</span>
            <h2 className="track-section-title">Pro Coding Tips</h2>
          </div>
          <div className="rail-track-half">
            <RailTrack variant="wavy" accent="var(--green)" count={CODING_TIPS.length} slotHeight={TIP_SLOT} />
            <div className="track-cards-column">
              {CODING_TIPS.map((tip) => (
                <div key={tip.num} className="track-card-slot" style={{ height: TIP_SLOT }}>
                  <div className="track-tip-card">
                    <span className="tip-num">{tip.num}</span>
                    <h4>{tip.title}</h4>
                    <p>{tip.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="track-half-wrapper">
          <div className="track-section-header">
            <span className="track-badge track-badge-blue">Insights</span>
            <h2 className="track-section-title">Platform Insights</h2>
          </div>
          <div className="rail-track-half">
            <RailTrack variant="straight" accent="var(--blue)" count={PLATFORM_INSIGHTS.length} slotHeight={INSIGHT_SLOT} />
            <div className="track-cards-column">
              {PLATFORM_INSIGHTS.map((item) => (
                <div key={item.platform} className="track-card-slot" style={{ height: INSIGHT_SLOT }}>
                  <div className="track-insight-card">
                    <span className="insight-platform-tag">{item.platform}</span>
                    <blockquote className="insight-quote-track">"{item.quote}"</blockquote>
                    <p className="insight-detail-track">{item.detail}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>

      <AppFooter />
    </div>
  );
}

function DeckLines() {
  return (
    <div className="note-lines-placeholder">
      <div className="note-line" />
      <div className="note-line" />
      <div className="note-line" />
    </div>
  );
}
