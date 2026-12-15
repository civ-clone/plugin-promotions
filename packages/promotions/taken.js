"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.takenRules = exports.PROMOTION_TAKEN = void 0;
const Effect_1 = __importDefault(require("@civ-clone/core-rule/Effect"));
const PromotionTaken_1 = __importDefault(require("@civ-clone/core-unit-promotion/Rules/PromotionTaken"));
/** The engine event raised when a unit takes a promotion it chose, with the unit and the promotion. */
exports.PROMOTION_TAKEN = 'promotions:promotion-taken';
/**
 * `PROMOTION_TAKEN` as a unit takes a promotion, where it stands: what everyone who sees the unit sees of it has
 *  changed, with nothing else to say so (`ui-promotions` sends its tile again to them).
 */
const takenRules = (game) => [
    new PromotionTaken_1.default('promotions:unit/promotion-taken/tell', new Effect_1.default((unit, promotion) => {
        game.engine.emit(exports.PROMOTION_TAKEN, unit, promotion);
    })),
];
exports.takenRules = takenRules;
exports.default = exports.takenRules;
//# sourceMappingURL=taken.js.map