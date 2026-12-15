"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = void 0;
const allowed_1 = require("./allowed");
const available_1 = require("./available");
const defaultGame_1 = require("@civ-clone/core-game/defaultGame");
const effects_1 = require("./effects");
const additionalData_1 = require("@civ-clone/base-unit-experience/additionalData");
const experience_1 = require("./experience");
const grants_1 = require("./grants");
const nextLevel_1 = require("./nextLevel");
const promotable_1 = require("./promotable");
const Promotions_1 = require("./Promotions");
const ready_1 = require("./ready");
const taken_1 = require("./taken");
const experienceRules_1 = require("@civ-clone/base-unit-experience/experienceRules");
const promote_1 = require("@civ-clone/base-unit-action-promote/promote");
const register_1 = require("@civ-clone/base-strategy-promotion/register");
const values_1 = require("./values");
/**
 * The add-on's rules, in `game`, after the set's own: experience and its levels, the generic set of promotions with
 *  what each does and who may take it, choosing them (`PromoteUnit`), the set's own grants of Veteran turned into
 *  experience, and the computer players' choosing. A set's glue (`@civ-clone/promotions-civ1`, `promotions-civ2`)
 *  adds its unit types' classes, where its battles give experience, and the Heal order.
 */
const register = (game) => {
    game.availableUnitImprovements.register(...Promotions_1.promotions);
    (0, experienceRules_1.registerExperience)(game, { prefix: 'promotions' });
    game.rules.register(...(0, experience_1.experienceNumberRules)(), ...(0, effects_1.effectRules)(game), ...(0, allowed_1.allowedRules)(game), ...(0, grants_1.grantRules)(game), ...(0, values_1.valueRules)(game), ...(0, ready_1.readyRules)(game), ...(0, taken_1.takenRules)(game), ...(0, available_1.availableRules)(game));
    // A unit's experience, what its next level not yet reached needs, and whether it has a promotion to choose, for its
    //  own player (`ui-promotions` keeps them from anyone else).
    game.additionalData.register(...(0, additionalData_1.experienceAdditionalData)(game), ...(0, nextLevel_1.nextLevelAdditionalData)(game), ...(0, promotable_1.promotableAdditionalData)(game));
    (0, promote_1.registerPromote)(game, { prefix: 'promotions' });
    // The computer players' choosing. They order a damaged unit to heal themselves, where they rest it (simple-ai-client's
    //  `retreatToHeal`, from civ-clone/simple-ai-client#117), so base-strategy-promotion's approximation of that (`HealUnits`) isn't wanted: it would only hold
    //  units the computer player leaves free on purpose, a ferry or a Caravan resting in port.
    (0, register_1.registerPromotionStrategies)(game, { heal: false });
};
exports.register = register;
// The plugin loader imports each package for this side effect.
(0, exports.register)(defaultGame_1.defaultGame);
exports.default = exports.register;
//# sourceMappingURL=registerRules.js.map