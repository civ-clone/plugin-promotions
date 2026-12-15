import Game from '@civ-clone/core-game/Game';
import PromotionValue from '@civ-clone/base-strategy-promotion/Rules/PromotionValue';
/** How much a computer player wants a promotion that fits a unit's role or situation (`valueRules`). */
export declare const WANTED = 4,
  /** And one that fits a little less: the second choice in that situation. */
  ALSO_WANTED = 2,
  /** What every unit gives Combat: wanted, but less than what fits it. */
  COMBAT = 1;
/**
 * How computer players choose the add-on's promotions (`PromotionValue`, summed), by a unit's class and situation, as
 *  §10 of the design has it. Ties go to the order the set is listed in (`PromotionOrder`). No number is drawn.
 *
 * - Combat, for every unit;
 * - a defender in a city: Garrison, then Pike line;
 * - a unit on rough ground: Rough ground;
 * - beside an enemy's city (a player it has no ceasefire, peace or alliance with): City assault;
 * - mounted units: Open ground, then Mobility;
 * - ships: Broadside, then Mobility;
 * - aircraft: Ace;
 * - Sentry and Medic, a little, so they're taken once what fits is.
 */
export declare const valueRules: (
  game: Pick<Game, 'cities' | 'interactions' | 'rules'>
) => PromotionValue[];
