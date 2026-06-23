import React from 'react';
import { PRIORITY_COLORS, tagColor, formatRelativeDate, formatDueDate, isDueDateOverdue } from '../utils/helpers';
import './KanbanCard.css';

export default function KanbanCard({
  card,
  team,
  onEdit,
  onDelete,
  dragHandlers,
  isDragging,
  insertBefore,
}) {
  const priorityColor = PRIORITY_COLORS[card.priority] || 'var(--text-muted)';
  const tColor = tagColor(card.tag);
  const assignee = team?.find(m => m.id === card.assigneeId);
  const hasSuggestion = card.suggestedPriority && card.suggestedPriority !== card.priority;
  const overdue = isDueDateOverdue(card.dueDate);
  const depCount = card.dependsOn?.length || 0;

  return (
    <>
      {insertBefore && <div className="card-insert-indicator" />}
      <article
        className={`kcard${isDragging ? ' kcard--dragging' : ''}${hasSuggestion ? ' kcard--has-suggestion' : ''}`}
        draggable
        onDragStart={dragHandlers.onDragStart}
        onDragEnd={dragHandlers.onDragEnd}
        onClick={() => onEdit(card)}
        role="button"
        tabIndex={0}
        onKeyDown={e => e.key === 'Enter' && onEdit(card)}
        aria-label={`Card: ${card.title}`}
      >
        <div className="kcard__stripe" style={{ background: priorityColor }} />

        <div className="kcard__body">
          <div className="kcard__top">
            <span
              className="kcard__tag"
              style={{ color: tColor, borderColor: tColor + '44', background: tColor + '16' }}
            >
              {card.tag}
            </span>
            <div className="kcard__top-right">
              {hasSuggestion && (
                <span className="kcard__ai-badge" title={`AI suggests ${card.suggestedPriority}`}>
                  ✦ {card.suggestedPriority}
                </span>
              )}
              <button
                className="kcard__delete"
                onClick={e => { e.stopPropagation(); onDelete(card.id); }}
                aria-label="Delete card"
                title="Delete"
              >
                ×
              </button>
            </div>
          </div>

          <h3 className="kcard__title">{card.title}</h3>

          {card.description && (
            <p className="kcard__desc">{card.description}</p>
          )}

          {(assignee || depCount > 0 || card.dueDate) && (
            <div className="kcard__meta">
              {assignee && (
                <span className="kcard__assignee" style={{ color: assignee.color }}>
                  <span className="kcard__assignee-dot" style={{ background: assignee.color }} />
                  {assignee.name.split(' ')[0]}
                </span>
              )}
              {card.dueDate && (
                <span className={`kcard__due${overdue ? ' kcard__due--overdue' : ''}`}>
                  {formatDueDate(card.dueDate)}
                </span>
              )}
              {depCount > 0 && (
                <span className="kcard__deps" title={`Depends on ${depCount} task(s)`}>
                  ⛓ {depCount}
                </span>
              )}
            </div>
          )}

          <div className="kcard__footer">
            <span className="kcard__priority" style={{ color: priorityColor }}>
              <span className="kcard__priority-dot" style={{ background: priorityColor }} />
              {card.priority}
            </span>
            <span className="kcard__date">{formatRelativeDate(card.createdAt)}</span>
          </div>
        </div>
      </article>
    </>
  );
}
