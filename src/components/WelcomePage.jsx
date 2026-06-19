import React from 'react';
import AppFooter from './AppFooter';

const CODING_TIPS = [
  {
    title: "1. Draw Diagrams and Trace Pointers",
    desc: "Before writing a single line of code, map out the data structures (lists, trees, graphs) on paper or a whiteboard. Draw pointers and simulate how they shift at each iteration step."
  },
  {
    title: "2. Address Core Edge Cases First",
    desc: "Check constraints and think: what if the array is empty? What if it has only 1 element? Are there duplicate numbers? What if values are negative? Code defensively for these boundaries."
  },
  {
    title: "3. Perform Time & Space Complexity Audits",
    desc: "Mentally run through the big-O efficiency of your planned logic. Ask: Can we trade space for time (e.g. utilizing HashMaps / HashSets to speed up search from O(N^2) to O(N))?"
  },
  {
    title: "4. Modularise Your Helper Logics",
    desc: "Keep code clean by isolating independent tasks (like tree depth traversal, bounds check, list reversals) into helper methods. This aids bug isolation and readability."
  }
];

const PLATFORM_INSPIRATIONS = [
  {
    platform: "LeetCode",
    quote: "A playground for your technical mindset.",
    detail: "Hones fast pattern recognition. Mastering patterns like Sliding Window, Fast/Slow Pointers, and DFS allows you to tackle unfamiliar questions with confidence."
  },
  {
    platform: "Codeforces",
    quote: "Competitive coding builds raw algorithmic speed.",
    detail: "Forces you to design high-performance programs under strict time limits, perfecting mathematical insights and optimization tricks."
  },
  {
    platform: "GeeksforGeeks",
    quote: "Deep technical foundations build solid systems.",
    detail: "Provides the underlying architectural concepts. Understanding precisely how memory allocation or hash collision resolution behaves makes you a better software engineer."
  }
];

export default function WelcomePage({ 
  theme, 
  onToggleTheme, 
  onNavigate 
}) {
  // Load user name from localStorage
  const user = JSON.parse(localStorage.getItem('dsa-prep-user')) || { name: 'Coder' };

  const handleLogout = () => {
    localStorage.removeItem('dsa-prep-user');
    onNavigate('landing');
  };

  return (
    <div className="welcome-container">
      {/* Welcome Header */}
      <header className="welcome-header">
        <div className="welcome-user-info">
          <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="var(--green)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="user-avatar-icon">
            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
            <circle cx="12" cy="7" r="4"></circle>
          </svg>
          <span className="user-welcome-text">Welcome, <strong style={{ color: 'var(--green-2)' }}>{user.name}</strong>!</span>
        </div>

        <div className="welcome-header-actions">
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
            className="ghost-button logout-btn"
            onClick={handleLogout}
          >
            Sign Out
          </button>
        </div>
      </header>

      {/* Hero Welcome Message */}
      <section className="welcome-hero">
        <p className="eyebrow">Ready to master algorithmic thinking?</p>
        <h1 className="welcome-title">Your Algorithmic Launchpad</h1>
        <p className="welcome-subtitle">
          Consistency is the difference between coding and engineering. Explore professional tips, platform insights, and track your practice efficiently.
        </p>
        
        {/* Glow Action Button */}
        <div className="solve-now-wrapper">
          <button 
            type="button" 
            className="primary-button solve-now-btn"
            onClick={() => onNavigate('tracker')}
          >
            <span>Solve Now</span>
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="btn-arrow">
              <line x1="5" y1="12" x2="19" y2="12"></line>
              <polyline points="12 5 19 12 12 19"></polyline>
            </svg>
          </button>
        </div>
      </section>

      {/* Grid: Coding Tips & platform inspirations */}
      <main className="welcome-sections-grid">
        {/* Tips section */}
        <section className="tips-list-section">
          <h2>Pro Coding Tips</h2>
          <div className="tips-cards-container">
            {CODING_TIPS.map((tip, idx) => (
              <div key={idx} className="tip-card">
                <h4>{tip.title}</h4>
                <p>{tip.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Platform inspirations section */}
        <section className="inspirations-section">
          <h2>Platform Insights</h2>
          <div className="inspirations-container">
            {PLATFORM_INSPIRATIONS.map((item, idx) => (
              <div key={idx} className="inspiration-card">
                <div className="inspiration-header">
                  <span className="inspiration-platform-badge">{item.platform}</span>
                </div>
                <blockquote className="inspiration-quote">{item.quote}</blockquote>
                <p className="inspiration-detail">{item.detail}</p>
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* Footer (Welcome Dashboard displays footer) */}
      <AppFooter />
    </div>
  );
}
