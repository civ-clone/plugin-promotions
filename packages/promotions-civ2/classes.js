"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.civ2Classes = void 0;
const classes_1 = require("@civ-clone/promotions/classes");
const Units_1 = require("@civ-clone/civ2-unit/Units");
/**
 * Civilization II's units, by the class they take promotions as: foot units the game's AI builds to defend, foot units
 *  it builds to attack (the Marine, and the Swordman, as in Civilization), mounted units (2 moves or more on land, and
 *  the Tank), siege units, ships that can attack, and aircraft that aren't missiles. Settlers, Engineers, the Galleon,
 *  the Transport, missiles, Diplomats, Spies, Caravans, Freight and the Explorer have none: they take no promotion and
 *  gain no experience, and a Veteran the game gives one of them stays.
 */
exports.civ2Classes = new Map([
    [Units_1.Warrior, classes_1.FOOT_DEFENDER],
    [Units_1.Spearman, classes_1.FOOT_DEFENDER],
    [Units_1.Archer, classes_1.FOOT_DEFENDER],
    [Units_1.Pikeman, classes_1.FOOT_DEFENDER],
    [Units_1.Musketman, classes_1.FOOT_DEFENDER],
    [Units_1.Fanatic, classes_1.FOOT_DEFENDER],
    [Units_1.Partisan, classes_1.FOOT_DEFENDER],
    [Units_1.AlpineTrooper, classes_1.FOOT_DEFENDER],
    [Units_1.Rifleman, classes_1.FOOT_DEFENDER],
    [Units_1.Paratrooper, classes_1.FOOT_DEFENDER],
    [Units_1.MechanizedInfantry, classes_1.FOOT_DEFENDER],
    [Units_1.Swordman, classes_1.FOOT_ATTACKER],
    [Units_1.Marine, classes_1.FOOT_ATTACKER],
    [Units_1.Horseman, classes_1.MOUNTED],
    [Units_1.Chariot, classes_1.MOUNTED],
    [Units_1.Elephant, classes_1.MOUNTED],
    [Units_1.Crusader, classes_1.MOUNTED],
    [Units_1.Knight, classes_1.MOUNTED],
    [Units_1.Dragoon, classes_1.MOUNTED],
    [Units_1.Cavalry, classes_1.MOUNTED],
    [Units_1.Tank, classes_1.MOUNTED],
    [Units_1.Catapult, classes_1.SIEGE],
    [Units_1.Cannon, classes_1.SIEGE],
    [Units_1.Artillery, classes_1.SIEGE],
    [Units_1.Howitzer, classes_1.SIEGE],
    [Units_1.Trireme, classes_1.SHIP],
    [Units_1.Sail, classes_1.SHIP],
    [Units_1.Frigate, classes_1.SHIP],
    [Units_1.Ironclad, classes_1.SHIP],
    [Units_1.Destroyer, classes_1.SHIP],
    [Units_1.Cruiser, classes_1.SHIP],
    [Units_1.MissileCruiser, classes_1.SHIP],
    [Units_1.Battleship, classes_1.SHIP],
    [Units_1.Submarine, classes_1.SHIP],
    [Units_1.Carrier, classes_1.SHIP],
    [Units_1.Fighter, classes_1.AIRCRAFT],
    [Units_1.Bomber, classes_1.AIRCRAFT],
    [Units_1.Helicopter, classes_1.AIRCRAFT],
    [Units_1.StealthFighter, classes_1.AIRCRAFT],
    [Units_1.StealthBomber, classes_1.AIRCRAFT],
]);
exports.default = exports.civ2Classes;
//# sourceMappingURL=classes.js.map