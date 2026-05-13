import React, { useState, useEffect, useRef } from 'react';
import { PRIORITIES, TAGS } from '../utils/helpers';
import './Modal.css';

export default function CardModal({ isOpen, card, columnId, columns, onSave, onClose }) {
  const isEdit = Boolean(card);

  const [form, setForm] = useState({
    title:       '',
    description: '',
    priority:    'medium',
    tag:         'General',
    columnId:    columnId || '',
  });

  const titleRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      if (isEdit) {
        setForm({
          title:       card.title,
          description: card.description || '',
          priority:    card.priority    || 'medium',
          tag:         card.tag         || 'General',
          columnId:    card.columnId,
        });
      } else {
        setForm({ title: '', description: '', priority: 'medium', tag: 'General', columnId: columnId || '' });
      }
      setTimeout(() => titleRef.current?.focus(), 80);
    }
  }, [isOpen, card, columnId, isEdit]);

  const set = (key) => (e) => setForm(f => ({ ...f, [key]: e.target.value }));

  const handleSubmit = (e) => {
    e.preventDefault();
    const t = form.title.trim();
    if (!t) return;
    onSave({ ...form, title: t });
  };

  const handleBackdrop = (e) => {
    if (e.target === e.currentTarget) onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="modal-backdrop" onClick={handleBackdrop} role="dialog" aria-modal="true">
      <div className="modal">
        <div className="modal__header">
          <h2 className="modal__title">{isEdit ? 'Edit card' : 'New card'}</h2>
          <button className="modal__close" onClick={onClose} aria-label="Close">×</button>
        </div>

        <form className="modal__form" onSubmit={handleSubmit}>
          {/* Title */}
          <div className="modal__field">
            <label className="modal__label">Title *</label>
            <input
              ref={titleRef}
              className="modal__input"
              value={form.title}
              onChange={set('title')}
              placeholder="What needs to be done?"
              maxLength={120}
              required
            />
          </div>

          {/* Description */}
          <div className="modal__field">
            <label className="modal__label">Description</label>
            <textarea
              className="modal__textarea"
              value={form.description}
              onChange={set('description')}
              placeholder="Add more details…"
              rows={3}
              maxLength={600}
            />
          </div>

          {/* Row: Priority + Tag */}
          <div className="modal__row">
            <div className="modal__field">
              <label className="modal__label">Priority</label>
              <select className="modal__select" value={form.priority} onChange={set('priority')}>
                {PRIORITIES.map(p => (
                  <option key={p.value} value={p.value}>{p.label}</option>
                ))}
              </select>
            </div>

            <div className="modal__field">
              <label className="modal__label">Tag</label>
              <select className="modal__select" value={form.tag} onChange={set('tag')}>
                {TAGS.map(t => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Column (only shown in edit mode) */}
          {isEdit && (
            <div className="modal__field">
              <label className="modal__label">Column</label>
              <select className="modal__select" value={form.columnId} onChange={set('columnId')}>
                {columns.map(col => (
                  <option key={col.id} value={col.id}>{col.icon} {col.title}</option>
                ))}
              </select>
            </div>
          )}

          {/* Actions */}
          <div className="modal__actions">
            <button type="button" className="modal__btn modal__btn--secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="modal__btn modal__btn--primary">
              {isEdit ? 'Save changes' : 'Add card'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
