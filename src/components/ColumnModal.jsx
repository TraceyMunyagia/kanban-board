import React, { useState, useEffect, useRef } from 'react';
import './Modal.css';

export default function ColumnModal({ isOpen, column, onSave, onClose }) {
  const isEdit = Boolean(column);
  const [title, setTitle] = useState('');
  const inputRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      setTitle(isEdit ? column.title : '');
      setTimeout(() => inputRef.current?.focus(), 80);
    }
  }, [isOpen, column, isEdit]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const t = title.trim();
    if (!t) return;
    onSave({ title: t });
  };

  const handleBackdrop = (e) => {
    if (e.target === e.currentTarget) onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="modal-backdrop" onClick={handleBackdrop} role="dialog" aria-modal="true">
      <div className="modal modal--sm">
        <div className="modal__header">
          <h2 className="modal__title">{isEdit ? 'Edit column' : 'New column'}</h2>
          <button className="modal__close" onClick={onClose} aria-label="Close">×</button>
        </div>

        <form className="modal__form" onSubmit={handleSubmit}>
          <div className="modal__field">
            <label className="modal__label">Column name *</label>
            <input
              ref={inputRef}
              className="modal__input"
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="e.g. Backlog, Blocked…"
              maxLength={40}
              required
            />
          </div>

          <div className="modal__actions">
            <button type="button" className="modal__btn modal__btn--secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="modal__btn modal__btn--primary">
              {isEdit ? 'Save' : 'Create column'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
