import {
  canGainExperience,
  experienceDependencies,
  levelOf,
  levelThreshold,
} from '@civ-clone/base-unit-experience/experience';
import AdditionalData from '@civ-clone/core-data-object/AdditionalData';
import Game from '@civ-clone/core-game/Game';
import Unit from '@civ-clone/core-unit/Unit';

/**
 * The experience a unit's next level not yet reached needs, as `nextLevelExperience`: the one after the highest it has
 *  reached, whether or not it has taken the levels before it. `experience`'s `next` is the level after those it has
 *  taken, which a unit owed more than one has passed already ("8 / 5"). `null` past the last level, and for a unit
 *  that can't gain experience, as `experience` is. For its player alone, as its experience is (`ui-promotions`).
 */
export const nextLevelAdditionalData = (game: Game): AdditionalData[] => [
  new AdditionalData(
    Unit,
    'nextLevelExperience',
    (unit: Unit): number | null => {
      const dependencies = experienceDependencies(game);

      return canGainExperience(unit, dependencies)
        ? levelThreshold(unit, levelOf(unit, dependencies) + 1, dependencies)
        : null;
    }
  ),
];

export default nextLevelAdditionalData;
