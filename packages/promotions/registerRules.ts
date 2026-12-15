import Game from '@civ-clone/core-game/Game';
import { allowedRules } from './allowed';
import { availableRules } from './available';
import { defaultGame } from '@civ-clone/core-game/defaultGame';
import { effectRules } from './effects';
import { experienceAdditionalData } from '@civ-clone/base-unit-experience/additionalData';
import { experienceNumberRules } from './experience';
import { grantRules } from './grants';
import { nextLevelAdditionalData } from './nextLevel';
import { promotableAdditionalData } from './promotable';
import { promotions } from './Promotions';
import { readyRules } from './ready';
import { takenRules } from './taken';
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
    ...readyRules(game),
    ...takenRules(game),
    ...availableRules(game)
  );

  // A unit's experience, what its next level not yet reached needs, and whether it has a promotion to choose, for its
  //  own player (`ui-promotions` keeps them from anyone else).
  game.additionalData.register(
    ...experienceAdditionalData(game),
    ...nextLevelAdditionalData(game),
    ...promotableAdditionalData(game)
  );

  registerPromote(game, { prefix: 'promotions' });
  // The computer players' choosing. They order a damaged unit to heal themselves, where they rest it (simple-ai-client's
  //  `retreatToHeal`, from civ-clone/simple-ai-client#117), so base-strategy-promotion's approximation of that (`HealUnits`) isn't wanted: it would only hold
  //  units the computer player leaves free on purpose, a ferry or a Caravan resting in port.
  registerPromotionStrategies(game, { heal: false });
};

// The plugin loader imports each package for this side effect.
register(defaultGame);

export default register;
