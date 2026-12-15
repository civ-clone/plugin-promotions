"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.classTableRule = exports.FOOT = exports.promotionClasses = exports.AIRCRAFT = exports.SHIP = exports.SIEGE = exports.MOUNTED = exports.FOOT_ATTACKER = exports.FOOT_DEFENDER = void 0;
const PromotionClass_1 = __importDefault(require("@civ-clone/core-unit-promotion/Rules/PromotionClass"));
const Criterion_1 = __importDefault(require("@civ-clone/core-rule/Criterion"));
const Effect_1 = __importDefault(require("@civ-clone/core-rule/Effect"));
/**
 * The classes the add-on's promotions are offered by (`PromotionClass`). A set's glue package gives each of its unit
 *  types one, from an explicit table: a rule on stats would put Civilization's Swordman (3/1/1) among the siege units.
 *  A type with none takes no promotion and gains no experience (a Settlers, a Diplomat, a Caravan, a transport, a
 *  missile).
 */
exports.FOOT_DEFENDER = 'foot-defender', exports.FOOT_ATTACKER = 'foot-attacker', exports.MOUNTED = 'mounted', exports.SIEGE = 'siege', exports.SHIP = 'ship', exports.AIRCRAFT = 'aircraft';
/** Every class, in the order the Civilopedia lists them. */
exports.promotionClasses = Object.freeze([
    exports.FOOT_DEFENDER,
    exports.FOOT_ATTACKER,
    exports.MOUNTED,
    exports.SIEGE,
    exports.SHIP,
    exports.AIRCRAFT,
]);
/** Foot units, defenders and attackers. */
exports.FOOT = Object.freeze([
    exports.FOOT_DEFENDER,
    exports.FOOT_ATTACKER,
]);
/**
 * A `PromotionClass` rule answering from `table` for the types it names, and nothing for any other, so another rule
 *  (or none) decides those.
 */
const classTableRule = (id, table) => new PromotionClass_1.default(id, new Criterion_1.default((UnitType) => table.has(UnitType)), new Effect_1.default((UnitType) => table.get(UnitType)));
exports.classTableRule = classTableRule;
//# sourceMappingURL=classes.js.map