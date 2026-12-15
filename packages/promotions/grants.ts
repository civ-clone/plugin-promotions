import {
  canGainExperience,
  experienceDependencies,
  experienceToNextLevel,
} from '@civ-clone/base-unit-experience/experience';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { ExperienceGame } from '@civ-clone/base-unit-experience/experience';
import GrantPromotion, {
  GrantAnswer,
} from '@civ-clone/core-unit-promotion/Rules/GrantPromotion';
import Promotion from '@civ-clone/core-unit-promotion/Promotion';
import PromotionCause from '@civ-clone/core-unit-promotion/PromotionCause';
import Unit from '@civ-clone/core-unit/Unit';
import Veteran from '@civ-clone/base-unit-improvement-veteran/UnitImprovements/Veteran';

/** Whether `PromotionType` is the set's Veteran (or a kind of it). */
export const isVeteran = (PromotionType: typeof Promotion): boolean =>
  PromotionType === Veteran || PromotionType.prototype instanceof Veteran;

/**
 * The add-on replaces a set's own promotions (Dom's answers 7 and 12): the one `GrantPromotion` rule, asked by every
 *  grant of `Veteran` (core-unit-promotion's `grantPromotion`), answers for a unit that can gain experience:
 *
 * - from a battle: nothing (`null`). Experience from the battle replaces it, and a set that draws for a veteran on a win
 *   is answered a chance of 0 by its glue, so it draws nothing;
 * - from anything else (a building such as Barracks, a government, a mission, an event): experience to its next level
 *   (`{ xp }`), so the unit has a promotion of its choice to take.
 *
 * A unit that can't gain experience (one whose type has no promotion class: a Diplomat or Spy) keeps the grant as the
 *  set gives it. A promotion the player chose (`choice`) is never asked about.
 */
export const grantRules = (game: ExperienceGame): GrantPromotion[] => [
  new GrantPromotion(
    'promotions:unit/grant-promotion/experience-instead',
    new Criterion(
      (unit: Unit, PromotionType: typeof Promotion, cause: PromotionCause) =>
        cause !== 'choice' && isVeteran(PromotionType)
    ),
    new Criterion((unit: Unit): boolean =>
      canGainExperience(unit, experienceDependencies(game))
    ),
    new Effect(
      (
        unit: Unit,
        PromotionType: typeof Promotion,
        cause: PromotionCause
      ): GrantAnswer =>
        cause === 'battle'
          ? null
          : {
              xp:
                experienceToNextLevel(unit, experienceDependencies(game)) ?? 0,
            }
    )
  ),
];
