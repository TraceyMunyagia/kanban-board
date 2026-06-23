import React, { useCallback, useState } from 'react';
import { useKanban } from '../context/KanbanContext';
import { useDragDrop } from '../hooks/useDragDrop';
import { useModal } from '../hooks/useModal';
import Header from './Header';
import KanbanColumn from './KanbanColumn';
import CardModal from './CardModal';
import ColumnModal from './ColumnModal';
import ConfirmDialog from './ConfirmDialog';
import './Board.css';

export default function Board() {
  const { state, dispatch, getColumnCards } = useKanban();

  // Modals
  const cardModal    = useModal();
  const colModal     = useModal();
  const confirmModal = useModal();

  // Quick-add target column (for the "Add card" button in columns)
  const [addToColumn, setAddToColumn] = useState(null);

  // ── Drag & Drop ──────────────────────────────────────────────
  const handleDrop = useCallback(({ cardId, targetColumnId, targetIndex }) => {
    dispatch({ type: 'MOVE_CARD', payload: { cardId, targetColumnId, targetIndex } });
  }, [dispatch]);

  const dnd = useDragDrop(handleDrop);

  // ── Card handlers ────────────────────────────────────────────
  const handleAddCard = useCallback(({ columnId, title }) => {
    // Quick add (from column button)
    dispatch({ type: 'ADD_CARD', payload: { columnId, title } });
  }, [dispatch]);

  const handleOpenAddCard = useCallback((columnId) => {
    setAddToColumn(columnId);
    cardModal.open(null);
  }, [cardModal]);

  const handleEditCard = useCallback((card) => {
    cardModal.open(card);
  }, [cardModal]);

  const handleSaveCard = useCallback((formData) => {
    if (cardModal.data) {
      // Edit existing
      dispatch({ type: 'UPDATE_CARD', payload: { id: cardModal.data.id, ...formData } });
    } else {
      // Add new
      dispatch({ type: 'ADD_CARD', payload: { ...formData, columnId: addToColumn } });
    }
    cardModal.close();
  }, [dispatch, cardModal, addToColumn]);

  const handleDeleteCard = useCallback((cardId) => {
    confirmModal.open({ type: 'card', id: cardId, message: 'Delete this card? This cannot be undone.' });
  }, [confirmModal]);

  // ── Column handlers ──────────────────────────────────────────
  const handleAddColumn = useCallback(() => {
    colModal.open(null);
  }, [colModal]);

  const handleEditColumn = useCallback((column) => {
    colModal.open(column);
  }, [colModal]);

  const handleSaveColumn = useCallback((formData) => {
    if (colModal.data) {
      dispatch({ type: 'UPDATE_COLUMN', payload: { id: colModal.data.id, ...formData } });
    } else {
      dispatch({ type: 'ADD_COLUMN', payload: formData });
    }
    colModal.close();
  }, [dispatch, colModal]);

  const handleDeleteColumn = useCallback((columnId) => {
    const cardCount = state.cards.filter(c => c.columnId === columnId).length;
    confirmModal.open({
      type: 'column',
      id: columnId,
      message: cardCount > 0
        ? `Delete this column and its ${cardCount} card${cardCount !== 1 ? 's' : ''}? This cannot be undone.`
        : 'Delete this column? This cannot be undone.',
    });
  }, [confirmModal, state.cards]);

  // ── Confirm ──────────────────────────────────────────────────
  const handleConfirm = useCallback(() => {
    const { type, id } = confirmModal.data;
    if (type === 'card')   dispatch({ type: 'DELETE_CARD',   payload: { id } });
    if (type === 'column') dispatch({ type: 'DELETE_COLUMN', payload: { id } });
    confirmModal.close();
  }, [dispatch, confirmModal]);

  return (
    <div className="board-shell">
      <Header onAddColumn={handleAddColumn} />

      <main className="board">
        <div className="board__scroll">
          {state.columns.map(column => {
            const cards = getColumnCards(column.id);
            return (
              <KanbanColumn
                key={column.id}
                column={column}
                cards={cards}
                team={state.team}
                onAddCard={handleAddCard}
                onEditCard={handleEditCard}
                onDeleteCard={handleDeleteCard}
                onEditColumn={handleEditColumn}
                onDeleteColumn={handleDeleteColumn}
                dragHandlers={{
                  onCardDragStart:  dnd.cardDragStart,
                  onCardDragEnd:    dnd.cardDragEnd,
                  onColumnDragOver: dnd.columnDragOver,
                  onColumnDragLeave:dnd.columnDragLeave,
                  onColumnDrop:     dnd.columnDrop,
                  isInsertBefore:   dnd.isInsertBefore,
                  isDraggingCard:   dnd.isDraggingCard,
                  isColumnActive:   dnd.isColumnActive,
                }}
              />
            );
          })}

          {/* Add column placeholder */}
          <button className="board__add-col" onClick={handleAddColumn}>
            <span className="board__add-col-icon">+</span>
            <span>New column</span>
          </button>
        </div>
      </main>

      {/* Modals */}
      <CardModal
        isOpen={cardModal.isOpen}
        card={cardModal.data}
        columnId={addToColumn}
        columns={state.columns}
        team={state.team}
        allCards={state.cards}
        project={state.project}
        onSave={handleSaveCard}
        onClose={cardModal.close}
      />

      <ColumnModal
        isOpen={colModal.isOpen}
        column={colModal.data}
        onSave={handleSaveColumn}
        onClose={colModal.close}
      />

      <ConfirmDialog
        isOpen={confirmModal.isOpen}
        message={confirmModal.data?.message}
        onConfirm={handleConfirm}
        onCancel={confirmModal.close}
      />
    </div>
  );
}
