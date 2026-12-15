"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.effectRules = exports.promotionSight = exports.openGround = exports.roughGround = void 0;
const numbers_1 = require("./numbers");
const Promotions_1 = require("./Promotions");
const classes_1 = require("./classes");
const effects_1 = require("@civ-clone/core-unit-promotion/effects");
const Yields_1 = require("@civ-clone/core-unit/Yields");
const Criterion_1 = __importDefault(require("@civ-clone/core-rule/Criterion"));
const Description_1 = __importDefault(require("@civ-clone/core-rule/Description"));
const Desert_1 = __importDefault(require("@civ-clone/base-terrain-desert/Desert"));
const Effect_1 = __importDefault(require("@civ-clone/core-rule/Effect"));
const Forest_1 = __importDefault(require("@civ-clone/base-terrain-forest/Forest"));
const Grassland_1 = __importDefault(require("@civ-clone/base-terrain-grassland/Grassland"));
const Hills_1 = __importDefault(require("@civ-clone/base-terrain-hills/Hills"));
const Jungle_1 = __importDefault(require("@civ-clone/base-terrain-jungle/Jungle"));
const Mountains_1 = __importDefault(require("@civ-clone/base-terrain-mountains/Mountains"));
const Plains_1 = __importDefault(require("@civ-clone/base-terrain-plains/Plains"));
const Swamp_1 = __importDefault(require("@civ-clone/base-terrain-swamp/Swamp"));
const Tundra_1 = __importDefault(require("@civ-clone/base-terrain-tundra/Tundra"));
const Yield_1 = require("@civ-clone/core-unit/Rules/Yield");
const promotions_1 = require("@civ-clone/core-unit-promotion/promotions");
const allowed_1 = require("@civ-clone/core-unit-promotion/allowed");
/** Rough ground: where Rough ground's defence applies. */
exports.roughGround = [
    Hills_1.default,
    Mountains_1.default,
    Forest_1.default,
    Jungle_1.default,
    Swamp_1.default,
];
/** Open ground: where Open ground's attack applies. */
exports.openGround = [
    Grassland_1.default,
    Plains_1.default,
    Desert_1.default,
    Tundra_1.default,
];
const isOn = (tile, terrains) => terrains.some((TerrainType) => tile.terrain() instanceof TerrainType);
/**
 * A unit `Yield` rule: a unit with `Promotion` sees `sight` tiles further. Described as `{ type: 'unit_visibility',
 *  subject: Promotion, value: sight }`.
 */
const promotionSight = ({ id, Promotion: PromotionType, sight, }, game) => new Yield_1.Yield(id, new Criterion_1.default((unit, unitYield) => unitYield instanceof Yields_1.Visibility), new Criterion_1.default((unit) => (0, promotions_1.hasPromotion)(unit, PromotionType, {
    unitImprovementRegistry: game.unitImprovements,
})), new Effect_1.default((unit, unitYield) => unitYield.add(sight, PromotionType.name)), new Description_1.default({
    type: 'unit_visibility',
    subject: PromotionType,
    value: sight,
}));
exports.promotionSight = promotionSight;
/**
 * What each of the add-on's promotions does, as rules built by core-unit-promotion's builders, each with a
 *  `Description` for the Civilopedia. Medic's rule (`PromotionHealing`) only matters in a game whose healing asks it;
 *  Medic is offered only in a game that heals its units (`allowed.ts`).
 */
