import Game from '@civ-clone/core-game/Game';
import { registerHeal } from '@civ-clone/base-unit-action-heal/heal';

/**
 * The Heal order, in a game with the add-on whose units have hit points (base-unit-action-heal), registered by a set's
 *  glue once the set's healing rule is in the game: `after` is that rule's id. In a game without hit points, nothing.
 */
export const registerHealing = (game: Game, after?: string): void =>
  registerHeal(game, {
    prefix: 'promotions',
    ...(after === undefined ? {} : { after }),
  });
