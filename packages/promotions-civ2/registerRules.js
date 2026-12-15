"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = exports.SUN_TZU_EXPERIENCE_PERCENT = exports.SUN_TZU_RULE = exports.CIV2_HEALING_RULE = exports.CIV2_DEFEATED_RULE = void 0;
const experience_1 = require("@civ-clone/base-unit-experience/experience");
const Before_1 = __importDefault(require("@civ-clone/core-rule/Priorities/Before"));
const Criterion_1 = __importDefault(require("@civ-clone/core-rule/Criterion"));
const Effect_1 = __importDefault(require("@civ-clone/core-rule/Effect"));
const ExperienceModifier_1 = __importDefault(require("@civ-clone/base-unit-experience/Rules/ExperienceModifier"));
const High_1 = __importDefault(require("@civ-clone/core-rule/Priorities/High"));
const Rules_1 = require("@civ-clone/base-unit-veteran-promotion/lib/Rules");
const experience_2 = require("@civ-clone/promotions/experience");
const classes_1 = require("./classes");
const classes_2 = require("@civ-clone/promotions/classes");
const defaultGame_1 = require("@civ-clone/core-game/defaultGame");
const heal_1 = require("@civ-clone/promotions/heal");
const combatRoundsRules_1 = require("@civ-clone/base-combat-rounds/lib/combatRoundsRules");
/** civ2-unit's rule that destroys a battle's loser. */
exports.CIV2_DEFEATED_RULE = 'civ2-unit:unit/defeated/emit-and-destroy';
/** civ2-unit's rule that heals units as each turn starts. */
exports.CIV2_HEALING_RULE = 'civ2-unit:player/turn-start/heal-units';
/** civ2-wonder's rule that makes every battle won by Sun Tzu's War Academy's owner a veteran's. */
exports.SUN_TZU_RULE = 'civ2-wonder:unit/promotion-chance/sun-tzus-war-academy';
/** How much more experience a battle gives the units of Sun Tzu's War Academy's owner, in percent: double. */
exports.SUN_TZU_EXPERIENCE_PERCENT = 100;
/**
 * The Promotions add-on with Civilization II's units:
 *
 * - each type's class (`civ2Classes`);
 * - experience from a battle, at the strengths it was fought at in rounds (base-combat-rounds' `roundsStrengths`, which
 *   count damage), straight before civ2-unit destroys the loser;
 * - no veteran drawn for a win: the chance is 0 for a unit that gains experience, answered before Sun Tzu's War
 *   Academy's certainty (the first answer counts), so no number is drawn. The Wonder's owner's units gain double
 *   experience from a battle instead, while the Wonder's rule says it applies to them;
 * - the Heal order, after civ2-unit's own healing, which it leaves as it is.
 */
const register = (game) => {
    const dependencies = () => (0, experience_1.experienceDependencies)(game);
    game.rules.register((0, classes_2.classTableRule)('promotions-civ2:unit/promotion-class', classes_1.civ2Classes), ...(0, experience_2.battleExperience)(game, {
        before: exports.CIV2_DEFEATED_RULE,
        strengths: (0, combatRoundsRules_1.roundsStrengths)(game.rules),
    }), new Rules_1.PromotionChance('promotions-civ2:unit/promotion-chance/experience-instead', new Before_1.default(exports.SUN_TZU_RULE, new High_1.default()), new Criterion_1.default((winner) => (0, experience_1.canGainExperience)(winner, dependencies())), new Effect_1.default(() => 0)), new ExperienceModifier_1.default('promotions-civ2:unit/experience-modifier/sun-tzus-war-academy', new Criterion_1.default((unit, cause) => cause === 'battle'), new Criterion_1.default((unit) => {
        const rule = game.rules.getById(exports.SUN_TZU_RULE);
        return rule !== null && rule.enabled() && rule.validate(unit);
    }), new Effect_1.default(() => exports.SUN_TZU_EXPERIENCE_PERCENT)));
    (0, heal_1.registerHealing)(game, exports.CIV2_HEALING_RULE);
};
exports.register = register;
// The plugin loader imports each package for this side effect.
(0, exports.register)(defaultGame_1.defaultGame);
exports.default = exports.register;
//# sourceMappingURL=registerRules.js.map