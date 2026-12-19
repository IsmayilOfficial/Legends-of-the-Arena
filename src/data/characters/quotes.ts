import type { FighterId } from '../../game/types';

export interface FighterQuoteSet {
  general: string[];
  rivals: Partial<Record<FighterId, string>>;
}

export const FIGHTER_QUOTES: Record<FighterId, FighterQuoteSet> = {
  kairo: {
    general: [
      'A calm current splits even the hardest stone.',
      'Master your breath before you master your fists.',
    ],
    rivals: {
      blaze: 'Wildfire fades when it runs out of focus, Blaze.',
      shadow: 'Even deep darkness gives way to clear water.',
      bruno: 'Strength without balance topples on its own.',
    },
  },
  bruno: {
    general: [
      'When these gauntlets hit the deck, stay down!',
      'Built like iron, hits like a falling crane.',
    ],
    rivals: {
      viktor: 'Only one heavyweight owns this arena, Viktor!',
      akira: 'All that jumping around and you still got flattened.',
      kairo: 'Nice stance, kid. Shame it didn’t stop a quake.',
    },
  },
  akira: {
    general: [
      'You blinked — and the wind took everything.',
      'Speed writes the ending before your guard rises.',
    ],
    rivals: {
      shadow: 'The mist leaves no room for cheap phantom tricks.',
      ryuzen: 'Steel is sharp, samurai, yet slower than a gale.',
      bruno: 'Too heavy to catch a shadow on the wind.',
    },
  },
  viktor: {
    general: [
      'The northern ring forged champions, not excuses.',
      'Next time, stay outside arm’s reach!',
    ],
    rivals: {
      bruno: 'Respect the lariat! Better luck in the rematch.',
      maya: 'Crisp kicks, fighter. One grab still seals the round.',
      blaze: 'All that heat couldn’t escape the iron grip.',
    },
  },
  maya: {
    general: [
      'Two steps ahead, one crescent kick to finish.',
      'Keep your guard high — my heels don’t miss.',
    ],
    rivals: {
      akira: 'Fast hands, ninja. My footwork is still quicker.',
      viktor: 'You can’t throw what never stays still!',
      kairo: 'Solid fundamentals! Let’s spar again soon.',
    },
  },
  ryuzen: {
    general: [
      'One clean cut outweighs a thousand reckless swings.',
      'Honor your opponent by giving them your finest blade.',
    ],
    rivals: {
      shadow: 'A blade forged in stillness pierces any illusion.',
      akira: 'Speed without discipline scatters like leaves.',
      blaze: 'Anger blunts the edge before the duel even starts.',
    },
  },
  blaze: {
    general: [
      'Feel the scorch? That’s only half throttle!',
      'Stand back — the street champion runs the show.',
    ],
    rivals: {
      kairo: 'Keep your river calm; my flare boils right through!',
      ryuzen: 'Cool sword, old timer. Still melted under pressure.',
      shadow: 'Bring all the shadows you want — light burns brighter!',
    },
  },
  shadow: {
    general: [
      'The match ended the moment you lost sight of me.',
      'Silence claims every challenger inside the vault.',
    ],
    rivals: {
      ryuzen: 'Your blade guards the front. My strike comes behind.',
      kairo: 'Discipline slows your pulse just enough for me.',
      akira: 'You move with the wind. I disappear inside it.',
    },
  },
};

export function getVictoryQuote(winnerId: FighterId, loserId: FighterId): string {
  const set = FIGHTER_QUOTES[winnerId];
  const rivalLine = set.rivals[loserId];
  if (rivalLine) return rivalLine;
  const idx = (winnerId.length + loserId.length) % set.general.length;
  return set.general[idx];
}
