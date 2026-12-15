import Game from '@civ-clone/core-game/Game';
/**
 * The add-on's rules, in `game`, after the set's own: experience and its levels, the generic set of promotions with
 *  what each does and who may take it, choosing them (`PromoteUnit`), the set's own grants of Veteran turned into
 *  experience, and the computer players' choosing. A set's glue (`@civ-clone/promotions-civ1`, `promotions-civ2`)
 *  adds its unit types' classes, where its battles give experience, and the Heal order.
 */
export declare const register: (game: Game) => void;
export default register;
