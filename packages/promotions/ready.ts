import {
  experienceDependencies,
  experienceOf,
  levelOf,
  levelThreshold,
} from '@civ-clone/base-unit-experience/experience';
import Effect from '@civ-clone/core-rule/Effect';
import ExperienceGained from '@civ-clone/base-unit-experience/Rules/ExperienceGained';
import Game from '@civ-clone/core-game/Game';
import Unit from '@civ-clone/core-unit/Unit';
import { offeredPromotions } from '@civ-clone/base-unit-action-promote/promote';

/** The engine event raised when a unit's experience reaches a level it can choose a promotion for. */
export const PROMOTION_READY = 'promotions:promotion-ready';

/**
 * Whether the experience `amount` just took `unit` past the threshold of the highest level it has reached: so once as
 *  it reaches a level (once for a gain that crosses two), however much more it then earns before choosing.
 */
export const reachedLevel = (
  unit: Unit,
  amount: number,
  game: Game
): boolean => {
  const dependencies = experienceDependencies(game),
    level = levelOf(unit, dependencies),
    threshold = level > 0 ? levelThreshold(unit, level, dependencies) : null;

  return (
    threshold !== null && experienceOf(unit, dependencies) - amount < threshold
  );
};

/**
 * `PROMOTION_READY`, with the unit, as its experience reaches a level it has a promotion to choose for, so its player
 *  can be told (`ui-promotions`). Raises nothing for a level with nothing on offer.
 */
export const readyRules = (game: Game): ExperienceGained[] => [
  new ExperienceGained(
    'promotions:unit/experience-gained/promotion-ready',
    new Effect((unit: Unit, amount: number): void => {
      if (
        reachedLevel(unit, amount, game) &&
        offeredPromotions(unit, game).length > 0
      ) {
        game.engine.emit(PROMOTION_READY, unit);
      }
    })
  ),
];

export default readyRules;
