import React, { useState } from 'react';
import KanbanCard from './KanbanCard';
import './KanbanColumn.css';

export default function KanbanColumn({
  column,
  cards,
  team,
  onAddCard,
  onEditCard,
  onDeleteCard,
  onEditColumn,
  onDeleteColumn,
  dragHandlers, // from useDragDrop
}) {
  const [isAddingCard, setIsAddingCard] = useState(false);
  const [quickTitle,   setQuickTitle]   = useState('');

  const handleQuickAdd = (e) => {
    e.preventDefault();
    const t = quickTitle.trim();
    if (!t) return;
    onAddCard({ columnId: column.id, title: t });
    setQuickTitle('');
    setIsAddingCard(false);
  };

  const handleColumnDragOver = (e, index) => {
    dragHandlers.onColumnDragOver(e, column.id, index);
  };

  const handleColumnDrop = (e, index) => {
    dragHandlers.onColumnDrop(e, column.id, index);
  };

  const isActive = dragHandlers.isColumnActive(column.id);

  return (
    <section
      className={`kcolumn${isActive ? ' kcolumn--active' : ''}`}
      onDragOver={e => handleColumnDragOver(e, cards.length)}
      onDragLeave={dragHandlers.onColumnDragLeave}
      onDrop={e => handleColumnDrop(e, cards.length)}
    >
      {/* Column header */}
      <div className="kcolumn__header">
        <div className="kcolumn__header-left">
          <span className="kcolumn__icon" style={{ color: column.color }}>{column.icon}</span>
          <h2 className="kcolumn__title">{column.title}</h2>
          <span className="kcolumn__count" style={{ background: column.color + '22', color: column.color }}>
            {cards.length}
          </span>
        </div>
        <div className="kcolumn__header-right">
          <button
            className="kcolumn__icon-btn"
            onClick={() => onEditColumn(column)}
            title="Edit column"
            aria-label="Edit column"
          >
            ✎
          </button>
          <button
            className="kcolumn__icon-btn kcolumn__icon-btn--danger"
            onClick={() => onDeleteColumn(column.id)}
            title="Delete column"
            aria-label="Delete column"
          >
            ×
          </button>
        </div>
      </div>

      {/* Accent bar */}
      <div className="kcolumn__accent" style={{ background: column.color }} />

      {/* Cards list */}
      <div className="kcolumn__cards">
        {cards.map((card, index) => (
          <div
            key={card.id}
            onDragOver={e => handleColumnDragOver(e, index)}
            onDrop={e => handleColumnDrop(e, index)}
          >
            <KanbanCard
              card={card}
              team={team}
              onEdit={onEditCard}
              onDelete={onDeleteCard}
              isDragging={dragHandlers.isDraggingCard(card.id)}
              insertBefore={dragHandlers.isInsertBefore(column.id, index)}
              dragHandlers={{
                onDragStart: (e) => dragHandlers.onCardDragStart(e, card),
                onDragEnd:   dragHandlers.onCardDragEnd,
              }}
            />
          </div>
        ))}

        {/* Empty state */}
        {cards.length === 0 && !isAddingCard && (
          <div className={`kcolumn__empty${isActive ? ' kcolumn__empty--active' : ''}`}>
            <span>{isActive ? '↓ Drop here' : 'No cards'}</span>
          </div>
        )}
      </div>

      {/* Quick add form */}
      {isAddingCard ? (
        <form className="kcolumn__quick-add" onSubmit={handleQuickAdd}>
          <input
            autoFocus
            className="kcolumn__quick-input"
            value={quickTitle}
            onChange={e => setQuickTitle(e.target.value)}
            placeholder="Card title…"
            maxLength={120}
          />
          <div className="kcolumn__quick-actions">
            <button type="submit" className="kcolumn__quick-submit">Add</button>
            <button
              type="button"
              className="kcolumn__quick-cancel"
              onClick={() => { setIsAddingCard(false); setQuickTitle(''); }}
            >
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <button className="kcolumn__add-btn" onClick={() => setIsAddingCard(true)}>
          <span>+</span> Add card
        </button>
      )}
    </section>
  );
}
