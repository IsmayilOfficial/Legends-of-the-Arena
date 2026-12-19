import type { AttackKind, FighterId } from '../game/types';

export interface ComboTrialStep {
  attack: AttackKind;
  label: string;
  inputHint: string;
}

export interface ComboTrialDef {
  id: string;
  fighterId: FighterId;
  title: string;
  difficulty: 'easy' | 'medium' | 'hard';
  tip: string;
  steps: ComboTrialStep[];
}

export const COMBO_TRIALS: ComboTrialDef[] = [
  // Kairo
  {
    id: 'kairo_1',
    fighterId: 'kairo',
    title: 'Dragon Basics',
    difficulty: 'easy',
    tip: 'Cancel each normal right after impact.',
    steps: [
      { attack: 'punch', label: 'Punch', inputHint: 'J' },
      { attack: 'light_kick', label: 'Light Kick', inputHint: 'K' },
      { attack: 'heavy_kick', label: 'Heavy Kick', inputHint: 'L' },
    ],
  },
  {
    id: 'kairo_2',
    fighterId: 'kairo',
    title: 'Tidebreaker Chain',
    difficulty: 'medium',
    tip: 'Cancel your Low Kick directly into Tidebreaker Palm.',
    steps: [
      { attack: 'punch', label: 'Punch', inputHint: 'J' },
      { attack: 'light_kick', label: 'Light Kick', inputHint: 'K' },
      { attack: 'special', label: 'Tidebreaker Palm', inputHint: 'U' },
    ],
  },
  {
    id: 'kairo_3',
    fighterId: 'kairo',
    title: 'EX Dragon Surge',
    difficulty: 'hard',
    tip: 'Hold Forward + Special for the 50 SP EX Special finisher.',
    steps: [
      { attack: 'punch', label: 'Punch', inputHint: 'J' },
      { attack: 'uppercut', label: 'Uppercut', inputHint: 'S+J' },
      { attack: 'ex_special', label: 'EX Tidebreaker', inputHint: '→+U' },
    ],
  },
  // Bruno
  {
    id: 'bruno_1',
    fighterId: 'bruno',
    title: 'Foundry Beatdown',
    difficulty: 'easy',
    tip: 'Close the distance and chain low into heavy kick.',
    steps: [
      { attack: 'punch', label: 'Punch', inputHint: 'J' },
      { attack: 'light_kick', label: 'Light Kick', inputHint: 'K' },
      { attack: 'sweep', label: 'Crouching Sweep', inputHint: 'S+L' },
    ],
  },
  {
    id: 'bruno_2',
    fighterId: 'bruno',
    title: 'Iron Quake',
    difficulty: 'medium',
    tip: 'Cancel Punch straight into Seismic Slam.',
    steps: [
      { attack: 'punch', label: 'Punch', inputHint: 'J' },
      { attack: 'heavy_kick', label: 'Heavy Kick', inputHint: 'L' },
      { attack: 'special', label: 'Seismic Slam', inputHint: 'U' },
    ],
  },
  {
    id: 'bruno_3',
    fighterId: 'bruno',
    title: 'Colossus Overdrive',
    difficulty: 'hard',
    tip: 'Launch with Uppercut and finish with a 100 SP Super!',
    steps: [
      { attack: 'punch', label: 'Punch', inputHint: 'J' },
      { attack: 'uppercut', label: 'Uppercut', inputHint: 'S+J' },
      { attack: 'super', label: 'Super Finisher', inputHint: 'B' },
    ],
  },
  // Akira
  {
    id: 'akira_1',
    fighterId: 'akira',
    title: 'Mist Rush',
    difficulty: 'easy',
    tip: 'Fast jab into low trip — keep the rhythm tight.',
    steps: [
      { attack: 'punch', label: 'Punch', inputHint: 'J' },
      { attack: 'light_kick', label: 'Light Kick', inputHint: 'K' },
      { attack: 'heavy_kick', label: 'Heavy Kick', inputHint: 'L' },
    ],
  },
  {
    id: 'akira_2',
    fighterId: 'akira',
    title: 'Kunai Blitz',
    difficulty: 'medium',
    tip: 'Follow your jab with Gale Kunai Rush.',
    steps: [
      { attack: 'punch', label: 'Punch', inputHint: 'J' },
      { attack: 'light_kick', label: 'Light Kick', inputHint: 'K' },
      { attack: 'special', label: 'Gale Kunai Rush', inputHint: 'U' },
    ],
  },
  {
    id: 'akira_3',
    fighterId: 'akira',
    title: 'Phantom Gale EX',
    difficulty: 'hard',
    tip: 'Hold Forward + U right after Heavy Kick connects.',
    steps: [
      { attack: 'punch', label: 'Punch', inputHint: 'J' },
      { attack: 'heavy_kick', label: 'Heavy Kick', inputHint: 'L' },
      { attack: 'ex_special', label: 'EX Kunai Rush', inputHint: '→+U' },
    ],
  },
  // Viktor
  {
    id: 'viktor_1',
    fighterId: 'viktor',
    title: 'Northern Hammer',
    difficulty: 'easy',
    tip: 'Classic heavyweight target chain.',
    steps: [
      { attack: 'punch', label: 'Punch', inputHint: 'J' },
      { attack: 'heavy_kick', label: 'Heavy Kick', inputHint: 'L' },
    ],
  },
  {
    id: 'viktor_2',
    fighterId: 'viktor',
    title: 'Cyclone Drive',
    difficulty: 'medium',
    tip: 'Cancel Low Kick into Cyclone Lariat rush.',
    steps: [
      { attack: 'punch', label: 'Punch', inputHint: 'J' },
      { attack: 'light_kick', label: 'Light Kick', inputHint: 'K' },
      { attack: 'special', label: 'Cyclone Lariat', inputHint: 'U' },
    ],
  },
  {
    id: 'viktor_3',
    fighterId: 'viktor',
    title: 'Boreal Crusher EX',
    difficulty: 'hard',
    tip: 'Chain Crouching Sweep into EX Cyclone Lariat.',
    steps: [
      { attack: 'punch', label: 'Punch', inputHint: 'J' },
      { attack: 'sweep', label: 'Crouching Sweep', inputHint: 'S+L' },
      { attack: 'ex_special', label: 'EX Cyclone Lariat', inputHint: '→+U' },
    ],
  },
  // Maya
  {
    id: 'maya_1',
    fighterId: 'maya',
    title: 'Harbor Combo',
    difficulty: 'easy',
    tip: 'Light Kick chains seamlessly into Crouching Sweep.',
    steps: [
      { attack: 'punch', label: 'Punch', inputHint: 'J' },
      { attack: 'light_kick', label: 'Light Kick', inputHint: 'K' },
      { attack: 'sweep', label: 'Crouching Sweep', inputHint: 'S+L' },
    ],
  },
  {
    id: 'maya_2',
    fighterId: 'maya',
    title: 'Crescent Rising',
    difficulty: 'medium',
    tip: 'Cancel Light Kick into Crescent Tempest.',
    steps: [
      { attack: 'punch', label: 'Punch', inputHint: 'J' },
      { attack: 'light_kick', label: 'Light Kick', inputHint: 'K' },
      { attack: 'special', label: 'Crescent Tempest', inputHint: 'U' },
    ],
  },
  {
    id: 'maya_3',
    fighterId: 'maya',
    title: 'Tempest Finale',
    difficulty: 'hard',
    tip: 'Pop the dummy high with Uppercut, then unleash Super.',
    steps: [
      { attack: 'light_kick', label: 'Light Kick', inputHint: 'K' },
      { attack: 'uppercut', label: 'Uppercut', inputHint: 'S+J' },
      { attack: 'super', label: 'Super Finisher', inputHint: 'B' },
    ],
  },
  // Ryuzen
  {
    id: 'ryuzen_1',
    fighterId: 'ryuzen',
    title: 'First Cut',
    difficulty: 'easy',
    tip: 'Chain Punch into Heavy Kick cleanly.',
    steps: [
      { attack: 'punch', label: 'Punch', inputHint: 'J' },
      { attack: 'light_kick', label: 'Light Kick', inputHint: 'K' },
      { attack: 'heavy_kick', label: 'Heavy Kick', inputHint: 'L' },
    ],
  },
  {
    id: 'ryuzen_2',
    fighterId: 'ryuzen',
    title: 'Sakura Vacuum',
    difficulty: 'medium',
    tip: 'Cancel Heavy Kick into Sakura Vacuum Arc.',
    steps: [
      { attack: 'punch', label: 'Punch', inputHint: 'J' },
      { attack: 'heavy_kick', label: 'Heavy Kick', inputHint: 'L' },
      { attack: 'special', label: 'Sakura Vacuum Arc', inputHint: 'U' },
    ],
  },
  {
    id: 'ryuzen_3',
    fighterId: 'ryuzen',
    title: 'Cloudpeak EX Draw',
    difficulty: 'hard',
    tip: 'Hold Forward + Special for the faster EX blade wave.',
    steps: [
      { attack: 'punch', label: 'Punch', inputHint: 'J' },
      { attack: 'uppercut', label: 'Uppercut', inputHint: 'S+J' },
      { attack: 'ex_special', label: 'EX Sakura Arc', inputHint: '→+U' },
    ],
  },
  // Blaze
  {
    id: 'blaze_1',
    fighterId: 'blaze',
    title: 'Ignition Trio',
    difficulty: 'easy',
    tip: 'Basic three-hit pressure string.',
    steps: [
      { attack: 'punch', label: 'Punch', inputHint: 'J' },
      { attack: 'light_kick', label: 'Light Kick', inputHint: 'K' },
      { attack: 'heavy_kick', label: 'Heavy Kick', inputHint: 'L' },
    ],
  },
  {
    id: 'blaze_2',
    fighterId: 'blaze',
    title: 'Solar Burst',
    difficulty: 'medium',
    tip: 'Follow a low kick with Solar Flare Wave.',
    steps: [
      { attack: 'light_kick', label: 'Light Kick', inputHint: 'K' },
      { attack: 'heavy_kick', label: 'Heavy Kick', inputHint: 'L' },
      { attack: 'special', label: 'Solar Flare Wave', inputHint: 'U' },
    ],
  },
  {
    id: 'blaze_3',
    fighterId: 'blaze',
    title: 'Supernova EX',
    difficulty: 'hard',
    tip: 'Launch with Sweep or Uppercut into EX Solar Flare.',
    steps: [
      { attack: 'punch', label: 'Punch', inputHint: 'J' },
      { attack: 'sweep', label: 'Crouching Sweep', inputHint: 'S+L' },
      { attack: 'ex_special', label: 'EX Solar Flare', inputHint: '→+U' },
    ],
  },
  // Shadow
  {
    id: 'shadow_1',
    fighterId: 'shadow',
    title: 'Eclipse Strike',
    difficulty: 'easy',
    tip: 'Stay aggressive with jab into sweep.',
    steps: [
      { attack: 'punch', label: 'Punch', inputHint: 'J' },
      { attack: 'light_kick', label: 'Light Kick', inputHint: 'K' },
      { attack: 'sweep', label: 'Crouching Sweep', inputHint: 'S+L' },
    ],
  },
  {
    id: 'shadow_2',
    fighterId: 'shadow',
    title: 'Phantom Blink Cancel',
    difficulty: 'medium',
    tip: 'Cancel Punch into Phantom Blink teleport.',
    steps: [
      { attack: 'punch', label: 'Punch', inputHint: 'J' },
      { attack: 'heavy_kick', label: 'Heavy Kick', inputHint: 'L' },
      { attack: 'special', label: 'Phantom Blink', inputHint: 'U' },
    ],
  },
  {
    id: 'shadow_3',
    fighterId: 'shadow',
    title: 'Void Sovereign',
    difficulty: 'hard',
    tip: 'Cancel Uppercut into the 100 SP Super Finisher.',
    steps: [
      { attack: 'punch', label: 'Punch', inputHint: 'J' },
      { attack: 'uppercut', label: 'Uppercut', inputHint: 'S+J' },
      { attack: 'super', label: 'Super Finisher', inputHint: 'B' },
    ],
  },
];

export function getTrialsForFighter(fighterId: FighterId): ComboTrialDef[] {
  return COMBO_TRIALS.filter((t) => t.fighterId === fighterId);
}

export function getTrialById(id: string): ComboTrialDef | undefined {
  return COMBO_TRIALS.find((t) => t.id === id);
}