const effectRules = (game) => {
    const dependencies = {
        ruleRegistry: game.rules,
        unitImprovementRegistry: game.unitImprovements,
        unitRegistry: game.units,
    }, id = (name) => `promotions:promotion/${name}`, inCity = (unit) => game.cities.getByTile(unit.tile()) !== null, classOf = (unit) => (0, allowed_1.promotionClassOf)(unit.constructor, {
        ruleRegistry: game.rules,
    });
    return [
        ...[Promotions_1.CombatIPromotion, Promotions_1.CombatIIPromotion, Promotions_1.CombatIIIPromotion].flatMap((PromotionType, index) => [Yields_1.Attack, Yields_1.Defence].map((YieldType) => (0, effects_1.promotionYield)({
            id: id(`combat-${index + 1}/${YieldType === Yields_1.Attack ? 'attack' : 'defence'}`),
            Promotion: PromotionType,
            share: numbers_1.COMBAT_SHARE,
            Yield: YieldType,
        }, dependencies))),
        ...[Promotions_1.RoughGroundIPromotion, Promotions_1.RoughGroundIIPromotion].map((PromotionType, index) => (0, effects_1.promotionStrength)({
            id: id(`rough-ground-${index + 1}`),
            Promotion: PromotionType,
            share: numbers_1.TERRAIN_SHARE,
            side: 'defence',
            when: (unit) => isOn(unit.tile(), exports.roughGround),
            describe: { on: exports.roughGround },
        }, dependencies)),
        ...[Promotions_1.OpenGroundIPromotion, Promotions_1.OpenGroundIIPromotion].map((PromotionType, index) => (0, effects_1.promotionStrength)({
            id: id(`open-ground-${index + 1}`),
            Promotion: PromotionType,
            share: numbers_1.TERRAIN_SHARE,
            side: 'attack',
            when: (unit, other) => isOn(other.tile(), exports.openGround),
            describe: { attackingOnto: exports.openGround },
        }, dependencies)),
        ...[Promotions_1.GarrisonIPromotion, Promotions_1.GarrisonIIPromotion].map((PromotionType, index) => (0, effects_1.promotionStrength)({
            id: id(`garrison-${index + 1}`),
            Promotion: PromotionType,
            share: numbers_1.GARRISON_SHARE,
            side: 'defence',
            when: (unit) => inCity(unit),
            describe: { inCity: true },
        }, dependencies)),
        ...[Promotions_1.CityAssaultIPromotion, Promotions_1.CityAssaultIIPromotion].map((PromotionType, index) => (0, effects_1.promotionStrength)({
            id: id(`city-assault-${index + 1}`),
            Promotion: PromotionType,
            share: numbers_1.CITY_ASSAULT_SHARE,
            side: 'attack',
            when: (unit, other) => inCity(other),
            describe: { attackingCity: true },
        }, dependencies)),
        (0, effects_1.promotionStrength)({
            id: id('pike-line'),
            Promotion: Promotions_1.PikeLinePromotion,
            share: numbers_1.PIKE_LINE_SHARE,
            side: 'defence',
            when: (unit, other) => classOf(other) === classes_1.MOUNTED,
            // `versus`, not the renderer's `against`: the add-on's own wording says it (`ui-promotions`).
            describe: { versus: classes_1.MOUNTED },
        }, dependencies),
        (0, effects_1.promotionMoves)({
            id: id('mobility'),
            Promotion: Promotions_1.MobilityPromotion,
            moves: numbers_1.MOBILITY_MOVES,
        }, dependencies),
        (0, exports.promotionSight)({ id: id('sentry'), Promotion: Promotions_1.SentryPromotion, sight: numbers_1.SENTRY_SIGHT }, game),
        (0, effects_1.promotionStrength)({
            id: id('broadside'),
            Promotion: Promotions_1.BroadsidePromotion,
            share: numbers_1.BROADSIDE_SHARE,
            side: 'attack',
            when: (unit, other) => classOf(other) === classes_1.SHIP,
            describe: { versus: classes_1.SHIP },
        }, dependencies),
        (0, effects_1.promotionStrength)({
            id: id('ace'),
            Promotion: Promotions_1.AcePromotion,
            share: numbers_1.ACE_SHARE,
            side: 'attack',
            when: (unit, other) => classOf(other) === classes_1.AIRCRAFT,
            describe: { versus: classes_1.AIRCRAFT },
        }, dependencies),
        (0, effects_1.promotionHeal)({ id: id('medic'), Promotion: Promotions_1.MedicPromotion, steps: numbers_1.MEDIC_STEPS }, dependencies),
    ];
};
exports.effectRules = effectRules;
//# sourceMappingURL=effects.js.map