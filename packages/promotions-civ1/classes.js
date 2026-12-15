"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.civ1Classes = void 0;
const classes_1 = require("@civ-clone/promotions/classes");
const Units_1 = require("@civ-clone/civ1-unit/Units");
/**
 * Civilization's units, by the class they take promotions as. Settlers, the Diplomat, the Caravan, the Transport and
 *  the Nuclear missile have none: they take no promotion and gain no experience.
 */
exports.civ1Classes = new Map([
    [Units_1.Warrior, classes_1.FOOT_DEFENDER],
    [Units_1.Spearman, classes_1.FOOT_DEFENDER],
    [Units_1.Musketman, classes_1.FOOT_DEFENDER],
    [Units_1.Rifleman, classes_1.FOOT_DEFENDER],
    [Units_1.MechanizedInfantry, classes_1.FOOT_DEFENDER],
    [Units_1.Swordman, classes_1.FOOT_ATTACKER],
    [Units_1.Horseman, classes_1.MOUNTED],
    [Units_1.Chariot, classes_1.MOUNTED],
    [Units_1.Knight, classes_1.MOUNTED],
    [Units_1.Tank, classes_1.MOUNTED],
    [Units_1.Catapult, classes_1.SIEGE],
    [Units_1.Cannon, classes_1.SIEGE],
    [Units_1.Artillery, classes_1.SIEGE],
    [Units_1.Trireme, classes_1.SHIP],
    [Units_1.Sail, classes_1.SHIP],
    [Units_1.Frigate, classes_1.SHIP],
    [Units_1.Ironclad, classes_1.SHIP],
    [Units_1.Cruiser, classes_1.SHIP],
    [Units_1.Battleship, classes_1.SHIP],
    [Units_1.Submarine, classes_1.SHIP],
    [Units_1.Carrier, classes_1.SHIP],
    [Units_1.Fighter, classes_1.AIRCRAFT],
    [Units_1.Bomber, classes_1.AIRCRAFT],
]);
exports.default = exports.civ1Classes;
//# sourceMappingURL=classes.js.map