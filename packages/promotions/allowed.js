"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.allowedRules = exports.requirements = void 0;
const classes_1 = require("./classes");
const Promotions_1 = require("./Promotions");
const PromotionAllowed_1 = __importDefault(require("@civ-clone/core-unit-promotion/Rules/PromotionAllowed"));
const Criterion_1 = __importDefault(require("@civ-clone/core-rule/Criterion"));
const Effect_1 = __importDefault(require("@civ-clone/core-rule/Effect"));
const PromotionOrder_1 = __importDefault(require("@civ-clone/core-unit-promotion/Rules/PromotionOrder"));
const capabilities_1 = require("@civ-clone/core-unit-promotion/capabilities");
/** Who may take each of the add-on's promotions, and what it needs first: the generic set's table. */
exports.requirements = new Map([
    [Promotions_1.CombatIPromotion, {}],
    [Promotions_1.CombatIIPromotion, { needs: [Promotions_1.CombatIPromotion] }],
    [Promotions_1.CombatIIIPromotion, { needs: [Promotions_1.CombatIIPromotion] }],
    [Promotions_1.RoughGroundIPromotion, { classes: classes_1.FOOT }],
    [
        Promotions_1.RoughGroundIIPromotion,
        { classes: classes_1.FOOT, needs: [Promotions_1.RoughGroundIPromotion, Promotions_1.CombatIPromotion] },
    ],
    [Promotions_1.OpenGroundIPromotion, { classes: [classes_1.FOOT_ATTACKER, classes_1.MOUNTED] }],
    [
        Promotions_1.OpenGroundIIPromotion,
        {
            classes: [classes_1.FOOT_ATTACKER, classes_1.MOUNTED],
            needs: [Promotions_1.OpenGroundIPromotion, Promotions_1.CombatIPromotion],
        },
    ],
    [Promotions_1.GarrisonIPromotion, { classes: [classes_1.FOOT_DEFENDER] }],
    [
        Promotions_1.GarrisonIIPromotion,
        { classes: [classes_1.FOOT_DEFENDER], needs: [Promotions_1.GarrisonIPromotion] },
    ],
    [Promotions_1.CityAssaultIPromotion, { classes: [classes_1.FOOT_ATTACKER, classes_1.SIEGE] }],
    [
        Promotions_1.CityAssaultIIPromotion,
        { classes: [classes_1.FOOT_ATTACKER, classes_1.SIEGE], needs: [Promotions_1.CityAssaultIPromotion] },
    ],
    [
        Promotions_1.PikeLinePromotion,
        {
            classes: [classes_1.FOOT_DEFENDER],
            needs: [[Promotions_1.CombatIIPromotion, Promotions_1.GarrisonIIPromotion]],
        },
    ],
    [Promotions_1.MobilityPromotion, { classes: [classes_1.MOUNTED, classes_1.SHIP], needs: [Promotions_1.CombatIIPromotion] }],
    [
        Promotions_1.SentryPromotion,
        { classes: [classes_1.FOOT_DEFENDER, classes_1.MOUNTED, classes_1.SHIP], needs: [Promotions_1.CombatIPromotion] },
    ],
    [Promotions_1.BroadsidePromotion, { classes: [classes_1.SHIP], needs: [Promotions_1.CombatIPromotion] }],
    [Promotions_1.AcePromotion, { classes: [classes_1.AIRCRAFT], needs: [Promotions_1.CombatIPromotion] }],
    [
        Promotions_1.MedicPromotion,
        {
            classes: [...classes_1.FOOT, classes_1.MOUNTED],
            needs: [Promotions_1.CombatIIPromotion],
        },
    ],
]);
/**
 * The `PromotionAllowed` rules for the set (`requirements`), and the `PromotionOrder` rule listing it as `promotions`
 *  does. Medic is allowed only in a game that heals its units (core-unit-promotion's `hasHealing`), asked the first
 *  time it's needed, once every package's rules are in the game.
 */
const allowedRules = (game) => {
    let healing = null;
    const healsUnits = () => (healing !== null && healing !== void 0 ? healing : (healing = (0, capabilities_1.hasHealing)(game)));
    return [
        new PromotionAllowed_1.default('promotions:promotion/allowed', new Criterion_1.default((PromotionType) => exports.requirements.has(PromotionType)), new Criterion_1.default((PromotionType) => PromotionType !== Promotions_1.MedicPromotion || healsUnits()), new Effect_1.default((PromotionType) => exports.requirements.get(PromotionType))),
        new PromotionOrder_1.default('promotions:promotion/order', new Effect_1.default(() => Promotions_1.promotions)),
    ];
};
exports.allowedRules = allowedRules;
//# sourceMappingURL=allowed.js.map