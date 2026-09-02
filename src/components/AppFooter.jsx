
export default function AppFooter() {
  return (
    <footer className="app-footer">
      <div className="footer-content">
        <p className="footer-copyright">
          &copy; {new Date().getFullYear()} PrepDeck &middot; a local workspace, on this machine only.
        </p>
        <div className="footer-links">
          <span>Clean Code</span>
          <span className="footer-divider">&bull;</span>
          <span>Structured Thinking</span>
          <span className="footer-divider">&bull;</span>
          <span>Spaced Repetition</span>
          <span className="footer-divider">&bull;</span>
          <span>System Design</span>
        </div>
      </div>
    </footer>
  );
}
