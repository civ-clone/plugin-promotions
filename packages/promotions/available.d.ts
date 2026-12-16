import Action from '@civ-clone/core-player/Rules/Action';
import Game from '@civ-clone/core-game/Game';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import Unit from '@civ-clone/core-unit/Unit';
/**
 * A promotion one of the player's units can take now, offered as one of the player's actions for each such unit, for
 *  the page to show beside the others (choosing research, say) and lead to, one after another: one left for later
 *  doesn't keep the next out of reach. Not mandatory, so the turn can be ended with it there: a promotion can be kept for
 *  later, as in Civilization V. Computer players are never offered it (`StrategyAIClient` offers only mandatory actions); they
 *  choose through `base-strategy-promotion`.
 */
export declare class PromotionAvailable extends PlayerAction<Unit> {}
/**
 * Whether `unit` has a promotion it can take now: a level owed, and something on offer for it. Not whether it's awake
 *  or can still move: one that wins with its last move can take it the same turn (civ-clone/web-renderer#2088).
 */
export declare const canTakePromotion: (
  unit: Unit,
  game: Game,
  dependencies?: Required<
    import('@civ-clone/base-unit-experience/experience').ExperienceDependencies
  >
) => boolean;
/** `PromotionAvailable`, for each of the player's units with a promotion it can take now. */
export declare const availableRules: (game: Game) => Action[];
export default availableRules;
