"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.battleExperience = exports.experienceNumberRules = exports.STRENGTH_EXPERIENCE_RULE = exports.BATTLE_EXPERIENCE_RULE = void 0;
const experienceRules_1 = require("@civ-clone/base-unit-experience/experienceRules");
const numbers_1 = require("@civ-clone/base-unit-experience/numbers");
const Before_1 = __importDefault(require("@civ-clone/core-rule/Priorities/Before"));
const numbers_2 = require("./numbers");
const High_1 = __importDefault(require("@civ-clone/core-rule/Priorities/High"));
const isBarbarian_1 = require("@civ-clone/base-civilization-barbarian/isBarbarian");
/** The id of the `Defeated` rule giving a battle's winner its experience (`battleExperience`). */
exports.BATTLE_EXPERIENCE_RULE = 'promotions:unit/defeated/experience';
/** The id of the `BattleExperience` rule, Civilization IV's numbers (`battleExperience`). */
exports.STRENGTH_EXPERIENCE_RULE = 'promotions:unit/battle-experience/strength';
/**
 * The experience levels need, Civilization IV's (level n at n² + 1: 2, 5, 10, 17, 26), and its cap on what's learnt
 *  from barbarians (10). Registered by the add-on, in every set.
 */
const experienceNumberRules = () => [
    ...(0, numbers_1.squaredLevelThresholdRules)({ id: 'promotions:unit/level-threshold' }),
    ...(0, numbers_1.experienceCapRules)({
        id: 'promotions:unit/experience-cap/barbarians',
        cap: numbers_2.BARBARIAN_EXPERIENCE_CAP,
        appliesTo: (unit, other) => (0, isBarbarian_1.isBarbarian)(other.player()),
    }),
];
exports.experienceNumberRules = experienceNumberRules;
/**
 * A battle's winner gains experience, Civilization IV's way (a winning attacker `clamp(round(4 × D / A), 1, 10)`, a
 *  winning defender `clamp(round(2 × A / D), 1, 10)`, at the strengths fought at), from a `Defeated` rule placed before
 *  the set's own that destroys the loser. A set's glue registers these, as only it knows that rule and how its battles
 *  are fought.
 */
const battleExperience = (game, { before, strengths = (0, experienceRules_1.attackStrengths)(game.rules), } = {}) => {
    const priority = before === undefined ? new High_1.default() : new Before_1.default(before, new High_1.default());
    return [
        ...(0, experienceRules_1.battleExperienceRules)(game, { id: exports.BATTLE_EXPERIENCE_RULE, priority }),
        ...(0, numbers_1.strengthExperienceRules)(game, {
            id: exports.STRENGTH_EXPERIENCE_RULE,
            strengths,
        }),
    ];
};
exports.battleExperience = battleExperience;
//# sourceMappingURL=experience.js.map