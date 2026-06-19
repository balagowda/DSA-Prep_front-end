import React, { useState, useEffect, useRef } from 'react';

export default function DialogModal({ options, onClose, onConfirm }) {
  const [value, setValue] = useState(options.inputValue || '');
  const inputRef = useRef(null);
  const confirmBtnRef = useRef(null);

  useEffect(() => {
    if (options.inputValue !== null && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    } else if (confirmBtnRef.current) {
      confirmBtnRef.current.focus();
    }
  }, [options.inputValue]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onConfirm(options.inputValue !== null ? value : true);
  };

  return (
    <div 
      className={`modal-backdrop is-open ${options.danger ? 'danger-dialog' : ''}`}
      onClick={(e) => {
        if (e.target.classList.contains('modal-backdrop')) onClose();
      }}
    >
      <form onSubmit={handleSubmit} className="modal dialog-card" role="dialog" aria-modal="true" aria-labelledby="dialogTitle">
        <header className="modal-header">
          <div>
            <p className="eyebrow" id="dialogTone">{options.tone || 'Action'}</p>
            <h2 id="dialogTitle">{options.title}</h2>
          </div>
          <button 
            className="icon-button subtle" 
            type="button" 
            aria-label="Close" 
            title="Close"
            onClick={onClose}
          >
            ×
          </button>
        </header>
        <p className="dialog-message" id="dialogMessage">{options.message}</p>
        
        {options.inputValue !== null && (
          <input 
            ref={inputRef}
            className="dialog-input" 
            type="text" 
            value={value}
            onChange={(e) => setValue(e.target.value)}
            maxLength={36}
          />
        )}
        
        <div className="modal-actions dialog-actions">
          {options.cancelText && (
            <button 
              className="ghost-button" 
              type="button"
              onClick={onClose}
            >
              {options.cancelText}
            </button>
          )}
          <button 
            ref={confirmBtnRef}
            className={`primary-button ${options.danger ? 'danger-confirm' : ''}`} 
            type="submit"
          >
            {options.confirmText || 'Confirm'}
          </button>
        </div>
      </form>
    </div>
  );
}
