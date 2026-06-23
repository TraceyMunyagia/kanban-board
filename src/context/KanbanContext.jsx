import React, { createContext, useContext, useReducer, useEffect } from 'react';
import { v4 as uuidv4 } from 'uuid';

// ── Default card fields for Smart Priority ────────────────────
export const DEFAULT_CARD_FIELDS = {
  dueDate: null,
  assigneeId: null,
  dependsOn: [],
  prioritySource: 'manual',
  suggestedPriority: null,
  suggestionReason: null,
  suggestedAt: null,
};

export const DEFAULT_PROJECT = {
  name: 'Project Board',
  goals: [
    { id: 'goal-1', title: 'Launch MVP', weight: 3, keywords: ['auth', 'api', 'ci', 'deploy', 'devops'] },
    { id: 'goal-2', title: 'Design consistency', weight: 2, keywords: ['design', 'token', 'ui', 'frontend'] },
    { id: 'goal-3', title: 'Platform stability', weight: 2, keywords: ['rate', 'limit', 'database', 'backend', 'bug'] },
  ],
};

export const DEFAULT_TEAM = [
  { id: 'user-1', name: 'Alex Chen', color: '#4f7cff' },
  { id: 'user-2', name: 'Sam Rivera', color: '#ff5f7e' },
  { id: 'user-3', name: 'Jordan Lee', color: '#00d4aa' },
];

function normalizeCard(card) {
  return {
    ...DEFAULT_CARD_FIELDS,
    ...card,
    dependsOn: card.dependsOn || [],
  };
}

function normalizeState(raw) {
  if (!raw) return null;
  return {
    ...raw,
    project: raw.project || DEFAULT_PROJECT,
    team: raw.team?.length ? raw.team : DEFAULT_TEAM,
    cards: (raw.cards || []).map(normalizeCard),
  };
}

// ── Initial Data ──────────────────────────────────────────────
function buildInitialState() {
  const team = DEFAULT_TEAM;
  const cardIds = {
    design: uuidv4(),
    cicd: uuidv4(),
    auth: uuidv4(),
    dashboard: uuidv4(),
    rateLimit: uuidv4(),
    schema: uuidv4(),
  };

  const now = new Date();
  const inDays = (n) => new Date(now.getTime() + n * 86_400_000).toISOString().slice(0, 10);
  const daysAgo = (n) => new Date(now.getTime() - n * 86_400_000).toISOString().slice(0, 10);

  return {
    columns: [
      { id: 'todo',     title: 'To Do',       color: 'var(--col-todo)',     icon: '◎' },
      { id: 'progress', title: 'In Progress',  color: 'var(--col-progress)', icon: '◑' },
      { id: 'review',   title: 'In Review',    color: 'var(--col-review)',   icon: '◐' },
      { id: 'done',     title: 'Done',         color: 'var(--col-done)',     icon: '●' },
    ],
    project: DEFAULT_PROJECT,
    team,
    cards: [
      {
        id: cardIds.design, columnId: 'todo',
        title: 'Design system tokens',
        description: 'Define color, spacing, and type scales for the new design system.',
        priority: 'high', tag: 'Design',
        dueDate: inDays(5), assigneeId: team[2].id, dependsOn: [],
        createdAt: new Date().toISOString(),
        ...DEFAULT_CARD_FIELDS,
        prioritySource: 'manual',
      },
      {
        id: cardIds.cicd, columnId: 'todo',
        title: 'Set up CI/CD pipeline',
        description: 'Configure GitHub Actions for automated testing and deployment.',
        priority: 'medium', tag: 'DevOps',
        dueDate: inDays(3), assigneeId: team[0].id, dependsOn: [cardIds.auth],
        createdAt: new Date().toISOString(),
        ...DEFAULT_CARD_FIELDS,
        prioritySource: 'manual',
      },
      {
        id: cardIds.auth, columnId: 'progress',
        title: 'Implement auth flow',
        description: 'JWT-based authentication with refresh token rotation.',
        priority: 'high', tag: 'Backend',
        dueDate: inDays(1), assigneeId: team[0].id, dependsOn: [cardIds.schema],
        createdAt: new Date().toISOString(),
        ...DEFAULT_CARD_FIELDS,
        prioritySource: 'manual',
      },
      {
        id: cardIds.dashboard, columnId: 'progress',
        title: 'Dashboard analytics',
        description: 'Build real-time metrics dashboard with chart components.',
        priority: 'low', tag: 'Frontend',
        dueDate: inDays(21), assigneeId: team[1].id, dependsOn: [cardIds.design],
        createdAt: new Date().toISOString(),
        ...DEFAULT_CARD_FIELDS,
        prioritySource: 'manual',
      },
      {
        id: cardIds.rateLimit, columnId: 'review',
        title: 'API rate limiting',
        description: 'Add per-user rate limiting middleware with Redis.',
        priority: 'medium', tag: 'Backend',
        dueDate: inDays(4), assigneeId: team[0].id, dependsOn: [cardIds.auth],
        createdAt: new Date().toISOString(),
        ...DEFAULT_CARD_FIELDS,
        prioritySource: 'manual',
      },
      {
        id: cardIds.schema, columnId: 'done',
        title: 'Database schema v2',
        description: 'Migrated all tables to new normalized schema.',
        priority: 'high', tag: 'Backend',
        dueDate: daysAgo(2), assigneeId: team[2].id, dependsOn: [],
        createdAt: new Date().toISOString(),
        ...DEFAULT_CARD_FIELDS,
        prioritySource: 'manual',
      },
    ],
    filter: { priority: 'all', tag: 'all', search: '' },
  };
}

