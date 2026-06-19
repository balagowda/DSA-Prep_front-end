import React, { useState, useEffect } from 'react';

const CODING_QUOTES = [
  "\"First, solve the problem. Then, write the code.\" – John Johnson",
  "\"The most damaging phrase in the language is: It's always been done this way.\" – Grace Hopper",
  "\"Talk is cheap. Show me the code.\" – Linus Torvalds",
  "\"Computers are good at following instructions, but not at reading your mind.\" – Donald Knuth",
  "\"Complexity is your enemy. Any fool can make something complicated. It is hard to keep things simple.\" – Richard Branson",
  "\"Algorithms + Data Structures = Programs.\" – Niklaus Wirth"
];

export default function LandingPage({ 
  theme, 
  onToggleTheme, 
  onNavigate 
}) {
  const [quoteIndex, setQuoteIndex] = useState(0);

  // Auto-rotating quotes
  useEffect(() => {
    const timer = setInterval(() => {
      setQuoteIndex((prev) => (prev + 1) % CODING_QUOTES.length);
    }, 4500);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="landing-container">
      {/* Landing Header */}
      <header className="landing-header">
        <div className="landing-logo">
          <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="var(--green)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="logo-icon">
            <polygon points="12 2 2 7 12 12 22 7 12 2"></polygon>
            <polyline points="2 17 12 22 22 17"></polyline>
            <polyline points="2 12 12 17 22 12"></polyline>
          </svg>
          <span className="logo-text">DSA <strong style={{ color: 'var(--green)' }}>Prep</strong></span>
        </div>

        <div className="landing-header-actions">
          {/* Theme Toggle */}
          <button 
            className="theme-toggle-btn" 
            type="button" 
            aria-label="Toggle theme" 
            title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            onClick={onToggleTheme}
          >
            {theme === 'dark' ? (
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="theme-icon">
                <circle cx="12" cy="12" r="5"></circle>
                <line x1="12" y1="1" x2="12" y2="3"></line>
                <line x1="12" y1="21" x2="12" y2="23"></line>
                <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line>
                <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line>
                <line x1="1" y1="12" x2="3" y2="12"></line>
                <line x1="21" y1="12" x2="23" y2="12"></line>
                <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line>
                <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="theme-icon">
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>
              </svg>
            )}
          </button>

          <button 
            type="button" 
            className="ghost-button auth-nav-btn"
            onClick={() => onNavigate('login')}
          >
            Login
          </button>
          
          <button 
            type="button" 
            className="primary-button auth-nav-btn"
            onClick={() => onNavigate('signup')}
          >
            Sign Up
          </button>
        </div>
      </header>

      {/* Quote Marquee Strip */}
      <section className="quotes-ticker-strip">
        <div className="quotes-ticker-inner">
          <span className="ticker-label">Inspiration:</span>
          <span className="ticker-text">{CODING_QUOTES[quoteIndex]}</span>
        </div>
      </section>

      {/* Hero Section */}
      <main className="landing-hero-section">
        <div className="hero-content">
          <p className="eyebrow">Level Up Your Thinking</p>
          <h1 className="hero-title">
            Algorithmic Mastery, <br />
            <span className="highlight-gradient">Engineered for Success.</span>
          </h1>
          <p className="hero-subtitle">
            DSA Prep combines active coding tracking, custom spaced repetition alerts, and segmented topic insights to skyrocket your technical interview confidence.
          </p>

          <div className="hero-cta-group">
            <button 
              type="button" 
              className="primary-button hero-cta-btn"
              onClick={() => onNavigate('signup')}
            >
              Get Started Free
            </button>
            <button 
              type="button" 
              className="ghost-button hero-cta-btn secondary"
              onClick={() => onNavigate('login')}
            >
              Sign In to Your Workspace
            </button>
          </div>
        </div>

        {/* 3D Floating SVG Art Card */}
        <div className="hero-visual-3d-wrapper">
          <div className="visual-3d-card">
            <svg viewBox="0 0 400 400" width="100%" height="100%" fill="none" className="interactive-3d-svg">
              <defs>
                <linearGradient id="svgGrad1" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="var(--green)" stopOpacity="0.35" />
                  <stop offset="100%" stopColor="var(--blue)" stopOpacity="0.1" />
                </linearGradient>
                <linearGradient id="svgGrad2" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="var(--blue)" stopOpacity="0.5" />
                  <stop offset="100%" stopColor="#00d2ff" stopOpacity="0.15" />
                </linearGradient>
                <filter id="cardGlow">
                  <feGaussianBlur stdDeviation="3" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              {/* Static Grid Lines background — no animation */}
              <path d="M 50,0 L 50,400 M 100,0 L 100,400 M 150,0 L 150,400 M 200,0 L 200,400 M 250,0 L 250,400 M 300,0 L 300,400 M 350,0 L 350,400" stroke="var(--line)" strokeWidth="0.5" />
              <path d="M 0,50 L 400,50 M 0,100 L 400,100 M 0,150 L 400,150 M 0,200 L 400,200 M 0,250 L 400,250 M 0,300 L 400,300 M 0,350 L 400,350" stroke="var(--line)" strokeWidth="0.5" />

              {/* ── Base Plate — outer g positions, inner g animates ── */}
              <g transform="translate(60, 80)">
                <g className="float-element base-plate">
                  <rect width="280" height="240" rx="16" fill="url(#svgGrad1)" stroke="var(--line-strong)" strokeWidth="1.5" />
                </g>
              </g>

              {/* ── Card 1: Reminder alert ── outer g positions, inner g animates ── */}
              <g transform="translate(90, 110)">
                <g className="float-element card-reminder">
                  <rect width="220" height="62" rx="10" fill="var(--panel-2)" stroke="var(--danger)" strokeWidth="1.5" />
                  {/* Red dot glow ring */}
                  <circle cx="30" cy="31" r="12" fill="var(--danger)" opacity="0.15" />
                  <circle cx="30" cy="31" r="5" fill="var(--danger)" />
                  <text x="58" y="27" fill="var(--text-strong)" fontSize="11.5" fontWeight="700" fontFamily="Inter, sans-serif">Review: Two Sum</text>
                  <text x="58" y="44" fill="var(--danger)" fontSize="9" fontWeight="800" fontFamily="Inter, sans-serif">OVERDUE · 3 days elapsed</text>
                  {/* Tag pill */}
                  <rect x="58" y="49" width="44" height="9" rx="4" fill="var(--danger)" opacity="0.18" />
                  <text x="80" y="57" fill="var(--danger)" fontSize="7" fontWeight="800" textAnchor="middle" fontFamily="Inter, sans-serif">ARRAY</text>
                </g>
              </g>

              {/* ── Card 2: Solved map donut ── */}
              <g transform="translate(115, 195)">
                <g className="float-element card-analytics">
                  <rect width="185" height="92" rx="10" fill="var(--panel-3)" stroke="var(--line-strong)" strokeWidth="1.5" />
                  {/* Donut ring track */}
                  <circle cx="46" cy="46" r="29" stroke="var(--line)" strokeWidth="9" />
                  {/* Donut progress arc ≈ 75% */}
                  <circle cx="46" cy="46" r="29" stroke="var(--green)" strokeWidth="9"
                    strokeDasharray="182" strokeDashoffset="46"
                    strokeLinecap="round"
                    transform="rotate(-90 46 46)"
                  />
                  <text x="46" y="50" fill="var(--green)" fontSize="11" fontWeight="900" textAnchor="middle" fontFamily="Inter, sans-serif">75%</text>
                  <text x="96" y="36" fill="var(--text-strong)" fontSize="11" fontWeight="800" fontFamily="Inter, sans-serif">Solved Map</text>
                  <text x="96" y="52" fill="var(--muted)" fontSize="9" fontFamily="Inter, sans-serif">Array · 75% done</text>
                  <text x="96" y="68" fill="var(--blue)" fontSize="9" fontWeight="700" fontFamily="Inter, sans-serif">Leveling up! 🚀</text>
                </g>
              </g>

              {/* ── Card 3: Streak badge ── */}
              <g transform="translate(220, 118)">
                <g className="float-element card-streak">
                  <rect width="110" height="52" rx="10" fill="var(--panel-2)" stroke="var(--yellow)" strokeWidth="1.5" opacity="0.92" />
                  <text x="55" y="22" fill="var(--yellow)" fontSize="18" textAnchor="middle" fontFamily="Inter, sans-serif">🔥</text>
                  <text x="55" y="38" fill="var(--text-strong)" fontSize="9.5" fontWeight="800" textAnchor="middle" fontFamily="Inter, sans-serif">12-Day Streak!</text>
                  <text x="55" y="49" fill="var(--muted)" fontSize="7.5" textAnchor="middle" fontFamily="Inter, sans-serif">Keep it going</text>
                </g>
              </g>
            </svg>
          </div>
        </div>
      </main>

      {/* Value Proposition Grid */}
      <section className="landing-features-grid">
        <div className="feature-card">
          <div className="feature-icon-box">
            <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="var(--green)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path>
            </svg>
          </div>
          <h3>Spaced Repetition</h3>
          <p>Set personalized timers to prompt re-solving algorithms on target dates (3rd, 7th, or 15th day), building long-term cognitive patterns.</p>
        </div>

        <div className="feature-card">
          <div className="feature-icon-box">
            <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="var(--green)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10"></circle>
              <polyline points="12 6 12 12 16 14"></polyline>
            </svg>
          </div>
          <h3>Structured Coding Tips</h3>
          <p>Store individual explanations and mental tricks mapped per topic tag, allowing you to instantly remember optimizations.</p>
        </div>

        <div className="feature-card">
          <div className="feature-icon-box">
            <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="var(--green)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21.21 15.89A10 10 0 1 1 8 2.83"></path>
              <path d="M22 12A10 10 0 0 0 12 2v10z"></path>
            </svg>
          </div>
          <h3>Vibrant Solved Metrics</h3>
          <p>Visualize progress with beautiful analytics, highlighting topic split counts, and progress tracking bars.</p>
        </div>
      </section>
    </div>
  );
}
