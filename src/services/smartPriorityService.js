/**
 * Smart Priority Assignment — analyzes due dates, dependencies,
 * team workload, and project goals to suggest High / Medium / Low priority.
 */

const DONE_COLUMN = 'done';

function daysUntil(isoDate, now = new Date()) {
  return (new Date(isoDate) - now) / 86_400_000;
}

function scoreDueDate(dueDate, now) {
  const days = daysUntil(dueDate, now);
  if (days < 0) return { delta: 40, note: `Overdue by ${Math.abs(Math.floor(days))} day(s)` };
  if (days <= 2) return { delta: 35, note: 'Due within 2 days' };
  if (days <= 7) return { delta: 20, note: 'Due within a week' };
  if (days <= 14) return { delta: 10, note: 'Due within two weeks' };
  if (days > 30) return { delta: -15, note: 'Due date is more than 30 days away' };
  return { delta: 0, note: null };
}

function scoreDependencies(card, cards) {
  let delta = 0;
  const notes = [];

  const dependents = cards.filter(
    c => c.id !== card.id && c.columnId !== DONE_COLUMN && c.dependsOn?.includes(card.id)
  );
  if (dependents.length > 0) {
    delta += 15 + dependents.length * 5;
    notes.push(`Blocking ${dependents.length} other task(s)`);
  }

  const incompleteDeps = (card.dependsOn || []).filter(depId => {
    const dep = cards.find(c => c.id === depId);
    return dep && dep.columnId !== DONE_COLUMN;
  });
  if (incompleteDeps.length > 0) {
    delta -= 8;
    notes.push(`Waiting on ${incompleteDeps.length} incomplete dependency`);
  }

  return { delta, notes };
}

function scoreWorkload(card, cards) {
  if (!card.assigneeId) return { delta: 0, note: null };

  const active = cards.filter(
    c => c.assigneeId === card.assigneeId && c.columnId !== DONE_COLUMN && c.id !== card.id
  );
  if (active.length >= 5) return { delta: -12, note: 'Assignee has heavy workload (5+ active tasks)' };
  if (active.length >= 3) return { delta: -6, note: 'Assignee has moderate workload (3+ active tasks)' };
  return { delta: 0, note: null };
}

function scoreGoals(card, goals) {
  if (!goals?.length) return { delta: 0, note: null };

  const text = `${card.title} ${card.description} ${card.tag}`.toLowerCase();
  const matches = goals.filter(goal => {
    const titleMatch = text.includes(goal.title.toLowerCase());
    const keywordMatch = (goal.keywords || []).some(kw => text.includes(kw.toLowerCase()));
    return titleMatch || keywordMatch;
  });

  if (!matches.length) return { delta: 0, note: null };

  const top = matches.reduce((best, g) => (g.weight > best.weight ? g : best), matches[0]);
  return {
    delta: top.weight * 12,
    note: `Aligns with project goal: "${top.title}"`,
  };
}

function scoreColumn(card) {
  if (card.columnId === 'progress') return { delta: 8, note: 'Already in progress — finish before starting new work' };
  if (card.columnId === 'review') return { delta: 5, note: 'In review — close out soon' };
  return { delta: 0, note: null };
}

function scoreToPriority(score) {
  if (score >= 65) return 'high';
  if (score >= 35) return 'medium';
  return 'low';
}

/**
 * Analyze a single card and return a priority suggestion with reasoning.
 */
export function suggestPriority(card, { cards = [], project = {}, now = new Date() } = {}) {
  let score = 50;
  const factors = [];

  if (card.dueDate) {
    const { delta, note } = scoreDueDate(card.dueDate, now);
    score += delta;
    if (note) factors.push(note);
  }

  const deps = scoreDependencies(card, cards);
  score += deps.delta;
  factors.push(...deps.notes);

  const workload = scoreWorkload(card, cards);
  score += workload.delta;
  if (workload.note) factors.push(workload.note);

  const goals = scoreGoals(card, project.goals);
  score += goals.delta;
  if (goals.note) factors.push(goals.note);

  const column = scoreColumn(card);
  score += column.delta;
  if (column.note) factors.push(column.note);

  const suggestedPriority = scoreToPriority(score);

  return {
    suggestedPriority,
    score: Math.round(score),
    reasoning: factors.length
      ? factors.join('. ') + '.'
      : 'No strong signals — defaulting to medium priority.',
  };
}

/**
 * Analyze all active (non-done) cards.
 */
export function suggestAllPriorities({ cards = [], project = {} } = {}) {
  const active = cards.filter(c => c.columnId !== DONE_COLUMN);
  return active.map(card => ({
    cardId: card.id,
    ...suggestPriority(card, { cards, project }),
  }));
}

/**
 * Simulate brief AI processing delay for UX feedback.
 */
export function analyzeWithDelay(card, context, delayMs = 700) {
  return new Promise(resolve => {
    setTimeout(() => resolve(suggestPriority(card, context)), delayMs);
  });
}

export function analyzeAllWithDelay(context, delayMs = 900) {
  return new Promise(resolve => {
    setTimeout(() => resolve(suggestAllPriorities(context)), delayMs);
  });
}
