"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.valueRules = exports.COMBAT = exports.ALSO_WANTED = exports.WANTED = void 0;
const classes_1 = require("./classes");
const Promotions_1 = require("./Promotions");
const effects_1 = require("./effects");
const treatyLevel_1 = require("@civ-clone/base-diplomacy/lib/treatyLevel");
const Criterion_1 = __importDefault(require("@civ-clone/core-rule/Criterion"));
const Effect_1 = __importDefault(require("@civ-clone/core-rule/Effect"));
const PromotionValue_1 = __importDefault(require("@civ-clone/base-strategy-promotion/Rules/PromotionValue"));
const allowed_1 = require("@civ-clone/core-unit-promotion/allowed");
/** How much a computer player wants a promotion that fits a unit's role or situation (`valueRules`). */
exports.WANTED = 4, 
/** And one that fits a little less: the second choice in that situation. */
exports.ALSO_WANTED = 2, 
/** What every unit gives Combat: wanted, but less than what fits it. */
exports.COMBAT = 1;
/**
 * How computer players choose the add-on's promotions (`PromotionValue`, summed), by a unit's class and situation, as
 *  §10 of the design has it. Ties go to the order the set is listed in (`PromotionOrder`). No number is drawn.
 *
 * - Combat, for every unit;
 * - a defender in a city: Garrison, then Pike line;
 * - a unit on rough ground: Rough ground;
 * - beside an enemy's city (a player it has no ceasefire, peace or alliance with): City assault;
 * - mounted units: Open ground, then Mobility;
 * - ships: Broadside, then Mobility;
 * - aircraft: Ace;
 * - Sentry and Medic, a little, so they're taken once what fits is.
 */
const valueRules = (game) => {
    const classOf = (unit) => (0, allowed_1.promotionClassOf)(unit.constructor, {
        ruleRegistry: game.rules,
    }), inCity = (unit) => game.cities.getByTile(unit.tile()) !== null, 
    // An enemy is a player with no ceasefire, peace or alliance in force: Civ1's rules count any two players who have
    //  met with no peace as at war, and Civ2's let a unit attack a player it only has contact with.
    besideEnemyCity = (unit) => unit
        .tile()
        .getNeighbours()
        .some((tile) => {
        const city = game.cities.getByTile(tile);
        return (city !== null &&
            city.player() !== unit.player() &&
            !(0, treatyLevel_1.hasTreatyLevel)({ interactionRegistry: game.interactions }, unit.player(), city.player(), treatyLevel_1.TreatyLevel.Ceasefire));
    }), onRoughGround = (unit) => effects_1.roughGround.some((TerrainType) => unit.tile().terrain() instanceof TerrainType), value = (name, Promotions, applies, amount) => new PromotionValue_1.default(`promotions:promotion-value/${name}`, new Criterion_1.default((unit, PromotionType) => Promotions.includes(PromotionType)), new Criterion_1.default(applies), new Effect_1.default(() => amount));
    return [
        value('combat', [Promotions_1.CombatIPromotion, Promotions_1.CombatIIPromotion, Promotions_1.CombatIIIPromotion], () => true, exports.COMBAT),
        value('garrison', [Promotions_1.GarrisonIPromotion, Promotions_1.GarrisonIIPromotion], (unit) => classOf(unit) === classes_1.FOOT_DEFENDER && inCity(unit), exports.WANTED),
        value('pike-line', [Promotions_1.PikeLinePromotion], 
        // After Garrison and no more than Combat (§10: "Garrison, then Combat"), which comes first in the order.
        (unit) => classOf(unit) === classes_1.FOOT_DEFENDER && inCity(unit), exports.COMBAT),
        value('rough-ground', [Promotions_1.RoughGroundIPromotion, Promotions_1.RoughGroundIIPromotion], onRoughGround, exports.WANTED),
        value('city-assault', [Promotions_1.CityAssaultIPromotion, Promotions_1.CityAssaultIIPromotion], besideEnemyCity, exports.WANTED),
        value('open-ground', [Promotions_1.OpenGroundIPromotion, Promotions_1.OpenGroundIIPromotion], (unit) => classOf(unit) === classes_1.MOUNTED, exports.WANTED),
        value('mobility', [Promotions_1.MobilityPromotion], (unit) => { var _a; return [classes_1.MOUNTED, classes_1.SHIP].includes((_a = classOf(unit)) !== null && _a !== void 0 ? _a : ''); }, exports.ALSO_WANTED),
        value('broadside', [Promotions_1.BroadsidePromotion], (unit) => classOf(unit) === classes_1.SHIP, exports.WANTED),
        value('ace', [Promotions_1.AcePromotion], (unit) => classOf(unit) === classes_1.AIRCRAFT, exports.WANTED),
        value('sentry', [Promotions_1.SentryPromotion], () => true, exports.COMBAT / 2),
        value('medic', [Promotions_1.MedicPromotion], () => true, exports.COMBAT / 2),
    ];
};
exports.valueRules = valueRules;
//# sourceMappingURL=values.js.map