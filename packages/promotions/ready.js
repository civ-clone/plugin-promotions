"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.readyRules = exports.reachedLevel = exports.PROMOTION_READY = void 0;
const experience_1 = require("@civ-clone/base-unit-experience/experience");
const Effect_1 = __importDefault(require("@civ-clone/core-rule/Effect"));
const ExperienceGained_1 = __importDefault(require("@civ-clone/base-unit-experience/Rules/ExperienceGained"));
const promote_1 = require("@civ-clone/base-unit-action-promote/promote");
/** The engine event raised when a unit's experience reaches a level it can choose a promotion for. */
exports.PROMOTION_READY = 'promotions:promotion-ready';
/**
 * Whether the experience `amount` just took `unit` past the threshold of the highest level it has reached: so once as
 *  it reaches a level (once for a gain that crosses two), however much more it then earns before choosing.
 */
const reachedLevel = (unit, amount, game) => {
    const dependencies = (0, experience_1.experienceDependencies)(game), level = (0, experience_1.levelOf)(unit, dependencies), threshold = level > 0 ? (0, experience_1.levelThreshold)(unit, level, dependencies) : null;
    return (threshold !== null && (0, experience_1.experienceOf)(unit, dependencies) - amount < threshold);
};
exports.reachedLevel = reachedLevel;
/**
 * `PROMOTION_READY`, with the unit, as its experience reaches a level it has a promotion to choose for, so its player
 *  can be told (`ui-promotions`). Raises nothing for a level with nothing on offer.
 */
const readyRules = (game) => [
    new ExperienceGained_1.default('promotions:unit/experience-gained/promotion-ready', new Effect_1.default((unit, amount) => {
        if ((0, exports.reachedLevel)(unit, amount, game) &&
            (0, promote_1.offeredPromotions)(unit, game).length > 0) {
            game.engine.emit(exports.PROMOTION_READY, unit);
        }
    })),
];
exports.readyRules = readyRules;
exports.default = exports.readyRules;
//# sourceMappingURL=ready.js.map