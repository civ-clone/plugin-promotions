"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerHealing = void 0;
const heal_1 = require("@civ-clone/base-unit-action-heal/heal");
/**
 * The Heal order, in a game with the add-on whose units have hit points (base-unit-action-heal), registered by a set's
 *  glue once the set's healing rule is in the game: `after` is that rule's id. In a game without hit points, nothing.
 */
const registerHealing = (game, after) => (0, heal_1.registerHeal)(game, {
    prefix: 'promotions',
    ...(after === undefined ? {} : { after }),
});
exports.registerHealing = registerHealing;
//# sourceMappingURL=heal.js.map