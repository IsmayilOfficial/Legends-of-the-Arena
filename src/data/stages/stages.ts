import type { StageConfig, StageId } from '../../game/types';

export const STAGE_LIST: StageConfig[] = [
  {
    id: 'waterfall_forest',
    name: 'Waterfall Forest',
    subtitle: 'Wooden Bridge',
    location: 'Emerald Valley',
    imagePath: '/src/assets/images/stage_waterfall_forest_1797699660603.jpg',
    ambientType: 'waterfall',
    groundY: 618,
    musicTempoBpm: 126,
    musicRootHz: 146.83, // D3
    ambientOverlayColor: 0x22d3ee,
    ambientOverlayAlpha: 0.04,
    shadowAlpha: 0.42,
  },
  {
    id: 'ancient_temple',
    name: 'Ancient Temple',
    subtitle: 'Courtyard of Embers',
    location: 'Sunset Highlands',
    imagePath: '/src/assets/images/stage_ancient_temple_1797699659767.jpg',
    ambientType: 'temple',
    groundY: 622,
    musicTempoBpm: 118,
    musicRootHz: 130.81, // C3
    ambientOverlayColor: 0xf97316,
    ambientOverlayAlpha: 0.06,
    shadowAlpha: 0.48,
  },
  {
    id: 'city_rooftop',
    name: 'City Rooftop',
    subtitle: 'Midnight Overlook',
    location: 'Metro Skyline',
    imagePath: '/src/assets/images/stage_city_rooftop_1797699659700.jpg',
    ambientType: 'city',
    groundY: 618,
    musicTempoBpm: 136,
    musicRootHz: 164.81, // E3
    ambientOverlayColor: 0x3b82f6,
    ambientOverlayAlpha: 0.06,
    shadowAlpha: 0.5,
  },
  {
    id: 'mountain_dojo',
    name: 'Mountain Dojo',
    subtitle: 'Blossom Veranda',
    location: 'Cloudpeak Ridge',
    imagePath: '/src/assets/images/stage_mountain_dojo_1797699661075.jpg',
    ambientType: 'dojo',
    groundY: 622,
    musicTempoBpm: 112,
    musicRootHz: 196.0, // G3
    ambientOverlayColor: 0xf472b6,
    ambientOverlayAlpha: 0.04,
    shadowAlpha: 0.42,
  },
  {
    id: 'underground_arena',
    name: 'Underground Arena',
    subtitle: 'Iron Pit',
    location: 'Sub-Level 4',
    imagePath: '/src/assets/images/stage_underground_arena_1797699661649.jpg',
    ambientType: 'underground',
    groundY: 620,
    musicTempoBpm: 140,
    musicRootHz: 110.0, // A2
    ambientOverlayColor: 0xf59e0b,
    ambientOverlayAlpha: 0.06,
    shadowAlpha: 0.52,
  },
];

export const TITLE_BACKDROP_PATH =
  '/src/assets/images/arcade_title_backdrop_1797699663556.jpg';

export const STAGE_MAP: Record<StageId, StageConfig> = STAGE_LIST.reduce(
  (acc, stage) => {
    acc[stage.id] = stage;
    return acc;
  },
  {} as Record<StageId, StageConfig>,
);

export function getStageById(id: StageId): StageConfig {
  return STAGE_MAP[id] ?? STAGE_LIST[0];
}
