import Promotion from '@civ-clone/core-unit-promotion/Promotion';
/** +10% attack and defence. */
export declare class CombatIPromotion extends Promotion {
}
/** +10% attack and defence, after Combat I. */
export declare class CombatIIPromotion extends Promotion {
}
/** +10% attack and defence, after Combat II. */
export declare class CombatIIIPromotion extends Promotion {
}
/** +20% defending on rough ground. */
export declare class RoughGroundIPromotion extends Promotion {
}
/** +20% more defending on rough ground, after Rough ground I and Combat I. */
export declare class RoughGroundIIPromotion extends Promotion {
}
/** +20% attacking onto open ground. */
export declare class OpenGroundIPromotion extends Promotion {
}
/** +20% more attacking onto open ground, after Open ground I and Combat I. */
export declare class OpenGroundIIPromotion extends Promotion {
}
/** +20% defending in a city. */
export declare class GarrisonIPromotion extends Promotion {
}
/** +20% more defending in a city, after Garrison I. */
export declare class GarrisonIIPromotion extends Promotion {
}
/** +20% attacking a city. */
export declare class CityAssaultIPromotion extends Promotion {
}
/** +20% more attacking a city, after City assault I. */
export declare class CityAssaultIIPromotion extends Promotion {
}
/** +50% defending against mounted units, after Combat II or Garrison II. */
export declare class PikeLinePromotion extends Promotion {
}
/** +1 move, after Combat II. */
export declare class MobilityPromotion extends Promotion {
}
/** +1 sight, after Combat I. */
export declare class SentryPromotion extends Promotion {
}
/** +20% attacking ships, after Combat I. */
export declare class BroadsidePromotion extends Promotion {
}
/** +20% attacking aircraft, after Combat I. */
export declare class AcePromotion extends Promotion {
}
/** Units on its tile heal a step more a turn, after Combat II: only in a game that heals its units. */
export declare class MedicPromotion extends Promotion {
}
/** The set, in the order it's listed (`PromotionOrder`): each line together, lowest level first. */
export declare const promotions: (typeof Promotion)[];
