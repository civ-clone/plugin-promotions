import Game from '@civ-clone/core-game/Game';
import { allowedRules } from './allowed';
import { defaultGame } from '@civ-clone/core-game/defaultGame';
import { effectRules } from './effects';
import { experienceAdditionalData } from '@civ-clone/base-unit-experience/additionalData';
import { experienceNumberRules } from './experience';
import { grantRules } from './grants';
import { promotions } from './Promotions';
import { readyRules } from './ready';
import { registerExperience } from '@civ-clone/base-unit-experience/experienceRules';
import { registerPromote } from '@civ-clone/base-unit-action-promote/promote';
import { registerPromotionStrategies } from '@civ-clone/base-strategy-promotion/register';
import { valueRules } from './values';

/**
 * The add-on's rules, in `game`, after the set's own: experience and its levels, the generic set of promotions with
 *  what each does and who may take it, choosing them (`PromoteUnit`), the set's own grants of Veteran turned into
 *  experience, and the computer players' choosing. A set's glue (`@civ-clone/promotions-civ1`, `promotions-civ2`)
 *  adds its unit types' classes, where its battles give experience, and the Heal order.
 */
export const register = (game: Game): void => {
  game.availableUnitImprovements.register(...promotions);

  registerExperience(game, { prefix: 'promotions' });

  game.rules.register(
    ...experienceNumberRules(),
    ...effectRules(game),
    ...allowedRules(game),
    ...grantRules(game),
    ...valueRules(game),
    ...readyRules(game)
  );

  // A unit's experience, for its own player (`ui-promotions` keeps it from anyone else).
  game.additionalData.register(...experienceAdditionalData(game));

  registerPromote(game, { prefix: 'promotions' });
  registerPromotionStrategies(game);
};

// The plugin loader imports each package for this side effect.
register(defaultGame);

export default register;
