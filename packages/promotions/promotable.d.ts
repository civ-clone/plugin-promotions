import AdditionalData from '@civ-clone/core-data-object/AdditionalData';
import Game from '@civ-clone/core-game/Game';
/**
 * Whether a unit has a promotion to choose now, as `promotable`: a level owed, and something on offer for it (a unit
 *  owed a level with nothing left it can take has none). Only asked of a unit owed a level. For its player alone, as
 *  its experience is (`ui-promotions`).
 */
export declare const promotableAdditionalData: (game: Game) => AdditionalData[];
export default promotableAdditionalData;
