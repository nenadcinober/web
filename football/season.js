'use strict';

// The league and the cup: plain data that can be saved as it is, and what happens to it. The
// matches of the others are not played but drawn from how strong the two sides are.

const ROUND_NAMES = ['ČETVRTFINALE', 'POLUFINALE', 'FINALE'];

const pick = (list, weight) => {
  let r = Math.random() * list.reduce((sum, v) => sum + weight(v), 0);
  return list.find(v => (r -= weight(v)) < 0) || list[list.length - 1];
};

function shuffled(list) {
  const rest = list.slice(), out = [];
  while (rest.length) out.push(rest.splice(Math.floor(Math.random() * rest.length), 1)[0]);
  return out;
}

// A match is { teams: [a, b], score, pens, scorers: [[team, name]] }; score is null until played.
const fixture = (a, b) => ({ teams: [a, b], score: null, pens: null, scorers: [] });

function newSeason(kind, you) {
  const order = shuffled(TEAMS.map(t => t.id));
  return { kind, you, round: 0, rounds: kind === 'league' ? leagueRounds(order) : [cupRound(order)] };
}

// everyone meets everyone once: the first stays put and the rest move round the table
function leagueRounds([fixed, ...ring]) {
  return ring.map((_, r) => {
    const turn = [...ring.slice(r), ...ring.slice(0, r)], half = turn.length / 2 | 0;
    return [fixture(fixed, turn[0]), ...Array.from({ length: half }, (_, i) => fixture(turn[i + 1], turn[turn.length - 1 - i]))];
  });
}

function cupRound(teams) {
  return Array.from({ length: teams.length / 2 }, (_, i) => fixture(teams[i * 2], teams[i * 2 + 1]));
}

const winnerOf = ({ teams, score, pens }) => {
  const [a, b] = pens && score[0] === score[1] ? pens : score;
  return a === b ? null : teams[a > b ? 0 : 1];
};

const isOver = s => s.round >= s.rounds.length;
const yourMatch = s => isOver(s) ? null : s.rounds[s.round].find(m => m.teams.includes(s.you)) || null;

// Your match has been played: score and pens with your side first. The others play theirs, and
// a cup you are out of is played to its end.
function finishRound(s, score, pens, scorers) {
  const mine = yourMatch(s), first = mine.teams[0] === s.you;
  const turned = pair => pair && (first ? pair : [pair[1], pair[0]]);
  Object.assign(mine, { score: turned(score), pens: turned(pens), scorers });
  do {
    for (const m of s.rounds[s.round]) if (!m.score) drawResult(m, s.kind === 'cup');
    s.round++;
    if (s.kind === 'cup' && s.rounds[s.round - 1].length > 1) s.rounds.push(cupRound(s.rounds[s.round - 1].map(winnerOf)));
  } while (!isOver(s) && !yourMatch(s));
}

function drawResult(m, knockout) {
  const [a, b] = m.teams.map(id => strength(TEAMS[id]));
  m.score = [goalsFor(a - b), goalsFor(b - a)];
  m.scorers = m.teams.flatMap((id, i) => Array.from({ length: m.score[i] }, () => [id, likelyScorer(TEAMS[id])]));
  if (knockout && m.score[0] === m.score[1]) m.pens = Math.random() < 0.5 ? [5, 4] : [3, 4];
}

// Poisson: the stronger side may expect more
function goalsFor(edge) {
  const limit = Math.exp(-1.3 * Math.exp(edge * 0.28));
  let n = 0;
  for (let p = Math.random(); p > limit; p *= Math.random()) n++;
  return n;
}

const likelyScorer = ({ players }) => pick(players.slice(1), p => p.shot * (p === players[6] ? 3 : players.indexOf(p) > 2 ? 1 : 0.3)).name;

function table(s) {
  const rows = TEAMS.map(({ id }) => ({ id, played: 0, won: 0, drawn: 0, lost: 0, scored: 0, against: 0, points: 0 }));
  for (const m of s.rounds.flat()) {
    if (!m.score) continue;
    m.teams.forEach((id, i) => {
      const row = rows[id], us = m.score[i], them = m.score[1 - i];
      row.played++;
      row.scored += us;
      row.against += them;
      row[us > them ? 'won' : us < them ? 'lost' : 'drawn']++;
      row.points += us > them ? 3 : us === them ? 1 : 0;
    });
  }
  return rows.sort((a, b) => b.points - a.points || (b.scored - b.against) - (a.scored - a.against) || b.scored - a.scored || a.id - b.id);
}

function champion(s) {
  if (!isOver(s)) return null;
  return s.kind === 'league' ? table(s)[0].id : winnerOf(s.rounds[s.rounds.length - 1][0]);
}

function topScorers(s, count) {
  const goals = new Map();
  for (const [id, name] of s.rounds.flat().flatMap(m => m.scorers)) {
    const key = `${id} ${name}`;
    goals.set(key, { id, name, goals: (goals.has(key) ? goals.get(key).goals : 0) + 1 });
  }
  return [...goals.values()].sort((a, b) => b.goals - a.goals).slice(0, count);
}

// ---- what is remembered between visits: your team, the difficulty, both competitions ----

const SAVE_KEY = 'football.save.v1';

// saved by this version of the game, and something the screens can show
function isSound(s, kind) {
  try {
    return s.kind === kind && isTeam(s.you) && s.rounds.flat().every(m => m.teams.every(isTeam)) && Boolean(isOver(s) ? TEAMS[champion(s)] : yourMatch(s)) && topScorers(s, 1) && table(s).length > 0;
  } catch (e) {
    return false;
  }
}

const Save = {
  team: 0,
  level: 1,
  league: null,
  cup: null,

  read() {
    try {
      const { team, level, league, cup } = JSON.parse(localStorage.getItem(SAVE_KEY)) || {};
      if (isTeam(team)) this.team = team;
      if (CPU_LEVELS[level]) this.level = level;
      this.league = isSound(league, 'league') ? league : null;
      this.cup = isSound(cup, 'cup') ? cup : null;
    } catch (e) { /* storage is off or holds nonsense: start afresh */ }
  },

  write() {
    const { team, level, league, cup } = this;
    try { localStorage.setItem(SAVE_KEY, JSON.stringify({ team, level, league, cup })); } catch (e) { /* storage is off */ }
  },
};
