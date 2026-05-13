import { useState, useRef, useCallback } from 'react';

/**
 * useDragDrop
 * Manages HTML5 drag-and-drop for Kanban cards and columns.
 * Returns drag state + event handler factories.
 */
export function useDragDrop(onDrop) {
  const [dragging, setDragging]       = useState(null); // { type:'card'|'column', id }
  const [dragOver,  setDragOver]      = useState(null); // { columnId, index }
  const dragData = useRef(null);

  // ── Card handlers ────────────────────────────────────────────

  const cardDragStart = useCallback((e, card) => {
    dragData.current = { type: 'card', card };
    setDragging({ type: 'card', id: card.id });
    e.dataTransfer.effectAllowed = 'move';
    // Ghost image: slight delay so the element is still visible on pickup
    requestAnimationFrame(() => {
      e.target.style.opacity = '0.4';
    });
  }, []);

  const cardDragEnd = useCallback((e) => {
    e.target.style.opacity = '';
    setDragging(null);
    setDragOver(null);
    dragData.current = null;
  }, []);

  // ── Column / drop-zone handlers ──────────────────────────────

  const columnDragOver = useCallback((e, columnId, index) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setDragOver({ columnId, index });
  }, []);

  const columnDragLeave = useCallback((e) => {
    // Only clear if leaving the column entirely (not a child element)
    if (!e.currentTarget.contains(e.relatedTarget)) {
      setDragOver(null);
    }
  }, []);

  const columnDrop = useCallback((e, columnId, index) => {
    e.preventDefault();
    if (!dragData.current) return;
    const { type, card } = dragData.current;

    if (type === 'card') {
      onDrop({ cardId: card.id, targetColumnId: columnId, targetIndex: index });
    }

    setDragging(null);
    setDragOver(null);
    dragData.current = null;
  }, [onDrop]);

  // ── Insert indicator position ────────────────────────────────

  const isInsertBefore = useCallback((columnId, index) => {
    return dragOver?.columnId === columnId && dragOver?.index === index;
  }, [dragOver]);

  const isDraggingCard = useCallback((cardId) => {
    return dragging?.type === 'card' && dragging.id === cardId;
  }, [dragging]);

  const isColumnActive = useCallback((columnId) => {
    return dragOver?.columnId === columnId;
  }, [dragOver]);

  return {
    dragging,
    dragOver,
    cardDragStart,
    cardDragEnd,
    columnDragOver,
    columnDragLeave,
    columnDrop,
    isInsertBefore,
    isDraggingCard,
    isColumnActive,
  };
}
