import type { MatchResultSummary, SaveData } from '../game/types';

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  tier: 'bronze' | 'silver' | 'gold';
}

export const ACHIEVEMENTS: AchievementDef[] = [
  {
    id: 'first_victory',
    title: 'First Blood',
    description: 'Win your first match in any non-training mode.',
    tier: 'bronze',
  },
  {
    id: 'combo_artist',
    title: 'Combo Artist',
    description: 'Land a 5-hit combo or higher in a single match.',
    tier: 'bronze',
  },
  {
    id: 'parry_master',
    title: 'Parry Master',
    description: 'Execute a Just-Frame Parry to turn the tide.',
    tier: 'silver',
  },
  {
    id: 'guard_shatter',
    title: 'Guard Shatter',
    description: 'Break an opponent’s defense with a Guard Crush.',
    tier: 'silver',
  },
  {
    id: 'wall_breaker',
    title: 'Wall Breaker',
    description: 'Launch an opponent into a corner Wall Bounce.',
    tier: 'bronze',
  },
  {
    id: 'superstar',
    title: 'Superstar',
    description: 'Unleash a Max-Meter Super Finisher in combat.',
    tier: 'silver',
  },
  {
    id: 'untouchable',
    title: 'Untouchable',
    description: 'Win a round without taking a single point of damage.',
    tier: 'gold',
  },
  {
    id: 'survivor_five',
    title: 'Iron Will',
    description: 'Reach a 5-win streak in Survival mode.',
    tier: 'silver',
  },
  {
    id: 'arcade_champion',
    title: 'Arcade Champion',
    description: 'Clear the full Arcade ladder and defeat the final boss.',
    tier: 'gold',
  },
  {
    id: 'tournament_victor',
    title: 'Arena Sovereign',
    description: 'Win the 8-fighter single-elimination Tournament.',
    tier: 'gold',
  },
];

export function evaluateNewAchievements(
  save: SaveData,
  summary: MatchResultSummary,
  tournamentWon = false,
): string[] {
  const existing = new Set(save.unlockedAchievements ?? []);
  const unlocked: string[] = [];

  const grant = (id: string, condition: boolean) => {
    if (condition && !existing.has(id)) {
      existing.add(id);
      unlocked.push(id);
    }
  };

  grant('first_victory', summary.won || save.totalWins >= 1);
  grant('combo_artist', summary.maxCombo >= 5);
  grant('parry_master', (summary.parries ?? 0) >= 1);
  grant('guard_shatter', (summary.guardCrushes ?? 0) >= 1);
  grant('wall_breaker', (summary.wallBounces ?? 0) >= 1);
  grant('superstar', (summary.superFinishers ?? 0) >= 1);
  grant('untouchable', summary.perfectRounds >= 1);
  grant('survivor_five', Math.max(save.bestSurvivalStreak, summary.survivalWins) >= 5);
  grant('arcade_champion', summary.arcadeCompleted || save.arcadeVictories >= 1);
  grant('tournament_victor', tournamentWon || save.tournamentVictories >= 1);

  return unlocked;
}

export function getAchievementById(id: string): AchievementDef | undefined {
  return ACHIEVEMENTS.find((a) => a.id === id);
}
