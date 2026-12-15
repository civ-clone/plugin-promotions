"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.nextLevelAdditionalData = void 0;
const experience_1 = require("@civ-clone/base-unit-experience/experience");
const AdditionalData_1 = __importDefault(require("@civ-clone/core-data-object/AdditionalData"));
const Unit_1 = __importDefault(require("@civ-clone/core-unit/Unit"));
/**
 * The experience a unit's next level not yet reached needs, as `nextLevelExperience`: the one after the highest it has
 *  reached, whether or not it has taken the levels before it. `experience`'s `next` is the level after those it has
 *  taken, which a unit owed more than one has passed already ("8 / 5"). `null` past the last level, and for a unit
 *  that can't gain experience, as `experience` is. For its player alone, as its experience is (`ui-promotions`).
 */
const nextLevelAdditionalData = (game) => [
    new AdditionalData_1.default(Unit_1.default, 'nextLevelExperience', (unit) => {
        const dependencies = (0, experience_1.experienceDependencies)(game);
        return (0, experience_1.canGainExperience)(unit, dependencies)
            ? (0, experience_1.levelThreshold)(unit, (0, experience_1.levelOf)(unit, dependencies) + 1, dependencies)
            : null;
    }),
];
exports.nextLevelAdditionalData = nextLevelAdditionalData;
exports.default = exports.nextLevelAdditionalData;
//# sourceMappingURL=nextLevel.js.map