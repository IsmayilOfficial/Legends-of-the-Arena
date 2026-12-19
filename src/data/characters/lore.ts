import type { FighterId } from '../../game/types';

export interface FighterLoreProfile {
  fullName: string;
  fightingStyle: string;
  height: string;
  weight: string;
  affiliation: string;
  bloodTypeOrSign: string;
  likes: string;
  dislikes: string;
  homeStageName: string;
  backstory: string[];
  victoryPoseName: string;
  victoryPoseNote: string;
  unlockHint: string;
}

export const FIGHTER_LORE: Record<FighterId, FighterLoreProfile> = {
  kairo: {
    fullName: 'Kairo Hayashi',
    fightingStyle: 'Tide-Flow Martial Arts (Suiryū-Ken)',
    height: '179 cm (5\'10")',
    weight: '76 kg (168 lbs)',
    affiliation: 'Emerald Valley Sanctuary',
    bloodTypeOrSign: 'Type O',
    likes: 'Dawn meditation beneath cold waterfalls, roasted green tea',
    dislikes: 'Reckless arrogance, wasted breath in battle',
    homeStageName: 'Waterfall Forest',
    backstory: [
      'Raised on the mist-slick cedar bridges of Emerald Valley, Kairo spent ten winters striking against falling river currents until his palms could project condensed ki shockwaves.',
      'He enters the Arena not for prize money or fame, but to test whether his calm fundamentals can withstand fighters forged by street brawls, steel, and shadow.',
    ],
    victoryPoseName: 'Calm Current Salute',
    victoryPoseNote: 'Centers his stance, raises one fist skyward in salute, and lets focused azure ki settle around his shoulders.',
    unlockHint: 'Unlocked by default as the Arena Starter Exhibit.',
  },
  bruno: {
    fullName: 'Bruno Kovacs',
    fightingStyle: 'Foundry Heavyweight Pugilism',
    height: '198 cm (6\'6")',
    weight: '128 kg (282 lbs)',
    affiliation: 'Iron Foundry Dockworkers Union',
    bloodTypeOrSign: 'Type B',
    likes: 'Cast-iron kettlebells, shipyard brass bands, harbor stew',
    dislikes: 'Runaway speedsters, crooked promoters',
    homeStageName: 'Underground Arena',
    backstory: [
      'Before stepping onto tournament decks, Bruno worked twelve-hour shifts riveting hull plates at the Metro Docks, wearing reinforced brass-knuckle gauntlets to haul anchor chains.',
      'When corporate syndicates threatened to demolish the neighborhood foundry, Bruno entered the Legends circuit to win the championship purse and buy the yard outright.',
    ],
    victoryPoseName: 'Foundry Hammer Smash',
    victoryPoseNote: 'Slams his twin iron gauntlets together and hoists a roaring championship flex that shakes the stage floor.',
    unlockHint: 'Win a match as Bruno, defeat him in combat, or clear 1 of his Combo Trials.',
  },
  akira: {
    fullName: 'Akira Kazama',
    fightingStyle: 'Mist Ridge Shinobi Arts',
    height: '171 cm (5\'7")',
    weight: '61 kg (134 lbs)',
    affiliation: 'Mist Ridge Watchers',
    bloodTypeOrSign: 'Type A',
    likes: 'Mountain wind chimes, folded parchment origami',
    dislikes: 'Heavy armor, slow-paced standoffs',
    homeStageName: 'Mountain Dojo',
    backstory: [
      'Trained along sheer cliffside bamboo scaffolds above Mist Ridge, Akira learned to cross rooftops without disturbing a single pine needle and throw twin kunai mid-dash.',
      'A stolen scroll bearing the Mist clan seal surfaced inside Shadow’s Eclipse Vault, drawing Akira out of seclusion and into the heart of the Arena.',
    ],
    victoryPoseName: 'Windstep Kunai Twirl',
    victoryPoseNote: 'Lands lightly from an unseen perch, snaps her sapphire scarf in the breeze, and salutes with a gleaming kunai.',
    unlockHint: 'Win a match as Akira, defeat her in combat, or clear 1 of her Combo Trials.',
  },
  viktor: {
    fullName: 'Viktor Volkov',
    fightingStyle: 'Northern Ring Sambo & Catch Wrestling',
    height: '194 cm (6\'4")',
    weight: '119 kg (262 lbs)',
    affiliation: 'Northern Steel Circuit',
    bloodTypeOrSign: 'Type O',
    likes: 'Clean grappling exchanges, roaring underground crowds',
    dislikes: 'Low blows, fighters who duck a rematch',
    homeStageName: 'Underground Arena',
    backstory: [
      'A three-time champion of the frozen Northern Ring, Viktor fought under flickering cage floodlights against opponents twice his size—never once tapping out.',
      'Drawn south by rumors of Bruno’s unbeatable lariat and Shadow’s mysterious vault, Viktor brings honest iron-grip wrestling to the world stage.',
    ],
    victoryPoseName: 'Champion Lariat Roar',
    victoryPoseNote: 'Throws both arms wide in a classic pro-ring roar while crimson battle aura flares around his shoulders.',
    unlockHint: 'Win a match as Viktor, defeat him in combat, or clear 1 of his Combo Trials.',
  },
  maya: {
    fullName: 'Maya Srisai',
    fightingStyle: 'Muay Thai & Rooftop Kickboxing',
    height: '173 cm (5\'8")',
    weight: '63 kg (139 lbs)',
    affiliation: 'Harbor Heights Athletics',
    bloodTypeOrSign: 'Type AB',
    likes: 'Neon night runs, mango sticky rice, crisp shin pads',
    dislikes: 'Stiff postures, underestimated challengers',
    homeStageName: 'City Rooftop',
    backstory: [
      'Growing up above the neon skylines of Harbor Heights, Maya turned empty helipads into makeshift training rings, honing double crescent kicks against gale-force coastal winds.',
      'She enters Legends of the Arena to earn funding for an open-door youth gym—and to prove technical footwork outclasses brute force.',
    ],
    victoryPoseName: 'Skyline Crescent Bow',
    victoryPoseNote: 'Snaps a crisp high-guard kick salute before flashing a confident grin under the arena lights.',
    unlockHint: 'Win a match as Maya, defeat her in combat, or clear 1 of her Combo Trials.',
  },
  ryuzen: {
    fullName: 'Ryuzen Takeda',
    fightingStyle: 'Cloudpeak Iaido Swordsmanship',
    height: '183 cm (6\'0")',
    weight: '81 kg (178 lbs)',
    affiliation: 'Cloudpeak Shrine',
    bloodTypeOrSign: 'Type A',
    likes: 'Drifting sakura petals, whetstone polishing, ink calligraphy',
    dislikes: 'Dishonorable ambushes, undisciplined rage',
    homeStageName: 'Mountain Dojo',
    backstory: [
      'Guardian of the ancient Cloudpeak Shrine, Ryuzen wields a folded-steel blade forged to slice vacuum waves across the veranda without leaving its balance.',
      'Seeing the tournament tainted by Shadow’s covert syndicate, he descended from the peaks to restore old-world honor to the Arena.',
    ],
    victoryPoseName: 'Sakura Blade Guard',
    victoryPoseNote: 'Raises his katana cleanly skyward in ceremonial reverence while sakura-tinted aura drifts from the edge.',
    unlockHint: 'Win a match as Ryuzen, defeat him in combat, or clear 1 of his Combo Trials.',
  },
  blaze: {
    fullName: 'Marcus "Blaze" Vance',
    fightingStyle: 'Metro Street Brawling & Flare Boxing',
    height: '181 cm (5\'11")',
    weight: '79 kg (174 lbs)',
    affiliation: 'Metro Docks Street League',
    bloodTypeOrSign: 'Type B',
    likes: 'Synth-rock mixtapes, rooftop spotlights, bold comebacks',
    dislikes: 'Play-it-safe turtles, early curfews',
    homeStageName: 'City Rooftop',
    backstory: [
      'Unbeaten in midnight dockside street bouts, Blaze turns friction and adrenaline into superheated uppercuts that ignite the air around his studded gauntlets.',
      'He treats every match like a headlining concert—daring disciplined masters like Kairo and Ryuzen to keep pace with his rushdown tempo.',
    ],
    victoryPoseName: 'Supernova Fist Pump',
    victoryPoseNote: 'Pumps a blazing gauntlet straight toward the rafters as golden-orange sparks crackle at his headband tails.',
    unlockHint: 'Win a match as Blaze, defeat him in combat, or clear 1 of his Combo Trials.',
  },
  shadow: {
    fullName: 'Identity Classified ("Shadow")',
    fightingStyle: 'Eclipse Vault Phantom Assassination',
    height: '182 cm (6\'0")',
    weight: '74 kg (163 lbs)',
    affiliation: 'Eclipse Vault Syndicate',
    bloodTypeOrSign: 'Unknown',
    likes: 'Zero-light chambers, silent blades, worthy rivals',
    dislikes: 'Bright interrogations, predictable footwork',
    homeStageName: 'Ancient Temple',
    backstory: [
      'Ruling the shadowy brackets behind Legends of the Arena, Shadow only steps onto the Courtyard of Embers when a challenger clears the entire ladder.',
      'Using blink-step illusions and crimson-edged kunai, Shadow tests whether the tournament’s champion has the nerve to strike what cannot be seen.',
    ],
    victoryPoseName: 'Eclipse Vanish Stance',
    victoryPoseNote: 'Crosses twin phantom kunai under a crimson hood glow as dark eclipse energy spirals upward.',
    unlockHint: 'Win a match as Shadow, defeat them at the top of Arcade/versus, or clear 1 of their Combo Trials.',
  },
};
