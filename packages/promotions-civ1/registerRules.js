"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = exports.CIV1_DEFEATED_RULE = void 0;
const experience_1 = require("@civ-clone/promotions/experience");
const classes_1 = require("./classes");
const classes_2 = require("@civ-clone/promotions/classes");
const defaultGame_1 = require("@civ-clone/core-game/defaultGame");
const heal_1 = require("@civ-clone/promotions/heal");
/** civ1-unit's rule that destroys a battle's loser. */
exports.CIV1_DEFEATED_RULE = 'civ1-unit:unit/defeated/emit-and-destroy';
/**
 * The Promotions add-on with Civilization's units: each type's class (`civ1Classes`), and experience from a battle,
 *  taken at the strengths it was fought at, straight before civ1-unit destroys the loser. Civilization's units have no
 *  hit points, so there is no Heal order.
 */
const register = (game) => {
    game.rules.register((0, classes_2.classTableRule)('promotions-civ1:unit/promotion-class', classes_1.civ1Classes), ...(0, experience_1.battleExperience)(game, { before: exports.CIV1_DEFEATED_RULE }));
    (0, heal_1.registerHealing)(game);
};
exports.register = register;
// The plugin loader imports each package for this side effect.
(0, exports.register)(defaultGame_1.defaultGame);
exports.default = exports.register;
//# sourceMappingURL=registerRules.js.map