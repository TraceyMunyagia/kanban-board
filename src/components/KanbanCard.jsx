import React from 'react';
import { PRIORITY_COLORS, tagColor, formatRelativeDate } from '../utils/helpers';
import './KanbanCard.css';

export default function KanbanCard({
  card,
  onEdit,
  onDelete,
  dragHandlers,   // { onDragStart, onDragEnd }
  isDragging,
  insertBefore,
}) {
  const priorityColor = PRIORITY_COLORS[card.priority] || 'var(--text-muted)';
  const tColor        = tagColor(card.tag);

  return (
    <>
      {insertBefore && <div className="card-insert-indicator" />}
      <article
        className={`kcard${isDragging ? ' kcard--dragging' : ''}`}
        draggable
        onDragStart={dragHandlers.onDragStart}
        onDragEnd={dragHandlers.onDragEnd}
        onClick={() => onEdit(card)}
        role="button"
        tabIndex={0}
        onKeyDown={e => e.key === 'Enter' && onEdit(card)}
        aria-label={`Card: ${card.title}`}
      >
        {/* Priority stripe */}
        <div className="kcard__stripe" style={{ background: priorityColor }} />

        <div className="kcard__body">
          {/* Top row */}
          <div className="kcard__top">
            <span
              className="kcard__tag"
              style={{ color: tColor, borderColor: tColor + '44', background: tColor + '16' }}
            >
              {card.tag}
            </span>
            <button
              className="kcard__delete"
              onClick={e => { e.stopPropagation(); onDelete(card.id); }}
              aria-label="Delete card"
              title="Delete"
            >
              ×
            </button>
          </div>

          {/* Title */}
          <h3 className="kcard__title">{card.title}</h3>

          {/* Description */}
          {card.description && (
            <p className="kcard__desc">{card.description}</p>
          )}

          {/* Footer */}
          <div className="kcard__footer">
            <span
              className="kcard__priority"
              style={{ color: priorityColor }}
            >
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
