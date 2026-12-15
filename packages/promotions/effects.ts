import {
  ACE_SHARE,
  BROADSIDE_SHARE,
  CITY_ASSAULT_SHARE,
  COMBAT_SHARE,
  GARRISON_SHARE,
  MEDIC_STEPS,
  MOBILITY_MOVES,
  PIKE_LINE_SHARE,
  SENTRY_SIGHT,
  TERRAIN_SHARE,
} from './numbers';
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
import { AIRCRAFT, MOUNTED, SHIP } from './classes';
import {
  promotionHeal,
  promotionMoves,
  promotionStrength,
  promotionYield,
} from '@civ-clone/core-unit-promotion/effects';
import { Attack, Defence, Visibility } from '@civ-clone/core-unit/Yields';
import Criterion from '@civ-clone/core-rule/Criterion';
import Description from '@civ-clone/core-rule/Description';
import Desert from '@civ-clone/base-terrain-desert/Desert';
import Effect from '@civ-clone/core-rule/Effect';
import Forest from '@civ-clone/base-terrain-forest/Forest';
import Game from '@civ-clone/core-game/Game';
import Grassland from '@civ-clone/base-terrain-grassland/Grassland';
import Hills from '@civ-clone/base-terrain-hills/Hills';
import Jungle from '@civ-clone/base-terrain-jungle/Jungle';
import Mountains from '@civ-clone/base-terrain-mountains/Mountains';
import Plains from '@civ-clone/base-terrain-plains/Plains';
import Promotion from '@civ-clone/core-unit-promotion/Promotion';
import PromotionHealing from '@civ-clone/core-unit-promotion/Rules/PromotionHealing';
import Rule from '@civ-clone/core-rule/Rule';
import Swamp from '@civ-clone/base-terrain-swamp/Swamp';
import Terrain from '@civ-clone/core-terrain/Terrain';
import Tundra from '@civ-clone/base-terrain-tundra/Tundra';
import Unit from '@civ-clone/core-unit/Unit';
import { Yield as UnitYield } from '@civ-clone/core-unit/Rules/Yield';
import YieldValue from '@civ-clone/core-yield/Yield';
import { hasPromotion } from '@civ-clone/core-unit-promotion/promotions';
import { promotionClassOf } from '@civ-clone/core-unit-promotion/allowed';

/** Rough ground: where Rough ground's defence applies. */
export const roughGround: (typeof Terrain)[] = [
  Hills,
  Mountains,
  Forest,
  Jungle,
  Swamp,
];

/** Open ground: where Open ground's attack applies. */
export const openGround: (typeof Terrain)[] = [
  Grassland,
  Plains,
  Desert,
  Tundra,
];

/** What the effects read of a game. */
export type EffectGame = Pick<
  Game,
  'cities' | 'rules' | 'unitImprovements' | 'units'
>;

const isOn = (tile: { terrain(): Terrain }, terrains: (typeof Terrain)[]) =>
  terrains.some(
    (TerrainType: typeof Terrain): boolean =>
      tile.terrain() instanceof TerrainType
  );

/**
 * A unit `Yield` rule: a unit with `Promotion` sees `sight` tiles further. Described as `{ type: 'unit_visibility',
 *  subject: Promotion, value: sight }`.
 */
export const promotionSight = (
  {
    id,
    Promotion: PromotionType,
    sight,
  }: { id: string; Promotion: typeof Promotion; sight: number },
  game: Pick<Game, 'unitImprovements'>
): UnitYield =>
  new UnitYield(
    id,
    new Criterion(
      (unit: Unit, unitYield: YieldValue): boolean =>
        unitYield instanceof Visibility
    ),
    new Criterion((unit: Unit): boolean =>
      hasPromotion(unit, PromotionType, {
        unitImprovementRegistry: game.unitImprovements,
      })
    ),
    new Effect((unit: Unit, unitYield: YieldValue): void =>
      unitYield.add(sight, PromotionType.name)
    ),
    new Description({
      type: 'unit_visibility',
      subject: PromotionType,
      value: sight,
    })
  );

/**
 * What each of the add-on's promotions does, as rules built by core-unit-promotion's builders, each with a
 *  `Description` for the Civilopedia. Medic's rule (`PromotionHealing`) only matters in a game whose healing asks it;
 *  Medic is offered only in a game that heals its units (`allowed.ts`).
 */
