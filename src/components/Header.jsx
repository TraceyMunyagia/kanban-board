import React, { useState } from 'react';
import { useKanban } from '../context/KanbanContext';
import { PRIORITIES, TAGS } from '../utils/helpers';
import { analyzeAllWithDelay } from '../services/smartPriorityService';
import './Header.css';

export default function Header({ onAddColumn }) {
  const { state, dispatch, allTags, stats, getTeamWorkload } = useKanban();
  const { filter, project } = state;
  const [analyzing, setAnalyzing] = useState(false);

  const setFilter = (key, value) => dispatch({ type: 'SET_FILTER', payload: { [key]: value } });

  const handleSmartPriorityAll = async () => {
    setAnalyzing(true);
    const suggestions = await analyzeAllWithDelay({
      cards: state.cards,
      project,
    });
    dispatch({ type: 'APPLY_SUGGESTIONS', payload: { suggestions } });
    setAnalyzing(false);
  };

  const workload = getTeamWorkload();
  const suggestionCount = state.cards.filter(
    c => c.suggestedPriority && c.suggestedPriority !== c.priority && c.columnId !== 'done'
  ).length;

  return (
    <header className="header">
      <div className="header__main">
      <div className="header__left">
        <div className="header__brand">
          <span className="header__logo">⬡</span>
          <div>
            <h1 className="header__title">Kanban</h1>
            <p className="header__sub">{project?.name || 'Project Board'}</p>
          </div>
        </div>

        <div className="header__stats">
          <Stat label="Total"    value={stats.total}    />
          <Stat label="Active"   value={stats.progress} accent="var(--accent-amber)" />
          <Stat label="Done"     value={stats.done}     accent="var(--accent-cyan)"  />
        </div>
      </div>

      <div className="header__right">
        <div className="header__search-wrap">
          <span className="header__search-icon">⌕</span>
          <input
            className="header__search"
            type="text"
            placeholder="Search cards…"
            value={filter.search}
            onChange={e => setFilter('search', e.target.value)}
          />
          {filter.search && (
            <button className="header__search-clear" onClick={() => setFilter('search', '')}>×</button>
          )}
        </div>

        <select
          className="header__select"
          value={filter.priority}
          onChange={e => setFilter('priority', e.target.value)}
        >
          <option value="all">All priorities</option>
          {PRIORITIES.map(p => (
            <option key={p.value} value={p.value}>{p.label}</option>
          ))}
        </select>

        <select
          className="header__select"
          value={filter.tag}
          onChange={e => setFilter('tag', e.target.value)}
        >
          <option value="all">All tags</option>
          {[...new Set([...TAGS, ...allTags])].map(t => (
            <option key={t} value={t}>{t}</option>
          ))}
        </select>

        <button
          className="header__btn header__btn--ai"
          onClick={handleSmartPriorityAll}
          disabled={analyzing}
          title="Analyze all active cards using due dates, dependencies, workload & goals"
        >
          <span>{analyzing ? '…' : '✦'}</span>
          {analyzing ? 'Analyzing…' : 'Smart Priority'}
          {suggestionCount > 0 && !analyzing && (
            <span className="header__ai-count">{suggestionCount}</span>
          )}
        </button>

        <button className="header__btn" onClick={onAddColumn}>
          <span>+</span> Add Column
        </button>
      </div>
      </div>

      {/* Project goals & team workload strip */}
      <div className="header__insights">
        <div className="header__goals">
          <span className="header__insights-label">Goals</span>
          {project?.goals?.map(g => (
            <span key={g.id} className="header__goal-chip">{g.title}</span>
          ))}
        </div>
        <div className="header__workload">
          <span className="header__insights-label">Workload</span>
          {workload.map(m => (
            <span key={m.id} className="header__workload-chip" style={{ color: m.color }}>
              {m.name.split(' ')[0]} · {m.activeCount}
            </span>
          ))}
        </div>
      </div>
    </header>
  );
}

function Stat({ label, value, accent }) {
  return (
    <div className="stat">
      <span className="stat__value" style={accent ? { color: accent } : {}}>{value}</span>
      <span className="stat__label">{label}</span>
    </div>
  );
}
