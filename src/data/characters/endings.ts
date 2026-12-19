import type { FighterId } from '../../game/types';

export interface FighterEnding {
  epilogueTitle: string;
  story: string;
  closingLine: string;
}

export const FIGHTER_ENDINGS: Record<FighterId, FighterEnding> = {
  kairo: {
    epilogueTitle: 'Calm Waters of the Peak',
    story:
      'Standing beneath the roaring falls where his training began, Kairo bows to the empty wooden bridge. The trophy stays at the shrine — true mastery needs no crown, only a steady breath for tomorrow’s challenger.',
    closingLine: 'The tournament ends. Discipline never does.',
  },
  bruno: {
    epilogueTitle: 'King of the Iron Foundry',
    story:
      'With the heavy belt slung over his gauntlets, Bruno marches back to Metro Docks as cranes sound their horns across the harbor. The neighborhood foundry never cheered louder — tonight, everybody eats free.',
    closingLine: 'Built tough, proved tougher.',
  },
  akira: {
    epilogueTitle: 'Beyond the Mist Ridge',
    story:
      'Before the confetti finishes falling, Akira vanishes onto the pagoda roof like a whisper of wind. Only a single blue scarf ribbon drifts down onto the podium beside the engraved champion crest.',
    closingLine: 'Fastest step leaves no footprints.',
  },
  viktor: {
    epilogueTitle: 'Undisputed of the North',
    story:
      'Viktor hoists the Arena cup high above the underground iron lights, shaking hands with every defeated rival in the ring. Word quickly spreads north: the veteran champion still has one more era left in him.',
    closingLine: 'Respect is earned inside the circle.',
  },
  maya: {
    epilogueTitle: 'Lights Above Harbor Heights',
    story:
      'On the midnight rooftop overlooking the skyline, Maya kicks off her wraps and opens the city’s first open-air martial arts gym. Young fighters line up before sunrise to learn the crescent kick that won the world.',
    closingLine: 'Fast feet, bright future.',
  },
  ryuzen: {
    epilogueTitle: 'Blade Returned to the Scabbard',
    story:
      'Beneath drifting cherry blossoms at Cloudpeak Shrine, Ryuzen sets the katana gently across its lacquer stand. Having faced speed, flame, and shadow alike, his vow to protect the valley is finally complete.',
    closingLine: 'Quiet steel endures every storm.',
  },
  blaze: {
    epilogueTitle: 'No Ceiling on the Skyline',
    story:
      'Cameras flash across the metro docks as Blaze leaps onto the floodlight truss to hype up the cheering crowd. The street fighter didn’t just win the title — he turned the whole arena into his stage.',
    closingLine: 'Stay loud. Keep burning bright.',
  },
  shadow: {
    epilogueTitle: 'Crown of the Eclipse',
    story:
      'The lanterns along the ancient walls dim as Shadow claims the silent throne of the Eclipse Vault. Warriors from distant peaks already whisper plans to storm the arena next year — and Shadow waits in the dark.',
    closingLine: 'Every light casts a rival.',
  },
};
