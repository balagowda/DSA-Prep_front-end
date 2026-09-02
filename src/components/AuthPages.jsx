import { useState } from 'react';
import * as api from '../utils/api';
import Icon from './shared/Icon';
import ThemeToggle from './shared/ThemeToggle';

/**
 * Sign-in only. This is a single-user personal app: the account is created by
 * the server on first run and changed from the Profile page, so there is no
 * registration flow to reach.
 */
export default function LoginPage({ theme, onToggleTheme, onNavigate, onSignedIn }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    if (!username.trim() || !password) {
      setError('Enter both your username and password.');
      return;
    }

    setIsLoading(true);
    try {
      const result = await api.login({ username: username.trim(), password });
      api.setToken(result.token);
      onSignedIn(result.user);
    } catch (err) {
      setError(err.message || 'Sign in failed.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <header className="auth-header">
        <button className="back-home-link" type="button" onClick={() => onNavigate('landing')}>
          <Icon name="arrowLeft" size={16} className="back-arrow" />
          <span>Back to Home</span>
        </button>
        <ThemeToggle theme={theme} onToggleTheme={onToggleTheme} />
      </header>

      <main className="auth-main">
        <section className="auth-card">
          <div className="auth-card-head">
            <div className="auth-lock-badge">
              <Icon name="layers" size={22} />
            </div>
            <h1>Welcome back</h1>
            <p className="auth-sub">Sign in to your local workspace.</p>
          </div>

          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            <div className="float-field">
              <input
                id="username"
                type="text"
                placeholder=" "
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                autoComplete="username"
                autoFocus
              />
              <label htmlFor="username">Username</label>
            </div>

            <div className="float-field">
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                placeholder=" "
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete="current-password"
              />
              <label htmlFor="password">Password</label>
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword((shown) => !shown)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>

            {error && (
              <p className="auth-error" role="alert">
                <Icon name="bell" size={14} />
                <span>{error}</span>
              </p>
            )}

            <button type="submit" className="primary-button auth-submit" disabled={isLoading}>
              {isLoading ? <span className="spinner" aria-label="Signing in" /> : 'Sign In'}
            </button>
          </form>

          <p className="auth-footnote">
            Single-user workspace. Set your credentials with
            <code>npm run set-password</code>.
          </p>
        </section>
      </main>
    </div>
  );
}
