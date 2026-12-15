import {
  AIRCRAFT,
  FOOT,
  FOOT_ATTACKER,
  FOOT_DEFENDER,
  MOUNTED,
  PromotionClassName,
  SHIP,
  SIEGE,
} from './classes';
import {
  AcePromotion,
  BroadsidePromotion,
  CityAssaultIIPromotion,
  CityAssaultIPromotion,
  CombatIIIPromotion,
  CombatIIPromotion,
  CombatIPromotion,
  GarrisonIIPromotion,
  GarrisonIPromotion,
  MedicPromotion,
  MobilityPromotion,
  OpenGroundIIPromotion,
  OpenGroundIPromotion,
  PikeLinePromotion,
  RoughGroundIIPromotion,
  RoughGroundIPromotion,
  SentryPromotion,
  promotions,
} from './Promotions';
import PromotionAllowed, {
  PromotionRequirements,
} from '@civ-clone/core-unit-promotion/Rules/PromotionAllowed';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import Game from '@civ-clone/core-game/Game';
import Promotion from '@civ-clone/core-unit-promotion/Promotion';
import PromotionOrder from '@civ-clone/core-unit-promotion/Rules/PromotionOrder';
import { hasHealing } from '@civ-clone/core-unit-promotion/capabilities';

/** Who may take each of the add-on's promotions, and what it needs first: the generic set's table. */
export const requirements: ReadonlyMap<
  typeof Promotion,
  PromotionRequirements
> = new Map<typeof Promotion, PromotionRequirements>([
  [CombatIPromotion, {}],
  [CombatIIPromotion, { needs: [CombatIPromotion] }],
  [CombatIIIPromotion, { needs: [CombatIIPromotion] }],
  [RoughGroundIPromotion, { classes: FOOT }],
  [
    RoughGroundIIPromotion,
    { classes: FOOT, needs: [RoughGroundIPromotion, CombatIPromotion] },
  ],
  [OpenGroundIPromotion, { classes: [FOOT_ATTACKER, MOUNTED] }],
  [
    OpenGroundIIPromotion,
    {
      classes: [FOOT_ATTACKER, MOUNTED],
      needs: [OpenGroundIPromotion, CombatIPromotion],
    },
  ],
  [GarrisonIPromotion, { classes: [FOOT_DEFENDER] }],
  [
    GarrisonIIPromotion,
    { classes: [FOOT_DEFENDER], needs: [GarrisonIPromotion] },
  ],
  [CityAssaultIPromotion, { classes: [FOOT_ATTACKER, SIEGE] }],
  [
    CityAssaultIIPromotion,
    { classes: [FOOT_ATTACKER, SIEGE], needs: [CityAssaultIPromotion] },
  ],
  [
    PikeLinePromotion,
    {
      classes: [FOOT_DEFENDER],
      needs: [[CombatIIPromotion, GarrisonIIPromotion]],
    },
  ],
  [MobilityPromotion, { classes: [MOUNTED, SHIP], needs: [CombatIIPromotion] }],
  [
    SentryPromotion,
    { classes: [FOOT_DEFENDER, MOUNTED, SHIP], needs: [CombatIPromotion] },
  ],
  [BroadsidePromotion, { classes: [SHIP], needs: [CombatIPromotion] }],
  [AcePromotion, { classes: [AIRCRAFT], needs: [CombatIPromotion] }],
  [
    MedicPromotion,
    {
      classes: [...FOOT, MOUNTED] as PromotionClassName[],
      needs: [CombatIIPromotion],
    },
  ],
]);

/**
 * The `PromotionAllowed` rules for the set (`requirements`), and the `PromotionOrder` rule listing it as `promotions`
 *  does. Medic is allowed only in a game that heals its units (core-unit-promotion's `hasHealing`), asked the first
 *  time it's needed, once every package's rules are in the game.
 */
export const allowedRules = (
  game: Pick<Game, 'rules'>
): (PromotionAllowed | PromotionOrder)[] => {
  let healing: boolean | null = null;

  const healsUnits = (): boolean => (healing ??= hasHealing(game));

  return [
    new PromotionAllowed(
      'promotions:promotion/allowed',
      new Criterion((PromotionType: typeof Promotion): boolean =>
        requirements.has(PromotionType)
      ),
      new Criterion(
        (PromotionType: typeof Promotion): boolean =>
          PromotionType !== MedicPromotion || healsUnits()
      ),
      new Effect(
        (PromotionType: typeof Promotion): PromotionRequirements =>
          requirements.get(PromotionType)!
      )
    ),
    new PromotionOrder(
      'promotions:promotion/order',
      new Effect((): (typeof Promotion)[] => promotions)
    ),
  ];
};
