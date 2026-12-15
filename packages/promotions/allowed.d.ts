import PromotionAllowed, {
  PromotionRequirements,
} from '@civ-clone/core-unit-promotion/Rules/PromotionAllowed';
import Game from '@civ-clone/core-game/Game';
import Promotion from '@civ-clone/core-unit-promotion/Promotion';
import PromotionOrder from '@civ-clone/core-unit-promotion/Rules/PromotionOrder';
/** Who may take each of the add-on's promotions, and what it needs first: the generic set's table. */
export declare const requirements: ReadonlyMap<
  typeof Promotion,
  PromotionRequirements
>;
/**
 * The `PromotionAllowed` rules for the set (`requirements`), and the `PromotionOrder` rule listing it as `promotions`
 *  does. Medic is allowed only in a game that heals its units (core-unit-promotion's `hasHealing`), asked the first
 *  time it's needed, once every package's rules are in the game.
 */
export declare const allowedRules: (
  game: Pick<Game, 'rules'>
) => (PromotionAllowed | PromotionOrder)[];
