import Game from '@civ-clone/core-game/Game';
/** civ2-unit's rule that destroys a battle's loser. */
export declare const CIV2_DEFEATED_RULE =
  'civ2-unit:unit/defeated/emit-and-destroy';
/** civ2-unit's rule that heals units as each turn starts. */
export declare const CIV2_HEALING_RULE =
  'civ2-unit:player/turn-start/heal-units';
/** civ2-wonder's rule that makes every battle won by Sun Tzu's War Academy's owner a veteran's. */
export declare const SUN_TZU_RULE =
  'civ2-wonder:unit/promotion-chance/sun-tzus-war-academy';
/** How much more experience a battle gives the units of Sun Tzu's War Academy's owner, in percent: double. */
export declare const SUN_TZU_EXPERIENCE_PERCENT = 100;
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
export declare const register: (game: Game) => void;
export default register;
