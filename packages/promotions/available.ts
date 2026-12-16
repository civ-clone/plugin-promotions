import {
  canGainExperience,
  experienceDependencies,
  levelsOwed,
} from '@civ-clone/base-unit-experience/experience';
import Action from '@civ-clone/core-player/Rules/Action';
import Effect from '@civ-clone/core-rule/Effect';
import Game from '@civ-clone/core-game/Game';
import Player from '@civ-clone/core-player/Player';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import Unit from '@civ-clone/core-unit/Unit';
import { offeredPromotions } from '@civ-clone/base-unit-action-promote/promote';

/**
 * A promotion one of the player's units can take now, offered as one of the player's actions for each such unit, for
 *  the page to show beside the others (choosing research, say) and lead to, one after another: one left for later
 *  doesn't keep the next out of reach. Not mandatory, so the turn can be ended with it there: a promotion can be kept for
 *  later, as in Civilization V. Computer players are never offered it (`StrategyAIClient` offers only mandatory actions); they
 *  choose through `base-strategy-promotion`.
 */
export class PromotionAvailable extends PlayerAction<Unit> {}

/**
 * Whether `unit` has a promotion it can take now: a level owed, and something on offer for it. Not whether it's awake
 *  or can still move: one that wins with its last move can take it the same turn (civ-clone/web-renderer#2088).
 */
export const canTakePromotion = (
  unit: Unit,
  game: Game,
  dependencies = experienceDependencies(game)
): boolean =>
  canGainExperience(unit, dependencies) &&
  levelsOwed(unit, dependencies) > 0 &&
  offeredPromotions(unit, game).length > 0;

/** `PromotionAvailable`, for each of the player's units with a promotion it can take now. */
export const availableRules = (game: Game): Action[] => [
  new Action(
    'promotions:player/action/promotion-available',
    new Effect((player: Player): PlayerAction[] => {
      const dependencies = experienceDependencies(game);

      return game.units
        .getByPlayer(player)
        .filter((unit) => canTakePromotion(unit, game, dependencies))
        .map((unit) => new PromotionAvailable(player, unit));
    })
  ),
];

export default availableRules;
