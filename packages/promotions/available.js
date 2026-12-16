"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.availableRules = exports.canTakePromotion = exports.PromotionAvailable = void 0;
const experience_1 = require("@civ-clone/base-unit-experience/experience");
const Action_1 = __importDefault(require("@civ-clone/core-player/Rules/Action"));
const Effect_1 = __importDefault(require("@civ-clone/core-rule/Effect"));
const PlayerAction_1 = __importDefault(require("@civ-clone/core-player/PlayerAction"));
const promote_1 = require("@civ-clone/base-unit-action-promote/promote");
/**
 * A promotion one of the player's units can take now, offered as one of the player's actions for each such unit, for
 *  the page to show beside the others (choosing research, say) and lead to, one after another: one left for later
 *  doesn't keep the next out of reach. Not mandatory, so the turn can be ended with it there: a promotion can be kept for
 *  later, as in Civilization V. Computer players are never offered it (`StrategyAIClient` offers only mandatory actions); they
 *  choose through `base-strategy-promotion`.
 */
class PromotionAvailable extends PlayerAction_1.default {
}
exports.PromotionAvailable = PromotionAvailable;
/**
 * Whether `unit` has a promotion it can take now: a level owed, and something on offer for it. Not whether it's awake
 *  or can still move: one that wins with its last move can take it the same turn (civ-clone/web-renderer#2088).
 */
const canTakePromotion = (unit, game, dependencies = (0, experience_1.experienceDependencies)(game)) => (0, experience_1.canGainExperience)(unit, dependencies) &&
    (0, experience_1.levelsOwed)(unit, dependencies) > 0 &&
    (0, promote_1.offeredPromotions)(unit, game).length > 0;
exports.canTakePromotion = canTakePromotion;
/** `PromotionAvailable`, for each of the player's units with a promotion it can take now. */
const availableRules = (game) => [
    new Action_1.default('promotions:player/action/promotion-available', new Effect_1.default((player) => {
        const dependencies = (0, experience_1.experienceDependencies)(game);
        return game.units
            .getByPlayer(player)
            .filter((unit) => (0, exports.canTakePromotion)(unit, game, dependencies))
            .map((unit) => new PromotionAvailable(player, unit));
    })),
];
exports.availableRules = availableRules;
exports.default = exports.availableRules;
//# sourceMappingURL=available.js.map