const INITIAL_STATE = buildInitialState();

// ── Reducer ───────────────────────────────────────────────────
function kanbanReducer(state, action) {
  switch (action.type) {

    case 'ADD_CARD': {
      const newCard = normalizeCard({
        id: uuidv4(),
        columnId: action.payload.columnId,
        title: action.payload.title,
        description: action.payload.description || '',
        priority: action.payload.priority || 'medium',
        tag: action.payload.tag || 'General',
        dueDate: action.payload.dueDate || null,
        assigneeId: action.payload.assigneeId || null,
        dependsOn: action.payload.dependsOn || [],
        prioritySource: action.payload.prioritySource || 'manual',
        suggestedPriority: action.payload.suggestedPriority || null,
        suggestionReason: action.payload.suggestionReason || null,
        suggestedAt: action.payload.suggestedAt || null,
        createdAt: new Date().toISOString(),
      });
      return { ...state, cards: [...state.cards, newCard] };
    }

    case 'UPDATE_CARD': {
      return {
        ...state,
        cards: state.cards.map(c =>
          c.id === action.payload.id ? normalizeCard({ ...c, ...action.payload }) : c
        ),
      };
    }

    case 'APPLY_SUGGESTIONS': {
      const suggestions = action.payload.suggestions;
      return {
        ...state,
        cards: state.cards.map(c => {
          const s = suggestions.find(x => x.cardId === c.id);
          if (!s) return c;
          return normalizeCard({
            ...c,
            suggestedPriority: s.suggestedPriority,
            suggestionReason: s.reasoning,
            suggestedAt: new Date().toISOString(),
          });
        }),
      };
    }

    case 'DELETE_CARD': {
      const deletedId = action.payload.id;
      return {
        ...state,
        cards: state.cards
          .filter(c => c.id !== deletedId)
          .map(c => ({
            ...c,
            dependsOn: (c.dependsOn || []).filter(id => id !== deletedId),
          })),
      };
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
      return raw ? normalizeState(JSON.parse(raw)) : null;
    } catch { return null; }
  })();

  const [state, dispatch] = useReducer(kanbanReducer, stored || INITIAL_STATE);

  useEffect(() => {
    try { localStorage.setItem('kanban-state', JSON.stringify(state)); }
    catch { /* quota exceeded */ }
  }, [state]);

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

  const getTeamWorkload = () => {
    const active = state.cards.filter(c => c.columnId !== 'done');
    return state.team.map(member => ({
      ...member,
      activeCount: active.filter(c => c.assigneeId === member.id).length,
    }));
  };

  const allTags = [...new Set(state.cards.map(c => c.tag).filter(Boolean))];
  const stats = {
    total:    state.cards.length,
    todo:     state.cards.filter(c => c.columnId === 'todo').length,
    progress: state.cards.filter(c => c.columnId === 'progress').length,
    done:     state.cards.filter(c => c.columnId === 'done').length,
  };

  return (
    <KanbanContext.Provider value={{ state, dispatch, getColumnCards, getTeamWorkload, allTags, stats }}>
      {children}
    </KanbanContext.Provider>
  );
}

export function useKanban() {
  const ctx = useContext(KanbanContext);
  if (!ctx) throw new Error('useKanban must be used within KanbanProvider');
  return ctx;
}
