import Effect from '@civ-clone/core-rule/Effect';
import Game from '@civ-clone/core-game/Game';
import Promotion from '@civ-clone/core-unit-promotion/Promotion';
import PromotionTaken from '@civ-clone/core-unit-promotion/Rules/PromotionTaken';
import Unit from '@civ-clone/core-unit/Unit';

/** The engine event raised when a unit takes a promotion it chose, with the unit and the promotion. */
export const PROMOTION_TAKEN = 'promotions:promotion-taken';

/**
 * `PROMOTION_TAKEN` as a unit takes a promotion, where it stands: what everyone who sees the unit sees of it has
 *  changed, with nothing else to say so (`ui-promotions` sends its tile again to them).
 */
export const takenRules = (game: Game): PromotionTaken[] => [
  new PromotionTaken(
    'promotions:unit/promotion-taken/tell',
    new Effect((unit: Unit, promotion: Promotion): void => {
      game.engine.emit(PROMOTION_TAKEN, unit, promotion);
    })
  ),
];

export default takenRules;
