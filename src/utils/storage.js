/**
 * QRC Lab — Local Persistence & Spaced-Repetition (SM-2 / FSRS-inspired) Engine
 */

const STORAGE_KEY = 'qrc-lab-state-v2';
const THEME_KEY = 'qrc-lab-theme';

function todayKey() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function defaultState() {
  return {
    lastChapter: null,
    chapterProgress: {}, // { [slug]: 0..100 }
    cards: {}, // { [cardId]: { unlocked, reps, intervalMin, ease, dueAt, lastRatedAt, lapses, status } }
    dailyStats: {
      date: todayKey(),
      reviewed: 0,
      newStudied: 0,
      streak: 0,
      lastStudyDate: null,
    },
  };
}

let cachedState = null;

export function loadState() {
  if (cachedState) return cachedState;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : defaultState();
    const state = { ...defaultState(), ...parsed };
    state.dailyStats = { ...defaultState().dailyStats, ...(parsed.dailyStats || {}) };
    if (state.dailyStats.date !== todayKey()) {
      // Check streak continuity
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const yKey = `${yesterday.getFullYear()}-${String(yesterday.getMonth() + 1).padStart(2, '0')}-${String(yesterday.getDate()).padStart(2, '0')}`;
      const keepStreak = state.dailyStats.lastStudyDate === yKey;
      state.dailyStats = {
        date: todayKey(),
        reviewed: 0,
        newStudied: 0,
        streak: keepStreak ? state.dailyStats.streak : 0,
        lastStudyDate: state.dailyStats.lastStudyDate,
      };
    }
    cachedState = state;
    return state;
  } catch {
    cachedState = defaultState();
    return cachedState;
  }
}

export function saveState(state = cachedState) {
  cachedState = state;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota errors in private browsing
  }
  window.dispatchEvent(new CustomEvent('qrc:state-changed'));
}

export function getTheme() {
  return document.documentElement.getAttribute('data-theme') || 'light';
}

export function toggleTheme() {
  const next = getTheme() === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  try {
    localStorage.setItem(THEME_KEY, next);
  } catch {}
  window.dispatchEvent(new CustomEvent('qrc:theme-changed', { detail: { theme: next } }));
  return next;
}

export function recordChapterProgress(slug, percent) {
  const state = loadState();
  const prev = state.chapterProgress[slug] || 0;
  const next = Math.max(prev, Math.min(100, Math.round(percent)));
  state.lastChapter = slug;
  if (next !== prev || state.lastChapter !== slug) {
    state.chapterProgress[slug] = next;
    saveState(state);
  }
}

export function unlockCard(cardId) {
  const state = loadState();
  if (!state.cards[cardId]) {
    state.cards[cardId] = {
      unlocked: true,
      reps: 0,
      intervalMin: 0,
      ease: 2.5,
      dueAt: Date.now(),
      lastRatedAt: null,
      lapses: 0,
      status: 'new',
    };
    saveState(state);
  }
  return state.cards[cardId];
}

export function unlockCardsBatch(cardIds) {
  const state = loadState();
  let changed = false;
  const now = Date.now();
  for (const id of cardIds) {
    if (!state.cards[id]) {
      state.cards[id] = {
        unlocked: true,
        reps: 0,
        intervalMin: 0,
        ease: 2.5,
        dueAt: now,
        lastRatedAt: null,
        lapses: 0,
        status: 'new',
      };
      changed = true;
    }
  }
  if (changed) saveState(state);
}

/**
 * Preview next interval string for ratings 1 (Again), 2 (Hard), 3 (Good), 4 (Easy)
 */
export function computeNextSchedule(cardState, rating) {
  const cur = cardState || { reps: 0, intervalMin: 0, ease: 2.5, lapses: 0 };
  let { reps, intervalMin, ease, lapses } = cur;

  if (rating === 1) {
    // Again
    return {
      reps: 0,
      intervalMin: 1,
      ease: Math.max(1.3, ease - 0.2),
      lapses: lapses + 1,
      status: 'learning',
      label: '1m',
    };
  }
  if (rating === 2) {
    // Hard
    const nextMin = reps === 0 ? 5 : Math.max(10, Math.round(intervalMin * 1.2));
    return {
      reps: Math.max(1, reps),
      intervalMin: nextMin,
      ease: Math.max(1.3, ease - 0.15),
      lapses,
      status: nextMin >= 1440 * 3 ? 'mastered' : 'learning',
      label: formatInterval(nextMin),
    };
  }
  if (rating === 3) {
    // Good
    let nextMin;
    if (reps === 0) nextMin = 10;
    else if (reps === 1) nextMin = 1440; // 1 day
    else nextMin = Math.round(intervalMin * ease);
    return {
      reps: reps + 1,
      intervalMin: nextMin,
      ease,
      lapses,
      status: nextMin >= 1440 * 3 ? 'mastered' : 'learning',
      label: formatInterval(nextMin),
    };
  }
  // Easy (4)
  let nextMin;
  if (reps === 0) nextMin = 1440 * 4; // 4 days
  else nextMin = Math.round(Math.max(1440 * 2, intervalMin * ease * 1.35));
  return {
    reps: reps + 1,
    intervalMin: nextMin,
    ease: Math.min(3.2, ease + 0.15),
    lapses,
    status: 'mastered',
    label: formatInterval(nextMin),
  };
}

export function formatInterval(mins) {
  if (mins < 60) return `${Math.max(1, Math.round(mins))}m`;
  if (mins < 1440) return `${Math.round(mins / 60)}h`;
  const days = Math.round(mins / 1440);
  if (days < 30) return `${days}d`;
  return `${Math.round(days / 30)}mo`;
}

export function rateCard(cardId, rating) {
  const state = loadState();
  const prev = state.cards[cardId];
  const wasNew = !prev || prev.reps === 0;
  const sched = computeNextSchedule(prev, rating);
  const now = Date.now();

  state.cards[cardId] = {
    unlocked: true,
    reps: sched.reps,
    intervalMin: sched.intervalMin,
    ease: sched.ease,
    lapses: sched.lapses,
    status: sched.status,
    lastRatedAt: now,
    dueAt: now + sched.intervalMin * 60 * 1000,
  };

  state.dailyStats.reviewed += 1;
  if (wasNew) state.dailyStats.newStudied += 1;
  if (state.dailyStats.lastStudyDate !== todayKey()) {
    state.dailyStats.streak = (state.dailyStats.streak || 0) + 1;
    state.dailyStats.lastStudyDate = todayKey();
  }

  saveState(state);
  return state.cards[cardId];
}

export function getDeckSummary(allCards) {
  const state = loadState();
  const now = Date.now();
  let unlocked = 0;
  let due = 0;
  let learning = 0;
  let mastered = 0;

  for (const c of allCards) {
    const st = state.cards[c.id];
    if (!st || !st.unlocked) continue;
    unlocked++;
    if (st.status === 'mastered') mastered++;
    else if (st.reps > 0) learning++;
    if (st.dueAt <= now) due++;
  }

  return {
    total: allCards.length,
    unlocked,
    due,
    learning,
    mastered,
    reviewedToday: state.dailyStats.reviewed,
    streak: state.dailyStats.streak,
  };
}

export function exportProgressJSON() {
  return JSON.stringify(loadState(), null, 2);
}

export function resetAllProgress() {
  cachedState = defaultState();
  saveState(cachedState);
}
