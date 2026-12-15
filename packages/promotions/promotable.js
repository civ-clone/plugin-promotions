"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.promotableAdditionalData = void 0;
const experience_1 = require("@civ-clone/base-unit-experience/experience");
const AdditionalData_1 = __importDefault(require("@civ-clone/core-data-object/AdditionalData"));
const Unit_1 = __importDefault(require("@civ-clone/core-unit/Unit"));
const promote_1 = require("@civ-clone/base-unit-action-promote/promote");
/**
 * Whether a unit has a promotion to choose now, as `promotable`: a level owed, and something on offer for it (a unit
 *  owed a level with nothing left it can take has none), and `null` for a unit that can't gain experience, as
 *  `experience` is. What's on offer is only worked out for a unit owed a level (`offeredPromotions`). For its player
 *  alone, as its experience is (`ui-promotions`).
 */
const promotableAdditionalData = (game) => [
    new AdditionalData_1.default(Unit_1.default, 'promotable', (unit) => (0, experience_1.canGainExperience)(unit, (0, experience_1.experienceDependencies)(game))
        ? (0, promote_1.offeredPromotions)(unit, game).length > 0
        : null),
];
exports.promotableAdditionalData = promotableAdditionalData;
exports.default = exports.promotableAdditionalData;
//# sourceMappingURL=promotable.js.map