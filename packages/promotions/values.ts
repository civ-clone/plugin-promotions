import { AIRCRAFT, FOOT_DEFENDER, MOUNTED, SHIP } from './classes';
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
} from './Promotions';
import { roughGround } from './effects';
import {
  TreatyLevel,
  hasTreatyLevel,
} from '@civ-clone/base-diplomacy/lib/treatyLevel';
import City from '@civ-clone/core-city/City';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import Game from '@civ-clone/core-game/Game';
import Promotion from '@civ-clone/core-unit-promotion/Promotion';
import PromotionValue from '@civ-clone/base-strategy-promotion/Rules/PromotionValue';
import Terrain from '@civ-clone/core-terrain/Terrain';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import { promotionClassOf } from '@civ-clone/core-unit-promotion/allowed';

/** How much a computer player wants a promotion that fits a unit's role or situation (`valueRules`). */
export const WANTED = 4,
  /** And one that fits a little less: the second choice in that situation. */
  ALSO_WANTED = 2,
  /** What every unit gives Combat: wanted, but less than what fits it. */
  COMBAT = 1;

/**
 * How computer players choose the add-on's promotions (`PromotionValue`, summed), by a unit's class and situation, as
 *  §10 of the design has it. Ties go to the order the set is listed in (`PromotionOrder`). No number is drawn.
 *
 * - Combat, for every unit;
 * - a defender in a city: Garrison, then Pike line;
 * - a unit on rough ground: Rough ground;
 * - beside an enemy's city (a player it has no ceasefire, peace or alliance with): City assault;
 * - mounted units: Open ground, then Mobility;
 * - ships: Broadside, then Mobility;
 * - aircraft: Ace;
 * - Sentry and Medic, a little, so they're taken once what fits is.
 */
export const valueRules = (
  game: Pick<Game, 'cities' | 'interactions' | 'rules'>
): PromotionValue[] => {
  const classOf = (unit: Unit): string | null =>
      promotionClassOf(<typeof Unit>unit.constructor, {
        ruleRegistry: game.rules,
      }),
    inCity = (unit: Unit): boolean =>
      game.cities.getByTile(unit.tile()) !== null,
    // An enemy is a player with no ceasefire, peace or alliance in force: Civ1's rules count any two players who have
    //  met with no peace as at war, and Civ2's let a unit attack a player it only has contact with.
    besideEnemyCity = (unit: Unit): boolean =>
      unit
        .tile()
        .getNeighbours()
        .some((tile: Tile): boolean => {
          const city: City | null = game.cities.getByTile(tile);

          return (
            city !== null &&
            city.player() !== unit.player() &&
            !hasTreatyLevel(
              { interactionRegistry: game.interactions },
              unit.player(),
              city.player(),
              TreatyLevel.Ceasefire
            )
          );
        }),
    onRoughGround = (unit: Unit): boolean =>
      roughGround.some(
        (TerrainType: typeof Terrain): boolean =>
          unit.tile().terrain() instanceof TerrainType
      ),
    value = (
      name: string,
      Promotions: (typeof Promotion)[],
      applies: (unit: Unit) => boolean,
      amount: number
    ): PromotionValue =>
      new PromotionValue(
        `promotions:promotion-value/${name}`,
        new Criterion((unit: Unit, PromotionType: typeof Promotion) =>
          Promotions.includes(PromotionType)
        ),
        new Criterion(applies),
        new Effect((): number => amount)
      );

  return [
    value(
      'combat',
      [CombatIPromotion, CombatIIPromotion, CombatIIIPromotion],
      () => true,
      COMBAT
    ),
    value(
      'garrison',
      [GarrisonIPromotion, GarrisonIIPromotion],
      (unit: Unit): boolean => classOf(unit) === FOOT_DEFENDER && inCity(unit),
      WANTED
    ),
    value(
      'pike-line',
      [PikeLinePromotion],
      // After Garrison and no more than Combat (§10: "Garrison, then Combat"), which comes first in the order.
      (unit: Unit): boolean => classOf(unit) === FOOT_DEFENDER && inCity(unit),
      COMBAT
    ),
    value(
      'rough-ground',
      [RoughGroundIPromotion, RoughGroundIIPromotion],
      onRoughGround,
      WANTED
    ),
    value(
      'city-assault',
      [CityAssaultIPromotion, CityAssaultIIPromotion],
      besideEnemyCity,
      WANTED
    ),
    value(
      'open-ground',
      [OpenGroundIPromotion, OpenGroundIIPromotion],
      (unit: Unit): boolean => classOf(unit) === MOUNTED,
      WANTED
    ),
    value(
      'mobility',
      [MobilityPromotion],
      (unit: Unit): boolean => [MOUNTED, SHIP].includes(classOf(unit) ?? ''),
      ALSO_WANTED
    ),
    value(
      'broadside',
      [BroadsidePromotion],
      (unit: Unit): boolean => classOf(unit) === SHIP,
      WANTED
    ),
    value(
      'ace',
      [AcePromotion],
      (unit: Unit): boolean => classOf(unit) === AIRCRAFT,
      WANTED
    ),
    value('sentry', [SentryPromotion], () => true, COMBAT / 2),
    value('medic', [MedicPromotion], () => true, COMBAT / 2),
  ];
};
