"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.grantRules = exports.isVeteran = void 0;
const experience_1 = require("@civ-clone/base-unit-experience/experience");
const Criterion_1 = __importDefault(require("@civ-clone/core-rule/Criterion"));
const Effect_1 = __importDefault(require("@civ-clone/core-rule/Effect"));
const GrantPromotion_1 = __importDefault(require("@civ-clone/core-unit-promotion/Rules/GrantPromotion"));
const Veteran_1 = __importDefault(require("@civ-clone/base-unit-improvement-veteran/UnitImprovements/Veteran"));
/** Whether `PromotionType` is the set's Veteran (or a kind of it). */
const isVeteran = (PromotionType) => PromotionType === Veteran_1.default || PromotionType.prototype instanceof Veteran_1.default;
exports.isVeteran = isVeteran;
/**
 * The add-on replaces a set's own promotions (Dom's answers 7 and 12): the one `GrantPromotion` rule, asked by every
 *  grant of `Veteran` (core-unit-promotion's `grantPromotion`), answers for a unit that can gain experience:
 *
 * - from a battle: nothing (`null`). Experience from the battle replaces it, and a set that draws for a veteran on a win
 *   is answered a chance of 0 by its glue, so it draws nothing;
 * - from anything else (a building such as Barracks, a government, a mission, an event): experience to its next level
 *   (`{ xp }`), so the unit has a promotion of its choice to take.
 *
 * A unit that can't gain experience (one whose type has no promotion class: a Diplomat or Spy) keeps the grant as the
 *  set gives it. A promotion the player chose (`choice`) is never asked about.
 */
const grantRules = (game) => [
    new GrantPromotion_1.default('promotions:unit/grant-promotion/experience-instead', new Criterion_1.default((unit, PromotionType, cause) => cause !== 'choice' && (0, exports.isVeteran)(PromotionType)), new Criterion_1.default((unit) => (0, experience_1.canGainExperience)(unit, (0, experience_1.experienceDependencies)(game))), new Effect_1.default((unit, PromotionType, cause) => {
        var _a;
        return cause === 'battle'
            ? null
            : {
                xp: (_a = (0, experience_1.experienceToNextLevel)(unit, (0, experience_1.experienceDependencies)(game))) !== null && _a !== void 0 ? _a : 0,
            };
    })),
];
exports.grantRules = grantRules;
//# sourceMappingURL=grants.js.map