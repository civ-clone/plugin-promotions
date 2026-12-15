import PromotionClass from '@civ-clone/core-unit-promotion/Rules/PromotionClass';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import Unit from '@civ-clone/core-unit/Unit';

/**
 * The classes the add-on's promotions are offered by (`PromotionClass`). A set's glue package gives each of its unit
 *  types one, from an explicit table: a rule on stats would put Civilization's Swordman (3/1/1) among the siege units.
 *  A type with none takes no promotion and gains no experience (a Settlers, a Diplomat, a Caravan, a transport, a
 *  missile).
 */
export const FOOT_DEFENDER = 'foot-defender',
  FOOT_ATTACKER = 'foot-attacker',
  MOUNTED = 'mounted',
  SIEGE = 'siege',
  SHIP = 'ship',
  AIRCRAFT = 'aircraft';

export type PromotionClassName =
  | typeof FOOT_DEFENDER
  | typeof FOOT_ATTACKER
  | typeof MOUNTED
  | typeof SIEGE
  | typeof SHIP
  | typeof AIRCRAFT;

/** Every class, in the order the Civilopedia lists them. */
export const promotionClasses: readonly PromotionClassName[] = Object.freeze([
  FOOT_DEFENDER,
  FOOT_ATTACKER,
  MOUNTED,
  SIEGE,
  SHIP,
  AIRCRAFT,
]);

/** Foot units, defenders and attackers. */
export const FOOT: readonly PromotionClassName[] = Object.freeze([
  FOOT_DEFENDER,
  FOOT_ATTACKER,
]);

/** A set's table: each unit type's class. A type left out has none. */
export type ClassTable = ReadonlyMap<typeof Unit, PromotionClassName>;

/**
 * A `PromotionClass` rule answering from `table` for the types it names, and nothing for any other, so another rule
 *  (or none) decides those.
 */
export const classTableRule = (id: string, table: ClassTable): PromotionClass =>
  new PromotionClass(
    id,
    new Criterion((UnitType: typeof Unit): boolean => table.has(UnitType)),
    new Effect(
      (UnitType: typeof Unit): PromotionClassName => table.get(UnitType)!
    )
  );
