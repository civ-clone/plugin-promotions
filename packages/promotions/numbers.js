"use strict";
// The add-on's numbers. Each effect's share is of the unit type's base attack or defence, so effects add up the same
//  whatever order they run in.
//
// ui-promotions' page reads them too (its `values.ts`), so this module imports nothing: anything it did would go into the
//  page's bundle.
Object.defineProperty(exports, "__esModule", { value: true });
exports.BARBARIAN_EXPERIENCE_CAP = exports.MEDIC_STEPS = exports.SENTRY_SIGHT = exports.MOBILITY_MOVES = exports.ACE_SHARE = exports.BROADSIDE_SHARE = exports.PIKE_LINE_SHARE = exports.CITY_ASSAULT_SHARE = exports.GARRISON_SHARE = exports.TERRAIN_SHARE = exports.COMBAT_SHARE = void 0;
/** Combat I, II and III: each +10% attack and defence. */
exports.COMBAT_SHARE = 0.1;
/** Rough ground, Open ground, Garrison and City assault, each level: +20%. */
exports.TERRAIN_SHARE = 0.2;
/** Garrison, each level: +20% defending in a city. */
exports.GARRISON_SHARE = 0.2;
/** City assault, each level: +20% attacking a city. */
exports.CITY_ASSAULT_SHARE = 0.2;
/** Pike line: +50% defending against mounted units. */
exports.PIKE_LINE_SHARE = 0.5;
/** Broadside: +20% attacking ships. */
exports.BROADSIDE_SHARE = 0.2;
/** Ace: +20% attacking aircraft. */
exports.ACE_SHARE = 0.2;
/** Mobility: +1 move. */
exports.MOBILITY_MOVES = 1;
/** Sentry: +1 sight. */
exports.SENTRY_SIGHT = 1;
/** Medic: units on its tile heal a step more a turn. */
exports.MEDIC_STEPS = 1;
/** The most experience a unit gains from fighting barbarians (Civilization IV's). */
exports.BARBARIAN_EXPERIENCE_CAP = 10;
//# sourceMappingURL=numbers.js.map