import Game from '@civ-clone/core-game/Game';
import Promotion from '@civ-clone/core-unit-promotion/Promotion';
import Rule from '@civ-clone/core-rule/Rule';
import Terrain from '@civ-clone/core-terrain/Terrain';
import { Yield as UnitYield } from '@civ-clone/core-unit/Rules/Yield';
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
 * A unit `Yield` rule: a unit with `Promotion` sees `sight` tiles further. Described as `{ type: 'unit_visibility',
 *  subject: Promotion, value: sight }`.
 */
export declare const promotionSight: (
  {
    id,
    Promotion: PromotionType,
    sight,
  }: {
    id: string;
    Promotion: typeof Promotion;
    sight: number;
  },
  game: Pick<Game, 'unitImprovements'>
) => UnitYield;
/**
 * What each of the add-on's promotions does, as rules built by core-unit-promotion's builders, each with a
 *  `Description` for the Civilopedia. Medic's rule (`PromotionHealing`) only matters in a game whose healing asks it;
 *  Medic is offered only in a game that heals its units (`allowed.ts`).
 */
export declare const effectRules: (game: EffectGame) => Rule[];
