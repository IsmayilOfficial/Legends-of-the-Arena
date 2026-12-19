import { FIGHTER_ROSTER } from '../../data/characters/roster';
import type { FighterId } from '../types';

export interface TournamentMatch {
  id: string;
  round: 'quarter' | 'semi' | 'final';
  p1: FighterId | null;
  p2: FighterId | null;
  winner: FighterId | null;
}

export interface TournamentBracket {
  playerId: FighterId;
  quarters: TournamentMatch[];
  semis: TournamentMatch[];
  final: TournamentMatch;
  champion: FighterId | null;
  eliminated: boolean;
}

function shuffle<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function pickCpuWinner(a: FighterId, b: FighterId): FighterId {
  const fA = FIGHTER_ROSTER.find((f) => f.id === a);
  const fB = FIGHTER_ROSTER.find((f) => f.id === b);
  const powerA = fA ? fA.stats.power + fA.stats.speed + fA.stats.defense : 20;
  const powerB = fB ? fB.stats.power + fB.stats.speed + fB.stats.defense : 20;
  const total = powerA + powerB;
  return Math.random() * total < powerA ? a : b;
}

export function createTournamentBracket(playerId: FighterId): TournamentBracket {
  const others = shuffle(
    FIGHTER_ROSTER.map((f) => f.id).filter((id) => id !== playerId),
  );
  const seeds: FighterId[] = [playerId, ...others];

  const quarters: TournamentMatch[] = [
    { id: 'q1', round: 'quarter', p1: seeds[0], p2: seeds[1], winner: null },
    { id: 'q2', round: 'quarter', p1: seeds[2], p2: seeds[3], winner: null },
    { id: 'q3', round: 'quarter', p1: seeds[4], p2: seeds[5], winner: null },
    { id: 'q4', round: 'quarter', p1: seeds[6], p2: seeds[7], winner: null },
  ];

  const semis: TournamentMatch[] = [
    { id: 's1', round: 'semi', p1: null, p2: null, winner: null },
    { id: 's2', round: 'semi', p1: null, p2: null, winner: null },
  ];

  const final: TournamentMatch = {
    id: 'f1',
    round: 'final',
    p1: null,
    p2: null,
    winner: null,
  };

  return {
    playerId,
    quarters,
    semis,
    final,
    champion: null,
    eliminated: false,
  };
}

export function getNextPlayerMatch(bracket: TournamentBracket): TournamentMatch | null {
  if (bracket.champion || bracket.eliminated) return null;
  const all = [...bracket.quarters, ...bracket.semis, bracket.final];
  return (
    all.find(
      (m) =>
        m.winner === null &&
        m.p1 !== null &&
        m.p2 !== null &&
        (m.p1 === bracket.playerId || m.p2 === bracket.playerId),
    ) ?? null
  );
}

export function advanceTournamentBracket(
  bracket: TournamentBracket,
  playerWon: boolean,
): TournamentBracket {
  const quarters = bracket.quarters.map((m) => ({ ...m }));
  const semis = bracket.semis.map((m) => ({ ...m }));
  const final = { ...bracket.final };

  const active = getNextPlayerMatch({ ...bracket, quarters, semis, final });
  if (!active) return bracket;

  const opponentId = active.p1 === bracket.playerId ? active.p2! : active.p1!;
  const winnerId = playerWon ? bracket.playerId : opponentId;

  const applyWinner = (m: TournamentMatch) => {
    if (m.id === active.id) m.winner = winnerId;
  };
  quarters.forEach(applyWinner);
  semis.forEach(applyWinner);
  applyWinner(final);

  // Auto-resolve any unplayed CPU-only matches in the current round
  if (active.round === 'quarter') {
    for (const q of quarters) {
      if (q.winner === null && q.p1 && q.p2) {
        q.winner = pickCpuWinner(q.p1, q.p2);
      }
    }
    semis[0].p1 = quarters[0].winner;
    semis[0].p2 = quarters[1].winner;
    semis[1].p1 = quarters[2].winner;
    semis[1].p2 = quarters[3].winner;
  } else if (active.round === 'semi') {
    for (const s of semis) {
      if (s.winner === null && s.p1 && s.p2) {
        s.winner = pickCpuWinner(s.p1, s.p2);
      }
    }
    final.p1 = semis[0].winner;
    final.p2 = semis[1].winner;
  }

  let champion: FighterId | null = final.winner;
  const eliminated = !playerWon;

  // If player was eliminated earlier, simulate the rest to crown a CPU champion
  if (eliminated && !champion) {
    for (const s of semis) {
      if (s.winner === null && s.p1 && s.p2) {
        s.winner = pickCpuWinner(s.p1, s.p2);
      }
    }
    if (!final.p1 && semis[0].winner) final.p1 = semis[0].winner;
    if (!final.p2 && semis[1].winner) final.p2 = semis[1].winner;
    if (!final.winner && final.p1 && final.p2) {
      final.winner = pickCpuWinner(final.p1, final.p2);
    }
    champion = final.winner;
  }

  return {
    playerId: bracket.playerId,
    quarters,
    semis,
    final,
    champion,
    eliminated,
  };
}
