import React from 'react';

export default function AppFooter() {
  return (
    <footer className="app-footer">
      <div className="footer-content">
        <p className="footer-copyright">
          &copy; {new Date().getFullYear()} DSA Prep. All Rights Reversed.
        </p>
        <div className="footer-links">
          <span>Clean Code</span>
          <span className="footer-divider">&bull;</span>
          <span>Structured Thinking</span>
          <span className="footer-divider">&bull;</span>
          <span>Spaced Repetition</span>
        </div>
      </div>
    </footer>
  );
}
