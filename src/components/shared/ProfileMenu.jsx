import { useState, useRef, useEffect } from 'react';
import Icon from './Icon';

/** Avatar button plus the dropdown holding profile/sign-out. */
export default function ProfileMenu({ user, onNavigate, onSignOut }) {
  const [isOpen, setIsOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleClickOutside = (event) => {
      if (ref.current && !ref.current.contains(event.target)) setIsOpen(false);
    };
    const handleEscape = (event) => {
      if (event.key === 'Escape') setIsOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [isOpen]);

  const display = user || { name: 'Admin', email: '' };

  return (
    <div className="profile-dropdown-container" ref={ref}>
      <button
        type="button"
        className="profile-trigger-btn"
        onClick={() => setIsOpen((open) => !open)}
        aria-expanded={isOpen}
        aria-label="User profile menu"
      >
        {display.profilePic
          ? <img src={display.profilePic} alt="" className="header-profile-avatar" />
          : <Icon name="user" />}
      </button>

      {isOpen && (
        <div className="profile-dropdown-menu">
          <div className="dropdown-user-details">
            <span className="dropdown-username">{display.name}</span>
            {display.email && <span className="dropdown-email">{display.email}</span>}
          </div>
          <hr className="dropdown-divider" />
          <button
            type="button"
            className="dropdown-item"
            onClick={() => { setIsOpen(false); onNavigate('profile'); }}
          >
            <Icon name="edit" size={15} className="dropdown-icon" />
            <span>Edit Profile</span>
          </button>
          <button
            type="button"
            className="dropdown-item logout-dropdown-item"
            onClick={() => { setIsOpen(false); onSignOut(); }}
          >
            <Icon name="logout" size={15} className="dropdown-icon" />
            <span>Sign Out</span>
          </button>
        </div>
      )}
    </div>
  );
}
