import React from 'react';
import { useKanban } from '../context/KanbanContext';
import { PRIORITIES, TAGS } from '../utils/helpers';
import './Header.css';

export default function Header({ onAddColumn }) {
  const { state, dispatch, allTags, stats } = useKanban();
  const { filter } = state;

  const setFilter = (key, value) => dispatch({ type: 'SET_FILTER', payload: { [key]: value } });

  return (
    <header className="header">
      <div className="header__left">
        <div className="header__brand">
          <span className="header__logo">⬡</span>
          <div>
            <h1 className="header__title">Kanban</h1>
            <p className="header__sub">Project Board</p>
          </div>
        </div>

        <div className="header__stats">
          <Stat label="Total"    value={stats.total}    />
          <Stat label="Active"   value={stats.progress} accent="var(--accent-amber)" />
          <Stat label="Done"     value={stats.done}     accent="var(--accent-cyan)"  />
        </div>
      </div>

      <div className="header__right">
        {/* Search */}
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

        {/* Priority filter */}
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

        {/* Tag filter */}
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

        {/* Add Column */}
        <button className="header__btn" onClick={onAddColumn}>
          <span>+</span> Add Column
        </button>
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
