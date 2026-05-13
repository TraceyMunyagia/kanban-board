import React, { createContext, useContext, useReducer, useEffect } from 'react';
import { v4 as uuidv4 } from 'uuid';

// ── Initial Data ──────────────────────────────────────────────
const INITIAL_STATE = {
  columns: [
    { id: 'todo',     title: 'To Do',       color: 'var(--col-todo)',     icon: '◎' },
    { id: 'progress', title: 'In Progress',  color: 'var(--col-progress)', icon: '◑' },
    { id: 'review',   title: 'In Review',    color: 'var(--col-review)',   icon: '◐' },
    { id: 'done',     title: 'Done',         color: 'var(--col-done)',     icon: '●' },
  ],
  cards: [
    {
      id: uuidv4(), columnId: 'todo',
      title: 'Design system tokens',
      description: 'Define color, spacing, and type scales for the new design system.',
      priority: 'high', tag: 'Design',
      createdAt: new Date().toISOString(),
    },
    {
      id: uuidv4(), columnId: 'todo',
      title: 'Set up CI/CD pipeline',
      description: 'Configure GitHub Actions for automated testing and deployment.',
      priority: 'medium', tag: 'DevOps',
      createdAt: new Date().toISOString(),
    },
    {
      id: uuidv4(), columnId: 'progress',
      title: 'Implement auth flow',
      description: 'JWT-based authentication with refresh token rotation.',
      priority: 'high', tag: 'Backend',
      createdAt: new Date().toISOString(),
    },
    {
      id: uuidv4(), columnId: 'progress',
      title: 'Dashboard analytics',
      description: 'Build real-time metrics dashboard with chart components.',
      priority: 'low', tag: 'Frontend',
      createdAt: new Date().toISOString(),
    },
    {
      id: uuidv4(), columnId: 'review',
      title: 'API rate limiting',
      description: 'Add per-user rate limiting middleware with Redis.',
      priority: 'medium', tag: 'Backend',
      createdAt: new Date().toISOString(),
    },
    {
      id: uuidv4(), columnId: 'done',
      title: 'Database schema v2',
      description: 'Migrated all tables to new normalized schema.',
      priority: 'high', tag: 'Backend',
      createdAt: new Date().toISOString(),
    },
  ],
  filter: { priority: 'all', tag: 'all', search: '' },
};

// ── Reducer ───────────────────────────────────────────────────
function kanbanReducer(state, action) {
  switch (action.type) {

    case 'ADD_CARD': {
      const newCard = {
        id: uuidv4(),
        columnId: action.payload.columnId,
        title: action.payload.title,
        description: action.payload.description || '',
        priority: action.payload.priority || 'medium',
        tag: action.payload.tag || 'General',
        createdAt: new Date().toISOString(),
      };
      return { ...state, cards: [...state.cards, newCard] };
    }

    case 'UPDATE_CARD': {
      return {
        ...state,
        cards: state.cards.map(c =>
          c.id === action.payload.id ? { ...c, ...action.payload } : c
        ),
      };
    }

    case 'DELETE_CARD': {
      return { ...state, cards: state.cards.filter(c => c.id !== action.payload.id) };
    }

    case 'MOVE_CARD': {
      const { cardId, targetColumnId, targetIndex } = action.payload;
      const card = state.cards.find(c => c.id === cardId);
      if (!card) return state;

      const without = state.cards.filter(c => c.id !== cardId);
      const updated = { ...card, columnId: targetColumnId };
      const targetCards = without.filter(c => c.columnId === targetColumnId);
      const otherCards  = without.filter(c => c.columnId !== targetColumnId);

      const idx = targetIndex != null ? targetIndex : targetCards.length;
      targetCards.splice(idx, 0, updated);

      return { ...state, cards: [...otherCards, ...targetCards] };
    }

    case 'ADD_COLUMN': {
      const colors = ['var(--accent-blue)', 'var(--accent-cyan)', 'var(--accent-amber)', 'var(--accent-rose)', 'var(--accent-violet)'];
      const icons  = ['◎', '◑', '◐', '●', '◆'];
      const idx    = state.columns.length % colors.length;
      const newCol = {
        id: uuidv4(),
        title: action.payload.title,
        color: colors[idx],
        icon:  icons[idx],
      };
      return { ...state, columns: [...state.columns, newCol] };
    }

    case 'UPDATE_COLUMN': {
      return {
        ...state,
        columns: state.columns.map(col =>
          col.id === action.payload.id ? { ...col, ...action.payload } : col
        ),
      };
    }

    case 'DELETE_COLUMN': {
      return {
        ...state,
        columns: state.columns.filter(col => col.id !== action.payload.id),
        cards:   state.cards.filter(c => c.columnId !== action.payload.id),
      };
    }

    case 'SET_FILTER': {
      return { ...state, filter: { ...state.filter, ...action.payload } };
    }

    case 'REORDER_COLUMNS': {
      return { ...state, columns: action.payload.columns };
    }

    default:
      return state;
  }
}

// ── Context ───────────────────────────────────────────────────
const KanbanContext = createContext(null);

export function KanbanProvider({ children }) {
  const stored = (() => {
    try {
      const raw = localStorage.getItem('kanban-state');
      return raw ? JSON.parse(raw) : null;
    } catch { return null; }
  })();

  const [state, dispatch] = useReducer(kanbanReducer, stored || INITIAL_STATE);

  useEffect(() => {
    try { localStorage.setItem('kanban-state', JSON.stringify(state)); }
    catch { /* quota exceeded */ }
  }, [state]);

  // Derived helpers
  const getColumnCards = (columnId) => {
    const { priority, tag, search } = state.filter;
    return state.cards.filter(c => {
      if (c.columnId !== columnId) return false;
      if (priority !== 'all' && c.priority !== priority) return false;
      if (tag      !== 'all' && c.tag      !== tag)      return false;
      if (search && !c.title.toLowerCase().includes(search.toLowerCase()) &&
                    !c.description.toLowerCase().includes(search.toLowerCase())) return false;
      return true;
    });
  };

  const allTags = [...new Set(state.cards.map(c => c.tag).filter(Boolean))];
  const stats = {
    total:    state.cards.length,
    todo:     state.cards.filter(c => c.columnId === 'todo').length,
    progress: state.cards.filter(c => c.columnId === 'progress').length,
    done:     state.cards.filter(c => c.columnId === 'done').length,
  };

  return (
    <KanbanContext.Provider value={{ state, dispatch, getColumnCards, allTags, stats }}>
      {children}
    </KanbanContext.Provider>
  );
}

export function useKanban() {
  const ctx = useContext(KanbanContext);
  if (!ctx) throw new Error('useKanban must be used within KanbanProvider');
  return ctx;
}
