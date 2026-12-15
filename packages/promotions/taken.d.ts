import Game from '@civ-clone/core-game/Game';
import PromotionTaken from '@civ-clone/core-unit-promotion/Rules/PromotionTaken';
/** The engine event raised when a unit takes a promotion it chose, with the unit and the promotion. */
export declare const PROMOTION_TAKEN = 'promotions:promotion-taken';
/**
 * `PROMOTION_TAKEN` as a unit takes a promotion, where it stands: what everyone who sees the unit sees of it has
 *  changed, with nothing else to say so (`ui-promotions` sends its tile again to them).
 */
export declare const takenRules: (game: Game) => PromotionTaken[];
export default takenRules;
