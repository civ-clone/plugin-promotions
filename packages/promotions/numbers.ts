// The add-on's numbers. Each effect's share is of the unit type's base attack or defence, so effects add up the same
//  whatever order they run in.
//
// ui-promotions' page reads them too (its `values.ts`), so this module imports nothing: anything it did would go into the
//  page's bundle.

/** Combat I, II and III: each +10% attack and defence. */
export const COMBAT_SHARE = 0.1;
/** Rough ground, Open ground, Garrison and City assault, each level: +20%. */
export const TERRAIN_SHARE = 0.2;
/** Garrison, each level: +20% defending in a city. */
export const GARRISON_SHARE = 0.2;
/** City assault, each level: +20% attacking a city. */
export const CITY_ASSAULT_SHARE = 0.2;
/** Pike line: +50% defending against mounted units. */
export const PIKE_LINE_SHARE = 0.5;
/** Broadside: +20% attacking ships. */
export const BROADSIDE_SHARE = 0.2;
/** Ace: +20% attacking aircraft. */
export const ACE_SHARE = 0.2;
/** Mobility: +1 move. */
export const MOBILITY_MOVES = 1;
/** Sentry: +1 sight. */
export const SENTRY_SIGHT = 1;
/** Medic: units on its tile heal a step more a turn. */
export const MEDIC_STEPS = 1;

/** The most experience a unit gains from fighting barbarians (Civilization IV's). */
export const BARBARIAN_EXPERIENCE_CAP = 10;
