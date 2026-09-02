import { useState, useEffect } from 'react';
import Icon from './shared/Icon';
import ThemeToggle from './shared/ThemeToggle';

const QUOTES = [
  '"First, solve the problem. Then, write the code." — John Johnson',
  '"Talk is cheap. Show me the code." — Linus Torvalds',
  '"Algorithms + Data Structures = Programs." — Niklaus Wirth',
  '"Simplicity is prerequisite for reliability." — Edsger Dijkstra',
  '"All problems in computer science can be solved by another level of indirection." — David Wheeler',
  '"Scaling is about removing the bottleneck you have, not the one you fear." — folklore'
];

/* ── Portal artwork ─────────────────────────────────────────── */

function DsaArtwork() {
  const cells = [2, 7, 11, 4, 9, 1];
  return (
    <svg viewBox="0 0 260 150" className="portal-art" aria-hidden="true">
      <defs>
        <linearGradient id="dsaFade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--green)" stopOpacity="0.25" />
          <stop offset="100%" stopColor="var(--green)" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Array strip */}
      {cells.map((value, i) => (
        <g key={i}>
          <rect
            x={18 + i * 36} y={16} width="30" height="30" rx="6"
            fill="url(#dsaFade)" stroke="var(--green)" strokeOpacity="0.45" strokeWidth="1.2"
          />
          <text
            x={33 + i * 36} y={31} textAnchor="middle" dominantBaseline="central"
            fill="var(--green)" fontSize="12" fontWeight="600" opacity="0.9"
          >
            {value}
          </text>
        </g>
      ))}
      {/* Two-pointer markers under the strip */}
      <path d="M 33,52 l -4,-6 l 8,0 z" fill="var(--green)" opacity="0.85" />
      <path d="M 213,52 l -4,-6 l 8,0 z" fill="var(--green)" opacity="0.5" />

      {/* Binary tree */}
      <g stroke="var(--green)" strokeOpacity="0.4" strokeWidth="1.3">
        <line x1="130" y1="82" x2="94" y2="112" />
        <line x1="130" y1="82" x2="166" y2="112" />
        <line x1="94" y1="112" x2="70" y2="136" />
        <line x1="166" y1="112" x2="190" y2="136" />
      </g>
      {[[130, 82], [94, 112], [166, 112], [70, 136], [190, 136]].map(([cx, cy], i) => (
        <g key={i}>
          <circle cx={cx} cy={cy} r="11" fill="var(--green)" opacity="0.09" />
          <circle cx={cx} cy={cy} r="7" fill="var(--panel)" stroke="var(--green)" strokeOpacity="0.7" strokeWidth="1.4" />
        </g>
      ))}
    </svg>
  );
}

function SystemDesignArtwork() {
  const services = [
    { x: 116, label: 'API' },
    { x: 168, label: 'SVC' },
    { x: 220, label: 'JOB' }
  ];
  return (
    <svg viewBox="0 0 260 150" className="portal-art" aria-hidden="true">
      {/* Client tier */}
      <rect x="10" y="18" width="46" height="26" rx="6" fill="var(--blue)" fillOpacity="0.1" stroke="var(--blue)" strokeOpacity="0.5" strokeWidth="1.2" />
      <text x="33" y="31" textAnchor="middle" dominantBaseline="central" fill="var(--blue)" fontSize="9" fontWeight="600">CLIENT</text>

      {/* Load balancer */}
      <rect x="10" y="62" width="46" height="26" rx="6" fill="var(--blue)" fillOpacity="0.1" stroke="var(--blue)" strokeOpacity="0.5" strokeWidth="1.2" />
      <text x="33" y="75" textAnchor="middle" dominantBaseline="central" fill="var(--blue)" fontSize="9" fontWeight="600">LB</text>
      <line x1="33" y1="44" x2="33" y2="62" stroke="var(--blue)" strokeOpacity="0.45" strokeWidth="1.2" />

      {/* Fan-out to services */}
      {services.map((service) => (
        <g key={service.label}>
          <path
            d={`M 56,75 C 86,75 86,${service.x === 116 ? 36 : service.x === 168 ? 75 : 114} ${service.x - 22},${service.x === 116 ? 36 : service.x === 168 ? 75 : 114}`}
            stroke="var(--blue)" strokeOpacity="0.35" strokeWidth="1.2" fill="none"
          />
        </g>
      ))}
      {[36, 75, 114].map((y, i) => (
        <g key={y}>
          <rect x={94} y={y - 13} width="44" height="26" rx="6" fill="var(--blue)" fillOpacity="0.14" stroke="var(--blue)" strokeOpacity="0.55" strokeWidth="1.2" />
          <text x={116} y={y} textAnchor="middle" dominantBaseline="central" fill="var(--blue)" fontSize="9" fontWeight="600">
            {services[i].label}
          </text>
        </g>
      ))}

      {/* Datastore cylinder */}
      <g transform="translate(178, 46)">
        <ellipse cx="26" cy="8" rx="26" ry="8" fill="var(--blue)" fillOpacity="0.18" stroke="var(--blue)" strokeOpacity="0.55" strokeWidth="1.2" />
        <path d="M 0,8 L 0,44 A 26,8 0 0 0 52,44 L 52,8" fill="var(--blue)" fillOpacity="0.08" stroke="var(--blue)" strokeOpacity="0.55" strokeWidth="1.2" />
        <ellipse cx="26" cy="26" rx="26" ry="8" fill="none" stroke="var(--blue)" strokeOpacity="0.28" strokeWidth="1" />
      </g>
      {[36, 75, 114].map((y) => (
        <line key={y} x1="138" y1={y} x2="178" y2="62" stroke="var(--blue)" strokeOpacity="0.3" strokeWidth="1.2" strokeDasharray="3 2" />
      ))}
      <text x="204" y="112" textAnchor="middle" fill="var(--blue)" fontSize="9" fontWeight="600" opacity="0.85">REPLICAS</text>
    </svg>
  );
}

