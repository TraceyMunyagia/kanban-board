import React, { useState, useEffect, useRef, useCallback } from 'react';
import { PRIORITIES, TAGS, PRIORITY_COLORS, priorityLabel } from '../utils/helpers';
import { analyzeWithDelay } from '../services/smartPriorityService';
import './Modal.css';

export default function CardModal({
  isOpen,
  card,
  columnId,
  columns,
  team,
  allCards,
  project,
  onSave,
  onClose,
}) {
  const isEdit = Boolean(card);

  const [form, setForm] = useState({
    title: '',
    description: '',
    priority: 'medium',
    tag: 'General',
    columnId: columnId || '',
    dueDate: '',
    assigneeId: '',
    dependsOn: [],
  });

  const [suggestion, setSuggestion] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);

  const titleRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      if (isEdit) {
        setForm({
          title: card.title,
          description: card.description || '',
          priority: card.priority || 'medium',
          tag: card.tag || 'General',
          columnId: card.columnId,
          dueDate: card.dueDate || '',
          assigneeId: card.assigneeId || '',
          dependsOn: card.dependsOn || [],
        });
        if (card.suggestedPriority) {
          setSuggestion({
            suggestedPriority: card.suggestedPriority,
            reasoning: card.suggestionReason,
          });
        } else {
          setSuggestion(null);
        }
      } else {
        setForm({
          title: '', description: '', priority: 'medium', tag: 'General',
          columnId: columnId || '', dueDate: '', assigneeId: '', dependsOn: [],
        });
        setSuggestion(null);
      }
      setAnalyzing(false);
      setTimeout(() => titleRef.current?.focus(), 80);
    }
  }, [isOpen, card, columnId, isEdit]);

  const set = (key) => (e) => {
    setForm(f => ({ ...f, [key]: e.target.value }));
    setSuggestion(null);
  };

  const toggleDependency = (depId) => {
    setForm(f => ({
      ...f,
      dependsOn: f.dependsOn.includes(depId)
        ? f.dependsOn.filter(id => id !== depId)
        : [...f.dependsOn, depId],
    }));
    setSuggestion(null);
  };

  const buildDraftCard = useCallback(() => ({
    id: card?.id || 'draft',
    columnId: form.columnId || columnId,
    title: form.title,
    description: form.description,
    priority: form.priority,
    tag: form.tag,
    dueDate: form.dueDate || null,
    assigneeId: form.assigneeId || null,
    dependsOn: form.dependsOn,
  }), [card, form, columnId]);

  const handleAnalyze = async () => {
    if (!form.title.trim()) return;
    setAnalyzing(true);
    setSuggestion(null);
    const draft = buildDraftCard();
    const result = await analyzeWithDelay(draft, { cards: allCards, project });
    setSuggestion(result);
    setAnalyzing(false);
  };

  const handleAcceptSuggestion = () => {
    if (!suggestion) return;
    setForm(f => ({ ...f, priority: suggestion.suggestedPriority }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const t = form.title.trim();
    if (!t) return;
    onSave({
      ...form,
      title: t,
      dueDate: form.dueDate || null,
      assigneeId: form.assigneeId || null,
      suggestedPriority: suggestion?.suggestedPriority || card?.suggestedPriority || null,
      suggestionReason: suggestion?.reasoning || card?.suggestionReason || null,
      suggestedAt: suggestion ? new Date().toISOString() : card?.suggestedAt || null,
    });
  };

  const handleBackdrop = (e) => {
    if (e.target === e.currentTarget) onClose();
  };

  const otherCards = allCards.filter(c => c.id !== card?.id && c.columnId !== 'done');

  if (!isOpen) return null;

  const suggestColor = suggestion
    ? PRIORITY_COLORS[suggestion.suggestedPriority]
    : null;

  return (
    <div className="modal-backdrop" onClick={handleBackdrop} role="dialog" aria-modal="true">
      <div className="modal modal--wide">
        <div className="modal__header">
          <h2 className="modal__title">{isEdit ? 'Edit card' : 'New card'}</h2>
          <button className="modal__close" onClick={onClose} aria-label="Close">×</button>
        </div>

        <form className="modal__form" onSubmit={handleSubmit}>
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

          <div className="modal__row">
            <div className="modal__field">
              <label className="modal__label">Due date</label>
              <input
                type="date"
                className="modal__input"
                value={form.dueDate}
                onChange={set('dueDate')}
              />
            </div>
            <div className="modal__field">
              <label className="modal__label">Assignee</label>
              <select className="modal__select" value={form.assigneeId} onChange={set('assigneeId')}>
                <option value="">Unassigned</option>
                {team.map(m => (
                  <option key={m.id} value={m.id}>{m.name}</option>
                ))}
              </select>
            </div>
          </div>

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

          {otherCards.length > 0 && (
            <div className="modal__field">
              <label className="modal__label">Depends on</label>
              <div className="modal__deps">
                {otherCards.map(c => (
                  <label key={c.id} className="modal__dep-chip">
                    <input
                      type="checkbox"
                      checked={form.dependsOn.includes(c.id)}
                      onChange={() => toggleDependency(c.id)}
                    />
                    <span>{c.title}</span>
                  </label>
                ))}
              </div>
            </div>
          )}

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

          {/* Smart Priority */}
          <div className="smart-priority">
            <div className="smart-priority__header">
              <span className="smart-priority__icon">✦</span>
              <div>
                <p className="smart-priority__title">Smart Priority</p>
                <p className="smart-priority__sub">
                  Analyzes due dates, dependencies, workload &amp; goals
                </p>
              </div>
              <button
                type="button"
                className="smart-priority__analyze"
                onClick={handleAnalyze}
                disabled={analyzing || !form.title.trim()}
              >
                {analyzing ? 'Analyzing…' : 'Suggest priority'}
              </button>
            </div>

            {analyzing && (
              <div className="smart-priority__loading">
                <span className="smart-priority__spinner" />
                Reviewing due dates, dependencies, team workload, and project goals…
              </div>
            )}

            {suggestion && !analyzing && (
              <div className="smart-priority__result">
                <div className="smart-priority__badge" style={{ color: suggestColor, borderColor: suggestColor + '55' }}>
                  <span className="smart-priority__badge-dot" style={{ background: suggestColor }} />
                  {priorityLabel(suggestion.suggestedPriority)} Priority
                </div>
                <p className="smart-priority__reason">{suggestion.reasoning}</p>
                {form.priority !== suggestion.suggestedPriority && (
                  <button
                    type="button"
                    className="smart-priority__accept"
                    onClick={handleAcceptSuggestion}
                  >
                    Apply {priorityLabel(suggestion.suggestedPriority)} priority
                  </button>
                )}
              </div>
            )}
          </div>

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
