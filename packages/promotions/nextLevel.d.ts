import AdditionalData from '@civ-clone/core-data-object/AdditionalData';
import Game from '@civ-clone/core-game/Game';
/**
 * The experience a unit's next level not yet reached needs, as `nextLevelExperience`: the one after the highest it has
 *  reached, whether or not it has taken the levels before it. `experience`'s `next` is the level after those it has
 *  taken, which a unit owed more than one has passed already ("8 / 5"). `null` past the last level, and for a unit
 *  that can't gain experience, as `experience` is. For its player alone, as its experience is (`ui-promotions`).
 */
export declare const nextLevelAdditionalData: (game: Game) => AdditionalData[];
export default nextLevelAdditionalData;
