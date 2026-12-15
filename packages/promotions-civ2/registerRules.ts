import {
  canGainExperience,
  experienceDependencies,
} from '@civ-clone/base-unit-experience/experience';
import Before from '@civ-clone/core-rule/Priorities/Before';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import ExperienceModifier from '@civ-clone/base-unit-experience/Rules/ExperienceModifier';
import { ExperienceCause } from '@civ-clone/base-unit-experience/ExperienceCause';
import Game from '@civ-clone/core-game/Game';
import High from '@civ-clone/core-rule/Priorities/High';
import { PromotionChance } from '@civ-clone/base-unit-veteran-promotion/lib/Rules';
import Unit from '@civ-clone/core-unit/Unit';
import { battleExperience } from '@civ-clone/promotions/experience';
import { civ2Classes } from './classes';
import { classTableRule } from '@civ-clone/promotions/classes';
import { defaultGame } from '@civ-clone/core-game/defaultGame';
import { registerHealing } from '@civ-clone/promotions/heal';
import { roundsStrengths } from '@civ-clone/base-combat-rounds/lib/combatRoundsRules';

/** civ2-unit's rule that destroys a battle's loser. */
export const CIV2_DEFEATED_RULE = 'civ2-unit:unit/defeated/emit-and-destroy';
/** civ2-unit's rule that heals units as each turn starts. */
export const CIV2_HEALING_RULE = 'civ2-unit:player/turn-start/heal-units';
/** civ2-wonder's rule that makes every battle won by Sun Tzu's War Academy's owner a veteran's. */
export const SUN_TZU_RULE =
  'civ2-wonder:unit/promotion-chance/sun-tzus-war-academy';

/** How much more experience a battle gives the units of Sun Tzu's War Academy's owner, in percent: double. */
export const SUN_TZU_EXPERIENCE_PERCENT = 100;

/**
 * The Promotions add-on with Civilization II's units:
 *
 * - each type's class (`civ2Classes`);
 * - experience from a battle, at the strengths it was fought at in rounds (base-combat-rounds' `roundsStrengths`, which
 *   count damage), straight before civ2-unit destroys the loser;
 * - no veteran drawn for a win: the chance is 0 for a unit that gains experience, answered before Sun Tzu's War
 *   Academy's certainty (the first answer counts), so no number is drawn. The Wonder's owner's units gain double
 *   experience from a battle instead, while the Wonder's rule says it applies to them;
 * - the Heal order, after civ2-unit's own healing, which it leaves as it is.
 */
export const register = (game: Game): void => {
  const dependencies = () => experienceDependencies(game);

  game.rules.register(
    classTableRule('promotions-civ2:unit/promotion-class', civ2Classes),
    ...battleExperience(game, {
      before: CIV2_DEFEATED_RULE,
      strengths: roundsStrengths(game.rules),
    }),
    new PromotionChance(
      'promotions-civ2:unit/promotion-chance/experience-instead',
      new Before(SUN_TZU_RULE, new High()),
      new Criterion((winner: Unit): boolean =>
        canGainExperience(winner, dependencies())
      ),
      new Effect((): number => 0)
    ),
    new ExperienceModifier(
      'promotions-civ2:unit/experience-modifier/sun-tzus-war-academy',
      new Criterion(
        (unit: Unit, cause: ExperienceCause): boolean => cause === 'battle'
      ),
      new Criterion((unit: Unit): boolean => {
        const rule = game.rules.getById(SUN_TZU_RULE);

        return rule !== null && rule.enabled() && rule.validate(unit);
      }),
      new Effect((): number => SUN_TZU_EXPERIENCE_PERCENT)
    )
  );

  registerHealing(game, CIV2_HEALING_RULE);
};

// The plugin loader imports each package for this side effect.
register(defaultGame);

export default register;
