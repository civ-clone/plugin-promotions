import Game from '@civ-clone/core-game/Game';
import Rule from '@civ-clone/core-rule/Rule';
import Terrain from '@civ-clone/core-terrain/Terrain';
/** Rough ground: where Rough ground's defence applies. */
export declare const roughGround: (typeof Terrain)[];
/** Open ground: where Open ground's attack applies. */
export declare const openGround: (typeof Terrain)[];
/** What the effects read of a game. */
export type EffectGame = Pick<
  Game,
  'cities' | 'rules' | 'unitImprovements' | 'units'
>;
/**
 * What each of the add-on's promotions does, as rules built by core-unit-promotion's builders, each with a
 *  `Description` for the Civilopedia. Medic's rule (`PromotionHealing`) only matters in a game whose healing asks it;
 *  Medic is offered only in a game that heals its units (`allowed.ts`).
 */
export declare const effectRules: (game: EffectGame) => Rule[];
