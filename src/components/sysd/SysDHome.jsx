import AppFooter from '../AppFooter';
import AppHeader from '../shared/AppHeader';
import Icon from '../shared/Icon';
import RailTrack from '../shared/RailTrack';
import { topicStats, caseStats, LATENCY_FACTS, CAPACITY_RULES } from '../../utils/sdUtils';

const NOTE_DECKS = [
  { badge: 'Storage', badgeClass: 'tag-store', title: 'Data & Storage', blurb: 'Sharding keys, replication lag, index trade-offs.' },
  { badge: 'Scale', badgeClass: 'tag-scale', title: 'Scaling Patterns', blurb: 'Caching layers, queues, and back-pressure.' },
  { badge: 'Trade-offs', badgeClass: 'tag-tradeoff', title: 'Trade-off Notes', blurb: 'What you gave up, and the reason you gave it up.' }
];

const STEP_SLOT = 140;
const RULE_SLOT = 163;

export default function SysDHome({
  user, theme, onToggleTheme, onNavigate, onSignOut, topics, cases, notes, caseSteps
}) {
  const tStats = topicStats(topics);
  const cStats = caseStats(cases, caseSteps);

  const stats = [
    { label: 'Concepts mastered', value: `${tStats.mastered}/${tStats.total}`, icon: 'check' },
    { label: 'In progress', value: tStats.started - tStats.mastered, icon: 'zap' },
    { label: 'Case studies done', value: `${cStats.done}/${cStats.total}`, icon: 'clipboard' },
    { label: 'Notes written', value: notes.length, icon: 'notes' }
  ];

  return (
    <div className="section-page sd-section">
      <AppHeader
        section="sd"
        user={user}
        theme={theme}
        onToggleTheme={onToggleTheme}
        onNavigate={onNavigate}
        onSignOut={onSignOut}
        transparent
      />

      <section className="section-hero">
        <p className="eyebrow">Track 02 · System Design</p>
        <h1 className="section-hero-title">Design systems that stay up</h1>
        <p className="section-hero-sub">
          Learn the concepts first, then rehearse whole designs against the same seven passes
          an interviewer walks you through. Progress is tracked per concept and per case study.
        </p>
        <div className="hero-cta-row">
          <button type="button" className="primary-button hero-cta sd-cta" onClick={() => onNavigate('sd-topics')}>
            <Icon name="network" size={18} />
            <span>Concepts</span>
            <Icon name="arrowRight" size={18} className="btn-arrow" />
          </button>
          <button type="button" className="ghost-button hero-cta" onClick={() => onNavigate('sd-cases')}>
            <Icon name="clipboard" size={18} />
            <span>Case Studies</span>
          </button>
          <button type="button" className="ghost-button hero-cta" onClick={() => onNavigate('sd-notes')}>
            <Icon name="notes" size={18} />
            <span>Notes</span>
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
          <p className="eyebrow">Write it down while it is fresh</p>
          <h2 className="notes-section-title">Your Design Notes</h2>
          <p className="notes-section-subtitle">
            The reasoning behind a choice fades faster than the choice itself. Keep it filed by concept.
          </p>
        </div>

        <div className="notes-decks-grid">
          {NOTE_DECKS.map((deck) => (
            <div
              key={deck.title}
              className="note-deck"
              role="button"
              tabIndex={0}
              onClick={() => onNavigate('sd-notes')}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault();
                  onNavigate('sd-notes');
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
        {/* Left — the interview framework, one node per pass */}
        <div className="track-half-wrapper">
          <div className="track-section-header">
            <span className="track-badge track-badge-blue">Framework</span>
            <h2 className="track-section-title">The Seven Passes</h2>
          </div>
          <div className="rail-track-half">
            <RailTrack
              variant="wavy"
              accent="var(--blue)"
              count={caseSteps.length}
              slotHeight={STEP_SLOT}
              labels={caseSteps.map((_, i) => i + 1)}
            />
            <div className="track-cards-column">
              {caseSteps.map((step) => (
                <div key={step.key} className="track-card-slot" style={{ height: STEP_SLOT }}>
                  <div className="track-tip-card sd-tip-card">
                    <h4>{step.label}</h4>
                    <p>{step.hint}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right — capacity arithmetic worth memorising */}
        <div className="track-half-wrapper">
          <div className="track-section-header">
            <span className="track-badge track-badge-violet">Estimation</span>
            <h2 className="track-section-title">Back-of-Envelope Rules</h2>
          </div>
          <div className="rail-track-half">
            <RailTrack
              variant="straight"
              accent="var(--violet)"
              count={CAPACITY_RULES.length}
              slotHeight={RULE_SLOT}
            />
            <div className="track-cards-column">
              {CAPACITY_RULES.map((rule) => (
                <div key={rule.label} className="track-card-slot" style={{ height: RULE_SLOT }}>
                  <div className="track-insight-card sd-rule-card">
                    <span className="rule-value">{rule.value}</span>
                    <p className="rule-label">{rule.label}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>

      <section className="latency-section">
        <div className="section-header-centered">
          <p className="eyebrow">Orders of magnitude</p>
          <h2 className="notes-section-title">Latency Numbers</h2>
          <p className="notes-section-subtitle">
            You cannot size a system without these. Memory is ~200× faster than SSD; a cross-continent
            round trip is ~300× slower than staying in one datacenter.
          </p>
        </div>
        <div className="latency-grid">
          {LATENCY_FACTS.map((fact) => (
            <div key={fact.label} className="latency-card">
              <span className="latency-value">{fact.value}</span>
              <span className="latency-label">{fact.label}</span>
            </div>
          ))}
        </div>
      </section>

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
