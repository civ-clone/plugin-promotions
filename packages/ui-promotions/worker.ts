// Each from its own module: the package's index registers the add-on, which its loading has done already.
import { BARBARIAN_EXPERIENCE_CAP } from '@civ-clone/promotions/numbers';
import { PROMOTION_READY } from '@civ-clone/promotions/ready';
import { PROMOTION_TAKEN } from '@civ-clone/promotions/taken';
import Promotion from '@civ-clone/core-unit-promotion/Promotion';
import { promotions } from '@civ-clone/promotions/Promotions';
import Game from '@civ-clone/core-game/Game';
import { promotionRequirements } from '@civ-clone/core-unit-promotion/allowed';
import { squaredLevelThreshold } from '@civ-clone/base-unit-experience/numbers';
import Notification from '@civ-clone/ui-protocol/Notification';
import PromoteUnit from '@civ-clone/base-unit-action-promote/PromoteUnit';
import Unit from '@civ-clone/core-unit/Unit';
import Veteran from '@civ-clone/base-unit-improvement-veteran/UnitImprovements/Veteran';
import { contribute } from '@civ-clone/ui-worker-client/contributions';

// What each promotion needs first, and what it leads to (the promotions that need it), as the game's rules have them:
//  a promotion the game never offers (Medic, where nothing heals) is in neither.
const linksIn = (game: Game) => {
  const dependencies = { ruleRegistry: game.rules },
    offered = promotions.filter(
      (PromotionType) =>
        promotionRequirements(PromotionType, null, dependencies) !== null
    ),
    needs = (PromotionType: typeof Promotion): (typeof Promotion)[] =>
      (promotionRequirements(PromotionType, null, dependencies)?.needs ?? [])
        .flat()
        .filter((Needed) => offered.includes(Needed)),
    leadsTo = (PromotionType: typeof Promotion): (typeof Promotion)[] =>
      offered.filter((Other) => needs(Other).includes(PromotionType));

  return (PromotionType: typeof Promotion): (typeof Promotion)[] => [
    ...needs(PromotionType),
    ...leadsTo(PromotionType),
  ];
};

// The turn each player was last told a unit of theirs has a promotion to choose: once a turn is enough, however many.
const told = new WeakMap<object, number>();

// Promotions' worker part, in a game that has the add-on:
//  - a unit's experience (`experience`, base-unit-experience's) is its own player's: no one else is sent it;
//  - each promotion has a page in the Civilopedia, saying what it does, as does experience, under the Promote order,
//    and the Veteran it takes the place of;
//  - a player is told, once a turn, when a unit of theirs reaches a level it can choose a promotion for;
//  - a unit's promotions, Veteran among them, are seen by everyone who sees the unit (only in a game with the add-on:
//    without it, no one else is sent a unit's Veteran, as before), and sent again as one is taken where it stands.
contribute('@civ-clone/ui-promotions', {
  ownerOnly: { Unit: ['experience', 'promotable'] },
  foreign: {
    Unit: {
      improvements: (improvement) => improvement instanceof Promotion,
      // And as a battle's winner is made a veteran (Civ2's `unit:promoted`), where it may stand still after.
      changedBy: [PROMOTION_TAKEN, 'unit:promoted'],
    },
  },
  // The add-on's levels are Civilization IV's, the same for every unit (`experienceNumberRules`).
  civilopedia: (game: Game) => {
    const linked = linksIn(game),
      levels = [1, 2, 3, 4, 5].map(squaredLevelThreshold);

    return [
      {
        Item: PromoteUnit,
        kind: 'concept',
        links: [Veteran, ...promotions],
        values: {
          levels: levels.join(', '),
          barbarians: BARBARIAN_EXPERIENCE_CAP,
        },
      },
      // A promotion like the add-on's, which it takes the place of.
      { Item: Veteran, kind: 'promotion', links: [PromoteUnit] },
      ...promotions.map((PromotionType) => ({
        Item: PromotionType,
        kind: 'promotion',
        links: [PromoteUnit, ...linked(PromotionType)],
      })),
    ];
  },
  notifications: [
    [
      PROMOTION_READY,
      (ctx, unit: Unit) => {
        if (!ctx.view.owns(unit.player())) {
          return null;
        }

        const turn = ctx.turn.value();

        if (told.get(ctx) === turn) {
          return null;
        }

        told.set(ctx, turn);

        return new Notification('Promotions.ready', { unit }, true);
      },
    ],
  ],
});
