"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.promotions = exports.MedicPromotion = exports.AcePromotion = exports.BroadsidePromotion = exports.SentryPromotion = exports.MobilityPromotion = exports.PikeLinePromotion = exports.CityAssaultIIPromotion = exports.CityAssaultIPromotion = exports.GarrisonIIPromotion = exports.GarrisonIPromotion = exports.OpenGroundIIPromotion = exports.OpenGroundIPromotion = exports.RoughGroundIIPromotion = exports.RoughGroundIPromotion = exports.CombatIIIPromotion = exports.CombatIIPromotion = exports.CombatIPromotion = void 0;
const Promotion_1 = __importDefault(require("@civ-clone/core-unit-promotion/Promotion"));
// The Promotions add-on's generic set: a small tree of promotions any set's units can take, by class (`classes.ts`).
//  Each name ends `Promotion`, so no other class in a game shares it (a class's name is what a save and the page know
//  it by).
/** +10% attack and defence. */
class CombatIPromotion extends Promotion_1.default {
}
exports.CombatIPromotion = CombatIPromotion;
/** +10% attack and defence, after Combat I. */
class CombatIIPromotion extends Promotion_1.default {
}
exports.CombatIIPromotion = CombatIIPromotion;
/** +10% attack and defence, after Combat II. */
class CombatIIIPromotion extends Promotion_1.default {
}
exports.CombatIIIPromotion = CombatIIIPromotion;
/** +20% defending on rough ground. */
class RoughGroundIPromotion extends Promotion_1.default {
}
exports.RoughGroundIPromotion = RoughGroundIPromotion;
/** +20% more defending on rough ground, after Rough ground I and Combat I. */
class RoughGroundIIPromotion extends Promotion_1.default {
}
exports.RoughGroundIIPromotion = RoughGroundIIPromotion;
/** +20% attacking onto open ground. */
class OpenGroundIPromotion extends Promotion_1.default {
}
exports.OpenGroundIPromotion = OpenGroundIPromotion;
/** +20% more attacking onto open ground, after Open ground I and Combat I. */
class OpenGroundIIPromotion extends Promotion_1.default {
}
exports.OpenGroundIIPromotion = OpenGroundIIPromotion;
/** +20% defending in a city. */
class GarrisonIPromotion extends Promotion_1.default {
}
exports.GarrisonIPromotion = GarrisonIPromotion;
/** +20% more defending in a city, after Garrison I. */
class GarrisonIIPromotion extends Promotion_1.default {
}
exports.GarrisonIIPromotion = GarrisonIIPromotion;
/** +20% attacking a city. */
class CityAssaultIPromotion extends Promotion_1.default {
}
exports.CityAssaultIPromotion = CityAssaultIPromotion;
/** +20% more attacking a city, after City assault I. */
class CityAssaultIIPromotion extends Promotion_1.default {
}
exports.CityAssaultIIPromotion = CityAssaultIIPromotion;
/** +50% defending against mounted units, after Combat II or Garrison II. */
class PikeLinePromotion extends Promotion_1.default {
}
exports.PikeLinePromotion = PikeLinePromotion;
/** +1 move, after Combat II. */
class MobilityPromotion extends Promotion_1.default {
}
exports.MobilityPromotion = MobilityPromotion;
/** +1 sight, after Combat I. */
class SentryPromotion extends Promotion_1.default {
}
exports.SentryPromotion = SentryPromotion;
/** +20% attacking ships, after Combat I. */
class BroadsidePromotion extends Promotion_1.default {
}
exports.BroadsidePromotion = BroadsidePromotion;
/** +20% attacking aircraft, after Combat I. */
class AcePromotion extends Promotion_1.default {
}
exports.AcePromotion = AcePromotion;
/** Units on its tile heal a step more a turn, after Combat II: only in a game that heals its units. */
class MedicPromotion extends Promotion_1.default {
}
exports.MedicPromotion = MedicPromotion;
/** The set, in the order it's listed (`PromotionOrder`): each line together, lowest level first. */
exports.promotions = [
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
//# sourceMappingURL=Promotions.js.map