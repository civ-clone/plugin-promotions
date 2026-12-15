import { battleExperience } from '@civ-clone/promotions/experience';
import { civ1Classes } from './classes';
import { classTableRule } from '@civ-clone/promotions/classes';
import Game from '@civ-clone/core-game/Game';
import { defaultGame } from '@civ-clone/core-game/defaultGame';
import { registerHealing } from '@civ-clone/promotions/heal';

/** civ1-unit's rule that destroys a battle's loser. */
export const CIV1_DEFEATED_RULE = 'civ1-unit:unit/defeated/emit-and-destroy';

/**
 * The Promotions add-on with Civilization's units: each type's class (`civ1Classes`), and experience from a battle,
 *  taken at the strengths it was fought at, straight before civ1-unit destroys the loser. Civilization's units have no
 *  hit points, so there is no Heal order.
 */
export const register = (game: Game): void => {
  game.rules.register(
    classTableRule('promotions-civ1:unit/promotion-class', civ1Classes),
    ...battleExperience(game, { before: CIV1_DEFEATED_RULE })
  );

  registerHealing(game);
};

// The plugin loader imports each package for this side effect.
register(defaultGame);

export default register;