/* ── Page ───────────────────────────────────────────────────── */

const PORTALS = [
  {
    id: 'dsa',
    route: 'dsa-home',
    eyebrow: 'Track 01',
    title: 'Data Structures & Algorithms',
    blurb: 'Log every problem you solve, tag it by pattern, and let spaced-repetition reminders drag you back before you forget it.',
    bullets: ['Problem board with tags & tips', 'Spaced revision at 3 / 7 / 15 days', 'Per-topic notes and progress'],
    Art: DsaArtwork
  },
  {
    id: 'sd',
    route: 'sd-home',
    eyebrow: 'Track 02',
    title: 'System Design',
    blurb: 'Work through the concepts that hold real systems up, then rehearse full designs against the seven-pass interview framework.',
    bullets: ['34 concepts across 7 categories', 'Case studies with a design checklist', 'Notes tied to each concept'],
    Art: SystemDesignArtwork
  }
];

export default function LandingPage({ theme, onToggleTheme, onNavigate }) {
  const [quoteIndex, setQuoteIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setQuoteIndex((prev) => (prev + 1) % QUOTES.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="landing-container">
      <header className="landing-header">
        <div className="landing-logo">
          <Icon name="layers" size={28} className="logo-icon" />
          <span className="logo-text">Prep<strong>Deck</strong></span>
        </div>
        <div className="landing-header-actions">
          <ThemeToggle theme={theme} onToggleTheme={onToggleTheme} />
          <button className="primary-button" type="button" onClick={() => onNavigate('login')}>
            Sign In
          </button>
        </div>
      </header>

      <section className="landing-hero">
        <p className="eyebrow">Two tracks. One habit.</p>
        <h1 className="landing-title">
          Prepare for the <span className="accent-green">algorithm</span> round
          <br />and the <span className="accent-blue">design</span> round.
        </h1>
        <p className="landing-subtitle">
          A private workspace for interview prep. Everything you write is stored in plain
          JSON files on this machine — no accounts, no cloud, no one else reading it.
        </p>
      </section>

      <main className="portal-grid">
        {PORTALS.map(({ id, route, eyebrow, title, blurb, bullets, Art }) => (
          <button
            key={id}
            type="button"
            className={`portal-card portal-${id}`}
            onClick={() => onNavigate(route)}
          >
            <div className="portal-art-frame">
              <Art />
            </div>
            <div className="portal-body">
              <p className="portal-eyebrow">{eyebrow}</p>
              <h2 className="portal-title">{title}</h2>
              <p className="portal-blurb">{blurb}</p>
              <ul className="portal-bullets">
                {bullets.map((bullet) => (
                  <li key={bullet}>
                    <Icon name="check" size={14} strokeWidth={3} />
                    <span>{bullet}</span>
                  </li>
                ))}
              </ul>
              <span className="portal-cta">
                Enter track
                <Icon name="arrowRight" size={17} className="portal-cta-arrow" />
              </span>
            </div>
          </button>
        ))}
      </main>

      <div className="quote-ticker" aria-live="polite">
        <Icon name="zap" size={15} className="quote-icon" />
        <p key={quoteIndex} className="quote-text">{QUOTES[quoteIndex]}</p>
      </div>
    </div>
  );
}
