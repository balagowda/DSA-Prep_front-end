import React from 'react';
import AppFooter from './AppFooter';

const CODING_TIPS = [
  {
    num: '01',
    title: 'Draw & Trace Pointers',
    desc: 'Map structures on paper before coding. Draw pointer shifts at each iteration to catch bugs early.',
  },
  {
    num: '02',
    title: 'Address Edge Cases First',
    desc: 'Empty arrays, single elements, duplicates, negatives — think boundary conditions before any logic.',
  },
  {
    num: '03',
    title: 'Audit Time & Space',
    desc: 'Can you trade space for time? HashMaps cut O(N²) to O(N). Always calculate big-O before writing.',
  },
  {
    num: '04',
    title: 'Modularise Helper Logic',
    desc: 'Isolate traversals, reversals, and bounds checks into helpers. Cleaner code, faster bug isolation.',
  },
];

const PLATFORM_INSPIRATIONS = [
  {
    platform: 'LeetCode',
    quote: 'A playground for your technical mindset.',
    detail: 'Mastering Sliding Window, Fast/Slow Pointers, and DFS patterns lets you tackle unknown problems with confidence.',
  },
  {
    platform: 'Codeforces',
    quote: 'Competitive coding builds raw algorithmic speed.',
    detail: 'Strict time limits force you to perfect mathematical insights, bitwise tricks, and greedy optimizations.',
  },
  {
    platform: 'GeeksforGeeks',
    quote: 'Deep foundations build solid systems.',
    detail: 'Understanding memory allocation, hash collision resolution, and tree balancing makes you a better engineer.',
  },
];

/* ── SVG Track constants ── */
// ViewBox: 0 0 76 620 for both halves
// 4 tip slots → each 155px, centers at 77.5≈78 | 232.5≈233 | 387.5≈388 | 542.5≈543
// 3 insight slots → each ~207px, centers at 103 | 310 | 517

const WAVY_NODES = [
  { x: 60, y: 78 },   // peak right — slot 1 center
  { x: 16, y: 233 },  // valley left — slot 2 center
  { x: 60, y: 388 },  // peak right — slot 3 center
  { x: 16, y: 543 },  // valley left — slot 4 center
];

const STRAIGHT_NODES = [103, 310, 517];

// Rails are ±4px from center-line. Cubic bezier through the 4 node x-coords.
const WAVY_LEFT_RAIL =
  'M 34,0 C 34,35 56,48 56,78 C 56,115 12,195 12,233 C 12,273 56,350 56,388 C 56,428 12,505 12,543 C 12,578 34,605 34,620';
const WAVY_RIGHT_RAIL =
  'M 42,0 C 42,35 64,48 64,78 C 64,115 20,195 20,233 C 20,273 64,350 64,388 C 64,428 20,505 20,543 C 20,578 42,605 42,620';

// Sleeper y positions for the straight track (skip node y-values ±10)
const SLEEPER_YS = [20,50,80,135,165,195,225,260,285,340,370,400,430,460,490,548,578,608];

function ThemeToggle({ theme, onToggleTheme }) {
  return (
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
  );
}

