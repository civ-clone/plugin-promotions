import { ClassTable } from '@civ-clone/promotions/classes';
/**
 * Civilization II's units, by the class they take promotions as: foot units the game's AI builds to defend, foot units
 *  it builds to attack (the Marine, and the Swordman, as in Civilization), mounted units (2 moves or more on land, and
 *  the Tank), siege units, ships that can attack, and aircraft that aren't missiles. Settlers, Engineers, the Galleon,
 *  the Transport, missiles, Diplomats, Spies, Caravans, Freight and the Explorer have none: they take no promotion and
 *  gain no experience, and a Veteran the game gives one of them stays.
 */
export declare const civ2Classes: ClassTable;
export default civ2Classes;
