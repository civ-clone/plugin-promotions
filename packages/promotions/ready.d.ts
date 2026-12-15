import ExperienceGained from '@civ-clone/base-unit-experience/Rules/ExperienceGained';
import Game from '@civ-clone/core-game/Game';
import Unit from '@civ-clone/core-unit/Unit';
/** The engine event raised when a unit's experience reaches a level it can choose a promotion for. */
export declare const PROMOTION_READY = 'promotions:promotion-ready';
/**
 * Whether the experience `amount` just took `unit` past the threshold of the highest level it has reached: so once as
 *  it reaches a level (once for a gain that crosses two), however much more it then earns before choosing.
 */
export declare const reachedLevel: (
  unit: Unit,
  amount: number,
  game: Game
) => boolean;
/**
 * `PROMOTION_READY`, with the unit, as its experience reaches a level it has a promotion to choose for, so its player
 *  can be told (`ui-promotions`). Raises nothing for a level with nothing on offer.
 */
export declare const readyRules: (game: Game) => ExperienceGained[];
export default readyRules;
