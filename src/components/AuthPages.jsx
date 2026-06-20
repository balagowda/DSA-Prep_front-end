import React, { useState } from 'react';
import { signup, login, setToken } from '../utils/api';

export default function AuthPages({ 
  initialMode = 'login', 
  theme, 
  onToggleTheme, 
  onNavigate 
}) {
  const [mode, setMode] = useState(initialMode); // 'login' or 'signup'
  const [email, setEmail] = useState('');

  React.useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Validations
    if (!email || !password) {
      setError('Please fill in all fields.');
      return;
    }

    if (mode === 'signup' && !name) {
      setError('Please enter your name.');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setError('Please enter a valid email address.');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setIsLoading(true);
    try {
      let response;
      if (mode === 'signup') {
        response = await signup({ name, email, password });
      } else {
        response = await login({ email, password });
      }
      
      setToken(response.token);
      localStorage.setItem('dsa-prep-user', JSON.stringify(response.user));
      onNavigate('welcome');
    } catch (err) {
      setError(err.message || 'Authentication failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="auth-container">
      {/* Auth Header */}
      <header className="auth-header">
        <button 
          className="back-home-link" 
          type="button" 
          onClick={() => onNavigate('landing')}
        >
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="back-arrow">
            <line x1="19" y1="12" x2="5" y2="12"></line>
            <polyline points="12 19 5 12 12 5"></polyline>
          </svg>
          <span>Back to Home</span>
        </button>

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
      </header>

      {/* Auth Card */}
      <main className="auth-card-wrapper">
        <div className="auth-card">
          <div className="auth-card-header">
            <div className="auth-logo">
              <svg viewBox="0 0 24 24" width="36" height="36" fill="none" stroke="var(--green)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polygon points="12 2 2 7 12 12 22 7 12 2"></polygon>
                <polyline points="2 17 12 22 22 17"></polyline>
              </svg>
            </div>
            <h2>{mode === 'login' ? 'Welcome Back' : 'Create Account'}</h2>
            <p className="auth-subtitle">
              {mode === 'login' 
                ? 'Sign in to access your custom DSA trackers' 
                : 'Start tracking and solving algorithmic puzzles'}
            </p>
          </div>

          <form className="auth-form" onSubmit={handleSubmit}>
            {error && (
              <div className="auth-error-message" role="alert">
                <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10"></circle>
                  <line x1="12" y1="8" x2="12" y2="12"></line>
                  <line x1="12" y1="16" x2="12.01" y2="16"></line>
                </svg>
                <span>{error}</span>
              </div>
            )}

            {mode === 'signup' && (
              <div className="auth-input-group">
                <input 
                  type="text" 
                  id="authName"
                  placeholder=" " 
                  autoComplete="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required 
                />
                <label htmlFor="authName">Full Name</label>
              </div>
            )}

            <div className="auth-input-group">
              <input 
                type="email" 
                id="authEmail"
                placeholder=" " 
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required 
              />
              <label htmlFor="authEmail">Email Address</label>
            </div>

            <div className="auth-input-group password-group">
              <input 
                type={showPassword ? "text" : "password"} 
                id="authPassword"
                placeholder=" " 
                autoComplete={mode === 'login' ? "current-password" : "new-password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required 
              />
              <label htmlFor="authPassword">Password</label>
              
              <button 
                type="button" 
                className="password-toggle-btn"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? (
                  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path>
                    <line x1="1" y1="1" x2="23" y2="23"></line>
                  </svg>
                ) : (
                  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                    <circle cx="12" cy="12" r="3"></circle>
                  </svg>
                )}
              </button>
            </div>

            <button 
              type="submit" 
              className="primary-button auth-submit-btn"
              disabled={isLoading}
            >
              {isLoading ? (
                <div className="auth-spinner" aria-hidden="true" />
              ) : (
                mode === 'login' ? 'Log In' : 'Sign Up'
              )}
            </button>
          </form>

          <div className="auth-footer-toggle">
            <span>
              {mode === 'login' ? "Don't have an account?" : "Already have an account?"}
            </span>
            <button 
              type="button" 
              className="toggle-auth-mode-btn"
              onClick={() => {
                const nextMode = mode === 'login' ? 'signup' : 'login';
                setMode(nextMode);
                onNavigate(nextMode);
                setError('');
                setEmail('');
                setPassword('');
                setName('');
              }}
            >
              {mode === 'login' ? 'Sign Up' : 'Log In'}
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