export const effectRules = (game: EffectGame): Rule[] => {
  const dependencies = {
      ruleRegistry: game.rules,
      unitImprovementRegistry: game.unitImprovements,
      unitRegistry: game.units,
    },
    id = (name: string): string => `promotions:promotion/${name}`,
    inCity = (unit: Unit): boolean =>
      game.cities.getByTile(unit.tile()) !== null,
    classOf = (unit: Unit): string | null =>
      promotionClassOf(<typeof Unit>unit.constructor, {
        ruleRegistry: game.rules,
      });

  return [
    ...[CombatIPromotion, CombatIIPromotion, CombatIIIPromotion].flatMap(
      (PromotionType: typeof Promotion, index: number): UnitYield[] =>
        [Attack, Defence].map(
          (YieldType: typeof YieldValue): UnitYield =>
            promotionYield(
              {
                id: id(
                  `combat-${index + 1}/${
                    YieldType === Attack ? 'attack' : 'defence'
                  }`
                ),
                Promotion: PromotionType,
                share: COMBAT_SHARE,
                Yield: YieldType,
              },
              dependencies
            )
        )
    ),
    ...[RoughGroundIPromotion, RoughGroundIIPromotion].map(
      (PromotionType: typeof Promotion, index: number): Rule =>
        promotionStrength(
          {
            id: id(`rough-ground-${index + 1}`),
            Promotion: PromotionType,
            share: TERRAIN_SHARE,
            side: 'defence',
            when: (unit: Unit): boolean => isOn(unit.tile(), roughGround),
            describe: { on: roughGround },
          },
          dependencies
        )
    ),
    ...[OpenGroundIPromotion, OpenGroundIIPromotion].map(
      (PromotionType: typeof Promotion, index: number): Rule =>
        promotionStrength(
          {
            id: id(`open-ground-${index + 1}`),
            Promotion: PromotionType,
            share: TERRAIN_SHARE,
            side: 'attack',
            when: (unit: Unit, other: Unit): boolean =>
              isOn(other.tile(), openGround),
            describe: { attackingOnto: openGround },
          },
          dependencies
        )
    ),
    ...[GarrisonIPromotion, GarrisonIIPromotion].map(
      (PromotionType: typeof Promotion, index: number): Rule =>
        promotionStrength(
          {
            id: id(`garrison-${index + 1}`),
            Promotion: PromotionType,
            share: GARRISON_SHARE,
            side: 'defence',
            when: (unit: Unit): boolean => inCity(unit),
            describe: { inCity: true },
          },
          dependencies
        )
    ),
    ...[CityAssaultIPromotion, CityAssaultIIPromotion].map(
      (PromotionType: typeof Promotion, index: number): Rule =>
        promotionStrength(
          {
            id: id(`city-assault-${index + 1}`),
            Promotion: PromotionType,
            share: CITY_ASSAULT_SHARE,
            side: 'attack',
            when: (unit: Unit, other: Unit): boolean => inCity(other),
            describe: { attackingCity: true },
          },
          dependencies
        )
    ),
    promotionStrength(
      {
        id: id('pike-line'),
        Promotion: PikeLinePromotion,
        share: PIKE_LINE_SHARE,
        side: 'defence',
        when: (unit: Unit, other: Unit): boolean => classOf(other) === MOUNTED,
        // `versus`, not the renderer's `against`: the add-on's own wording says it (`ui-promotions`).
        describe: { versus: MOUNTED },
      },
      dependencies
    ),
    promotionMoves(
      {
        id: id('mobility'),
        Promotion: MobilityPromotion,
        moves: MOBILITY_MOVES,
      },
      dependencies
    ),
    promotionSight(
      { id: id('sentry'), Promotion: SentryPromotion, sight: SENTRY_SIGHT },
      game
    ),
    promotionStrength(
      {
        id: id('broadside'),
        Promotion: BroadsidePromotion,
        share: BROADSIDE_SHARE,
        side: 'attack',
        when: (unit: Unit, other: Unit): boolean => classOf(other) === SHIP,
        describe: { versus: SHIP },
      },
      dependencies
    ),
    promotionStrength(
      {
        id: id('ace'),
        Promotion: AcePromotion,
        share: ACE_SHARE,
        side: 'attack',
        when: (unit: Unit, other: Unit): boolean => classOf(other) === AIRCRAFT,
        describe: { versus: AIRCRAFT },
      },
      dependencies
    ),
    promotionHeal(
      { id: id('medic'), Promotion: MedicPromotion, steps: MEDIC_STEPS },
      dependencies
    ) as PromotionHealing,
  ];
};
