import Promotion from '@civ-clone/core-unit-promotion/Promotion';

// The Promotions add-on's generic set: a small tree of promotions any set's units can take, by class (`classes.ts`).
//  Each name ends `Promotion`, so no other class in a game shares it (a class's name is what a save and the page know
//  it by).

/** +10% attack and defence. */
export class CombatIPromotion extends Promotion {}
/** +10% attack and defence, after Combat I. */
export class CombatIIPromotion extends Promotion {}
/** +10% attack and defence, after Combat II. */
export class CombatIIIPromotion extends Promotion {}
/** +20% defending on rough ground. */
export class RoughGroundIPromotion extends Promotion {}
/** +20% more defending on rough ground, after Rough ground I and Combat I. */
export class RoughGroundIIPromotion extends Promotion {}
/** +20% attacking onto open ground. */
export class OpenGroundIPromotion extends Promotion {}
/** +20% more attacking onto open ground, after Open ground I and Combat I. */
export class OpenGroundIIPromotion extends Promotion {}
/** +20% defending in a city. */
export class GarrisonIPromotion extends Promotion {}
/** +20% more defending in a city, after Garrison I. */
export class GarrisonIIPromotion extends Promotion {}
/** +20% attacking a city. */
export class CityAssaultIPromotion extends Promotion {}
/** +20% more attacking a city, after City assault I. */
export class CityAssaultIIPromotion extends Promotion {}
/** +50% defending against mounted units, after Combat II or Garrison II. */
export class PikeLinePromotion extends Promotion {}
/** +1 move, after Combat II. */
export class MobilityPromotion extends Promotion {}
/** +1 sight, after Combat I. */
export class SentryPromotion extends Promotion {}
/** +20% attacking ships, after Combat I. */
export class BroadsidePromotion extends Promotion {}
/** +20% attacking aircraft, after Combat I. */
export class AcePromotion extends Promotion {}
/** Units on its tile heal a step more a turn, after Combat II: only in a game that heals its units. */
export class MedicPromotion extends Promotion {}

/** The set, in the order it's listed (`PromotionOrder`): each line together, lowest level first. */
export const promotions: (typeof Promotion)[] = [
  CombatIPromotion,
  CombatIIPromotion,
  CombatIIIPromotion,
  RoughGroundIPromotion,
  RoughGroundIIPromotion,
  OpenGroundIPromotion,
  OpenGroundIIPromotion,
  GarrisonIPromotion,
  GarrisonIIPromotion,
  CityAssaultIPromotion,
  CityAssaultIIPromotion,
  PikeLinePromotion,
  MobilityPromotion,
  SentryPromotion,
  BroadsidePromotion,
  AcePromotion,
  MedicPromotion,
];
