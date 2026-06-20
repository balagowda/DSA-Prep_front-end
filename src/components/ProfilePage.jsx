import React, { useState, useRef, useEffect } from 'react';
import * as api from '../utils/api';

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

export default function ProfilePage({ user, onUserUpdate, theme, onToggleTheme, onNavigate }) {
  const displayUser = user || { name: 'Coder', email: '', role: '', bio: '', password: 'password123', profilePic: '' };

  const [name, setName] = useState(displayUser.name || '');
  const [email, setEmail] = useState(displayUser.email || '');
  const [role, setRole] = useState(displayUser.role || '');
  const [bio, setBio] = useState(displayUser.bio || '');
  const [profilePic, setProfilePic] = useState(displayUser.profilePic || '');

  // Password update states
  const [isPasswordFormOpen, setIsPasswordFormOpen] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Status flags
  const [profileSuccess, setProfileSuccess] = useState('');
  const [profileError, setProfileError] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState('');
  const [passwordError, setPasswordError] = useState('');

  const fileInputRef = useRef(null);

  const handleAvatarClick = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        setProfileError('Image size should be less than 2MB.');
        setTimeout(() => setProfileError(''), 4000);
        return;
      }

      const reader = new FileReader();
      reader.onload = async (event) => {
        const base64Data = event.target.result;
        setProfilePic(base64Data);
        // Automatically save image change
        try {
          const updated = await api.updateProfile({
            name,
            email,
            role,
            bio,
            profilePic: base64Data
          });
          localStorage.setItem('dsa-prep-user', JSON.stringify(updated));
          onUserUpdate(updated);
          setProfileSuccess('Profile picture updated!');
          setTimeout(() => setProfileSuccess(''), 3000);
        } catch (err) {
          setProfileError(err.message || 'Failed to update profile picture');
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setProfileSuccess('');
    setProfileError('');

    if (!name.trim()) {
      setProfileError('Display Name is required.');
      return;
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setProfileError('Please enter a valid email address.');
      return;
    }

    try {
      const updated = await api.updateProfile({
        name,
        email,
        role,
        bio,
        profilePic
      });

      localStorage.setItem('dsa-prep-user', JSON.stringify(updated));
      onUserUpdate(updated);

      setProfileSuccess('Profile details saved successfully!');
      setTimeout(() => setProfileSuccess(''), 3000);
    } catch (err) {
      setProfileError(err.message || 'Failed to update profile');
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setPasswordSuccess('');
    setPasswordError('');

    if (newPassword.length < 6) {
      setPasswordError('New password must be at least 6 characters.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordError('New passwords do not match.');
      return;
    }

    try {
      await api.updatePassword({
        currentPassword,
        newPassword
      });

      setPasswordSuccess('Password updated successfully!');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      
      setTimeout(() => {
        setPasswordSuccess('');
        setIsPasswordFormOpen(false);
      }, 3000);
    } catch (err) {
      setPasswordError(err.message || 'Failed to update password');
    }
  };

  return (
    <div className="profile-container">
      {/* ── Header ── */}
      <header className="profile-header">
        <button 
          className="back-home-link" 
          type="button" 
          onClick={() => onNavigate('welcome')}
        >
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="back-arrow">
            <line x1="19" y1="12" x2="5" y2="12"></line>
            <polyline points="12 19 5 12 12 5"></polyline>
          </svg>
          <span>Back to Dashboard</span>
        </button>

        <h1 className="profile-title-text">Profile Settings</h1>

        <ThemeToggle theme={theme} onToggleTheme={onToggleTheme} />
      </header>

      {/* ── Main Profile Settings Card ── */}
      <main className="profile-content-wrapper">
        <div className="profile-card">
          <form className="profile-form" onSubmit={handleProfileSubmit}>
            
            {/* Avatar Uploader Section */}
            <div className="profile-avatar-section">
              <div 
                className="profile-avatar-circle-wrapper"
                onClick={handleAvatarClick}
                role="button"
                tabIndex={0}
                aria-label="Upload profile picture"
                title="Click to upload profile picture"
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    handleAvatarClick();
                  }
                }}
              >
                {profilePic ? (
                  <img src={profilePic} alt="Profile" className="profile-avatar-img" />
                ) : (
                  <div className="profile-avatar-placeholder">
                    <svg viewBox="0 0 24 24" width="48" height="48" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                      <circle cx="12" cy="7" r="4"></circle>
                    </svg>
                  </div>
                )}
                
                {/* Pencil Overlay */}
                <div className="profile-avatar-edit-overlay">
                  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 20h9"></path>
                    <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path>
                  </svg>
                </div>
              </div>
              
              <input 
                type="file"
                ref={fileInputRef}
                style={{ display: 'none' }}
                accept="image/*"
                onChange={handleFileChange}
              />
              <p className="avatar-helper-text">Click avatar to upload image. (Max 2MB)</p>
            </div>

            {/* Profile Detail Fields */}
            <div className="profile-fields-grid">
              {profileSuccess && (
                <div className="profile-status-message success" role="alert">
                  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12"></polyline>
                  </svg>
                  <span>{profileSuccess}</span>
                </div>
              )}

              {profileError && (
                <div className="profile-status-message error" role="alert">
                  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="10"></circle>
                    <line x1="12" y1="8" x2="12" y2="12"></line>
                    <line x1="12" y1="16" x2="12.01" y2="16"></line>
                  </svg>
                  <span>{profileError}</span>
                </div>
              )}

              <div className="profile-input-group">
                <input 
                  type="text" 
                  id="profileName"
                  placeholder=" " 
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required 
                />
                <label htmlFor="profileName">Username / Full Name</label>
              </div>

              <div className="profile-input-group">
                <input 
                  type="email" 
                  id="profileEmail"
                  placeholder=" " 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required 
                />
                <label htmlFor="profileEmail">Email Address</label>
              </div>

              <div className="profile-input-group">
                <input 
                  type="text" 
                  id="profileRole"
                  placeholder=" " 
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                />
                <label htmlFor="profileRole">Target Role / Title</label>
              </div>

              <div className="profile-input-group full-width">
                <textarea 
                  id="profileBio"
                  placeholder=" " 
                  rows="3"
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                />
                <label htmlFor="profileBio">Bio / Motto</label>
              </div>
            </div>

            <button type="submit" className="primary-button save-profile-btn">
              Save Profile Changes
            </button>
          </form>

          <hr className="profile-section-divider" />

          {/* Security & Update Password Section */}
          <div className="profile-security-section">
            <h2 className="security-section-title">Security Settings</h2>
            
            <div className="security-action-row">
              <button 
                type="button" 
                className={`secondary-button password-trigger-btn ${isPasswordFormOpen ? 'active' : ''}`}
                onClick={() => setIsPasswordFormOpen(!isPasswordFormOpen)}
              >
                <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="lock-icon">
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
                  <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
                </svg>
                <span>{isPasswordFormOpen ? 'Hide Password Form' : 'Update Password'}</span>
              </button>

              <div className="security-recommendation-note">
                <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="warning-icon">
                  <circle cx="12" cy="12" r="10"></circle>
                  <line x1="12" y1="8" x2="12" y2="12"></line>
                  <line x1="12" y1="16" x2="12.01" y2="16"></line>
                </svg>
                <span>We recommend updating your password every 45 days to keep your account secured.</span>
              </div>
            </div>

            {/* Collapsible Password update fields */}
            {isPasswordFormOpen && (
              <form className="password-update-form" onSubmit={handlePasswordSubmit}>
                {passwordSuccess && (
                  <div className="profile-status-message success" role="alert">
                    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="20 6 9 17 4 12"></polyline>
                    </svg>
                    <span>{passwordSuccess}</span>
                  </div>
                )}

                {passwordError && (
                  <div className="profile-status-message error" role="alert">
                    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <circle cx="12" cy="12" r="10"></circle>
                      <line x1="12" y1="8" x2="12" y2="12"></line>
                      <line x1="12" y1="16" x2="12.01" y2="16"></line>
                    </svg>
                    <span>{passwordError}</span>
                  </div>
                )}

                <div className="profile-input-group">
                  <input 
                    type="password" 
                    id="currentPassword"
                    placeholder=" " 
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    required 
                  />
                  <label htmlFor="currentPassword">Current Password</label>
                </div>

                <div className="profile-input-group">
                  <input 
                    type="password" 
                    id="newPassword"
                    placeholder=" " 
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    required 
                  />
                  <label htmlFor="newPassword">New Password (min 6 chars)</label>
                </div>

                <div className="profile-input-group">
                  <input 
                    type="password" 
                    id="confirmPassword"
                    placeholder=" " 
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required 
                  />
                  <label htmlFor="confirmPassword">Confirm New Password</label>
                </div>

                <button type="submit" className="primary-button update-pwd-submit-btn">
                  Confirm Password Update
                </button>
              </form>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