export default function WelcomePage({ user, theme, onToggleTheme, onNavigate }) {
  const [isDropdownOpen, setIsDropdownOpen] = React.useState(false);
  const dropdownRef = React.useRef(null);

  React.useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    }
    if (isDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isDropdownOpen]);

  const handleLogout = () => {
    localStorage.removeItem('dsa-prep-user');
    onNavigate('landing');
  };

  const displayUser = user || { name: 'Coder', email: '' };

  return (
    <div className="welcome-container">
      {/* ── Header ── */}
      <header className="welcome-header">
        <div className="welcome-user-info">
          {displayUser.profilePic ? (
            <img src={displayUser.profilePic} alt={displayUser.name} className="welcome-avatar-static" />
          ) : (
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="var(--green)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
              <circle cx="12" cy="7" r="4"></circle>
            </svg>
          )}
          <span className="user-welcome-text">
            Welcome, <strong style={{ color: 'var(--green)' }}>{displayUser.name}</strong>!
          </span>
        </div>
        <div className="welcome-header-actions">
          <ThemeToggle theme={theme} onToggleTheme={onToggleTheme} />
          
          <div className="profile-dropdown-container" ref={dropdownRef}>
            <button 
              type="button" 
              className="profile-trigger-btn" 
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              aria-expanded={isDropdownOpen}
              aria-label="User profile menu"
            >
              {displayUser.profilePic ? (
                <img src={displayUser.profilePic} alt={displayUser.name} className="header-profile-avatar" />
              ) : (
                <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                  <circle cx="12" cy="7" r="4"></circle>
                </svg>
              )}
            </button>
            {isDropdownOpen && (
              <div className="profile-dropdown-menu">
                <div className="dropdown-user-details">
                  <span className="dropdown-username">{displayUser.name}</span>
                  {displayUser.email && <span className="dropdown-email">{displayUser.email}</span>}
                </div>
                <hr className="dropdown-divider" />
                <button 
                  type="button" 
                  className="dropdown-item" 
                  onClick={() => {
                    setIsDropdownOpen(false);
                    onNavigate('profile');
                  }}
                >
                  <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="dropdown-icon">
                    <path d="M12 20h9"></path>
                    <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path>
                  </svg>
                  <span>Edit Profile</span>
                </button>
                <button 
                  type="button" 
                  className="dropdown-item logout-dropdown-item" 
                  onClick={() => {
                    setIsDropdownOpen(false);
                    handleLogout();
                  }}
                >
                  <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="dropdown-icon">
                    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
                    <polyline points="16 17 21 12 16 7"></polyline>
                    <line x1="21" y1="12" x2="9" y2="12"></line>
                  </svg>
                  <span>Sign Out</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* ── Hero ── */}
      <section className="welcome-hero">
        <p className="eyebrow">Ready to master algorithmic thinking?</p>
        <h1 className="welcome-title">Your Algorithmic Launchpad</h1>
        <p className="welcome-subtitle">
          Consistency separates coding from engineering. Explore professional tips, platform insights,
          and track your practice with precision.
        </p>
        <div className="solve-now-wrapper">
          <button type="button" className="primary-button solve-now-btn" onClick={() => onNavigate('tracker')}>
            <span>Solve Now</span>
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="btn-arrow">
              <line x1="5" y1="12" x2="19" y2="12"></line>
              <polyline points="12 5 19 12 12 19"></polyline>
            </svg>
          </button>
        </div>
      </section>

      {/* ── Your Notes Section ── */}
      <section className="welcome-notes-section">
        <div className="section-header-centered">
          <p className="eyebrow">Organize your learnings</p>
          <h2 className="notes-section-title">Your Notes</h2>
          <p className="notes-section-subtitle">
            Review your custom reminders, templates, and coding journals. Click a deck to browse and manage notes.
          </p>
        </div>

        <div className="notes-decks-grid">
          {/* Note Deck 1 */}
          <div className="note-deck" onClick={() => onNavigate('notes')} role="button" tabIndex={0}>
            <div className="note-cards-container">
              <div className="note-card back-left">
                <div className="note-lines-placeholder">
                  <div className="note-line"></div>
                  <div className="note-line"></div>
                  <div className="note-line"></div>
                </div>
              </div>
              <div className="note-card back-right">
                <div className="note-lines-placeholder">
                  <div className="note-line"></div>
                  <div className="note-line"></div>
                  <div className="note-line"></div>
                </div>
              </div>
              <div className="note-card front">
                <div className="note-card-badge tag-dp">DP</div>
                <h4>Dynamic Programming</h4>
                <p>Recurrence relations, memoization tables, and decision trees.</p>
                <span className="note-click-action">Open Notes ➜</span>
              </div>
            </div>
          </div>

          {/* Note Deck 2 */}
          <div className="note-deck" onClick={() => onNavigate('notes')} role="button" tabIndex={0}>
            <div className="note-cards-container">
              <div className="note-card back-left">
                <div className="note-lines-placeholder">
                  <div className="note-line"></div>
                  <div className="note-line"></div>
                  <div className="note-line"></div>
                </div>
              </div>
              <div className="note-card back-right">
                <div className="note-lines-placeholder">
                  <div className="note-line"></div>
                  <div className="note-line"></div>
                  <div className="note-line"></div>
                </div>
              </div>
              <div className="note-card front">
                <div className="note-card-badge tag-graph">Graph</div>
                <h4>Graph Algorithms</h4>
                <p>BFS/DFS traversals, topological sort, and tree invariants.</p>
                <span className="note-click-action">Open Notes ➜</span>
              </div>
            </div>
          </div>

          {/* Note Deck 3 */}
          <div className="note-deck" onClick={() => onNavigate('notes')} role="button" tabIndex={0}>
            <div className="note-cards-container">
              <div className="note-card back-left">
                <div className="note-lines-placeholder">
                  <div className="note-line"></div>
                  <div className="note-line"></div>
                  <div className="note-line"></div>
                </div>
              </div>
              <div className="note-card back-right">
                <div className="note-lines-placeholder">
                  <div className="note-line"></div>
                  <div className="note-line"></div>
                  <div className="note-line"></div>
                </div>
              </div>
              <div className="note-card front">
                <div className="note-card-badge tag-ds">Basics</div>
                <h4>Complexity & DS</h4>
                <p>Time & space complexities, hash maps, and pointer cheat sheets.</p>
                <span className="note-click-action">Open Notes ➜</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Railway Track Layout ── */}
      <main className="welcome-track-layout">

        {/* ════ LEFT HALF — Wavy track + Pro Coding Tips ════ */}
        <div className="track-half-wrapper">
          <div className="track-section-header">
            <span className="track-badge track-badge-green">Tips</span>
            <h2 className="track-section-title">Pro Coding Tips</h2>
          </div>

          <div className="wavy-track-half">
            {/* Wavy Railway SVG */}
            <svg
              viewBox="0 0 76 620"
              width="76"
              height="620"
              fill="none"
              className="track-svg-strip"
              aria-hidden="true"
            >
              {/* Glow blur behind rails */}
              <path d={WAVY_LEFT_RAIL}  stroke="var(--green)" strokeWidth="5" opacity="0.08" />
              <path d={WAVY_RIGHT_RAIL} stroke="var(--green)" strokeWidth="5" opacity="0.08" />
              {/* Rail lines */}
              <path d={WAVY_LEFT_RAIL}  stroke="var(--green)" strokeWidth="1.5" opacity="0.5" />
              <path d={WAVY_RIGHT_RAIL} stroke="var(--green)" strokeWidth="1.5" opacity="0.5" />

              {/* Nodes */}
              {WAVY_NODES.map((node, i) => (
                <g key={i}>
                  {/* Dashed connector to card edge */}
                  <line
                    x1={node.x} y1={node.y} x2={76} y2={node.y}
                    stroke="var(--green)" strokeWidth="1"
                    strokeDasharray="3 2" opacity="0.35"
                  />
                  {/* Outer ambient halo — static */}
                  <circle
                    cx={node.x} cy={node.y} r="15"
                    fill="var(--green)" opacity="0.07"
                  />
                  {/* Mid ring */}
                  <circle
                    cx={node.x} cy={node.y} r="9"
                    fill="none" stroke="var(--green)" strokeWidth="1.5" opacity="0.35"
                  />
                  {/* Solid core */}
                  <circle cx={node.x} cy={node.y} r="5" fill="var(--green)" opacity="0.92" />
                  {/* Specular shine */}
                  <circle cx={node.x - 1.5} cy={node.y - 1.5} r="1.8" fill="white" opacity="0.75" />
                </g>
              ))}
            </svg>

            {/* Tip Cards column — 4 equal slots matching node y-positions */}
            <div className="track-cards-column">
              {CODING_TIPS.map((tip, i) => (
                <div key={i} className="track-card-slot">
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

        {/* ════ RIGHT HALF — Straight track + Platform Insights ════ */}
        <div className="track-half-wrapper">
          <div className="track-section-header">
            <span className="track-badge track-badge-blue">Insights</span>
            <h2 className="track-section-title">Platform Insights</h2>
          </div>

          <div className="straight-track-half">
            {/* Straight Railway SVG */}
            <svg
              viewBox="0 0 76 620"
              width="76"
              height="620"
              fill="none"
              className="track-svg-strip"
              aria-hidden="true"
            >
              {/* Glow behind rails */}
              <line x1="34" y1="0" x2="34" y2="620" stroke="var(--blue)" strokeWidth="5" opacity="0.08" />
              <line x1="42" y1="0" x2="42" y2="620" stroke="var(--blue)" strokeWidth="5" opacity="0.08" />
              {/* Rail lines */}
              <line x1="34" y1="0" x2="34" y2="620" stroke="var(--blue)" strokeWidth="1.5" opacity="0.5" />
              <line x1="42" y1="0" x2="42" y2="620" stroke="var(--blue)" strokeWidth="1.5" opacity="0.5" />

              {/* Railway sleepers / ties */}
              {SLEEPER_YS.map((y) => (
                <line
                  key={y}
                  x1="26" y1={y} x2="50" y2={y}
                  stroke="var(--blue)" strokeWidth="2"
                  opacity="0.2" strokeLinecap="round"
                />
              ))}

              {/* Nodes */}
              {STRAIGHT_NODES.map((y, i) => (
                <g key={i}>
                  {/* Dashed connector to card edge */}
                  <line
                    x1="42" y1={y} x2="76" y2={y}
                    stroke="var(--blue)" strokeWidth="1"
                    strokeDasharray="3 2" opacity="0.4"
                  />
                  {/* Outer ambient halo — static */}
                  <circle
                    cx="38" cy={y} r="16"
                    fill="var(--blue)" opacity="0.07"
                  />
                  {/* Mid ring */}
                  <circle
                    cx="38" cy={y} r="10"
                    fill="none" stroke="var(--blue)" strokeWidth="1.5" opacity="0.4"
                  />
                  {/* Core dot */}
                  <circle
                    cx="38" cy={y} r="5.5"
                    fill="var(--blue)" opacity="0.92"
                  />
                  {/* Specular shine */}
                  <circle cx="36.5" cy={y - 1.5} r="1.8" fill="white" opacity="0.75" />
                </g>
              ))}
            </svg>

            {/* Insight Cards column — 3 equal slots matching node y-positions */}
            <div className="track-cards-column insight-col">
              {PLATFORM_INSPIRATIONS.map((item, i) => (
                <div key={i} className="track-card-slot">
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
