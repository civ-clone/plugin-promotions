import {
  experienceDependencies,
  levelsOwed,
} from '@civ-clone/base-unit-experience/experience';
import AdditionalData from '@civ-clone/core-data-object/AdditionalData';
import Game from '@civ-clone/core-game/Game';
import Unit from '@civ-clone/core-unit/Unit';
import { offeredPromotions } from '@civ-clone/base-unit-action-promote/promote';

/**
 * Whether a unit has a promotion to choose now, as `promotable`: a level owed, and something on offer for it (a unit
 *  owed a level with nothing left it can take has none). Only asked of a unit owed a level. For its player alone, as
 *  its experience is (`ui-promotions`).
 */
export const promotableAdditionalData = (game: Game): AdditionalData[] => [
  new AdditionalData(
    Unit,
    'promotable',
    (unit: Unit): boolean =>
      levelsOwed(unit, experienceDependencies(game)) > 0 &&
      offeredPromotions(unit, game).length > 0
  ),
];

export default promotableAdditionalData;
