import Game from '@civ-clone/core-game/Game';
/** civ1-unit's rule that destroys a battle's loser. */
export declare const CIV1_DEFEATED_RULE =
  'civ1-unit:unit/defeated/emit-and-destroy';
/**
 * The Promotions add-on with Civilization's units: each type's class (`civ1Classes`), and experience from a battle,
 *  taken at the strengths it was fought at, straight before civ1-unit destroys the loser. Civilization's units have no
 *  hit points, so there is no Heal order.
 */
export declare const register: (game: Game) => void;
export default register;
