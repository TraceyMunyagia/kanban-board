import React from 'react';
import './Modal.css';
import './ConfirmDialog.css';

export default function ConfirmDialog({ isOpen, message, onConfirm, onCancel }) {
  if (!isOpen) return null;

  return (
    <div
      className="modal-backdrop"
      onClick={(e) => { if (e.target === e.currentTarget) onCancel(); }}
      role="dialog"
      aria-modal="true"
    >
      <div className="modal modal--sm confirm">
        <div className="confirm__icon">⚠</div>
        <p className="confirm__message">{message}</p>
        <div className="modal__actions" style={{ padding: '0 24px 24px' }}>
          <button className="modal__btn modal__btn--secondary" onClick={onCancel}>Cancel</button>
          <button className="modal__btn confirm__danger" onClick={onConfirm}>Delete</button>
        </div>
      </div>
    </div>
  );
}
