import * as Units from '@civ-clone/civ2-unit/Units';
import {
  CIV2_DEFEATED_RULE,
  CIV2_HEALING_RULE,
  SUN_TZU_RULE,
} from '../registerRules';
import {
  experienceDependencies,
  experienceOf,
  gainExperience,
} from '@civ-clone/base-unit-experience/experience';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { Engine } from '@civ-clone/core-engine/Engine';
import FillGenerator from '@civ-clone/simple-world-generator/tests/lib/FillGenerator';
import { Game } from '@civ-clone/core-game';
import { Grassland } from '@civ-clone/civ2-world/Terrains';
import HealUnit from '@civ-clone/base-unit-action-heal/HealUnit';
import { MedicPromotion } from '@civ-clone/promotions/Promotions';
import Player from '@civ-clone/core-player/Player';
import { PromotionChance } from '@civ-clone/base-unit-veteran-promotion/lib/Rules';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import Unit from '@civ-clone/core-unit/Unit';
import World from '@civ-clone/core-world/World';
import { civ2Classes } from '../classes';
import { expect } from 'chai';
import { grantPromotion } from '@civ-clone/core-unit-promotion/promotions';
import { hasHealing } from '@civ-clone/core-unit-promotion/capabilities';
import { promotionHealingSteps } from '@civ-clone/core-unit-promotion/effects';
import { promotionRequirements } from '@civ-clone/core-unit-promotion/allowed';
import registerCiv2 from '../registerRules';
import registerCiv2Units from '@civ-clone/civ2-unit/registerRules';
import registerPromotions from '@civ-clone/promotions/registerRules';

const setUp = async ({ sunTzu = false } = {}) => {
  const engine = new Engine(),
    game = new Game({ engine }),
    world = new World(new FillGenerator(5, 5, Grassland), game.rules);

  await world.build();

  registerCiv2Units(game);
  // civ2-wonder's Sun Tzu's War Academy rule, as it answers for its owner: here, any unit while `sunTzu` holds.
  game.rules.register(
    new PromotionChance(
      SUN_TZU_RULE,
      new Criterion((): boolean => sunTzu),
      new Effect((): number => 1)
    )
  );
  registerPromotions(game);
  registerCiv2(game);

  const player = new Player(game.rules),
    unit = (UnitType: typeof Unit): Unit => {
      const created = new UnitType(null, player, world.get(2, 2), game.rules);

      game.units.register(created);

      return created;
    };

  return {
    game,
    player,
    world,
    unit,
    dependencies: experienceDependencies(game),
  };
};

describe('Promotions with Civilization II’s units', (): void => {
  it('gives every unit type a class but those that take no promotion', (): void => {
    const none = [
      Units.Settlers,
      Units.Engineer,
      Units.Galleon,
      Units.Transport,
      Units.CruiseMissile,
      Units.Nuclear,
      Units.Diplomat,
      Units.Spy,
      Units.Caravan,
      Units.Freight,
      Units.Explorer,
    ];

    Object.values(Units).forEach((UnitType: typeof Unit): void =>
      expect(
        civ2Classes.has(UnitType),
        `${UnitType.name} has a class`
      ).to.equal(!none.includes(UnitType))
    );
  });

  it('answers a chance of 0 for a veteran on a win, before Sun Tzu’s War Academy’s certainty, for a unit that gains experience', async (): Promise<void> => {
    const { game, unit } = await setUp({ sunTzu: true }),
      chance = (winner: Unit) =>
        game.rules
          .process(PromotionChance, winner, winner, {} as never)
          .find((answer) => answer !== undefined);

    expect(chance(unit(Units.Musketman))).to.equal(0);
    // A Diplomat gains none, so the set's own answer stands.
    expect(chance(unit(Units.Diplomat))).to.equal(1);
  });

  it('places its battle experience straight before civ2-unit destroys the loser', async (): Promise<void> => {
    const { game } = await setUp(),
      ids = game.rules
        .entries()
        .filter((rule) => rule.constructor.name === 'Defeated')
        .map((rule) => rule.id());

    expect(game.rules.getById(CIV2_DEFEATED_RULE)).not.to.null;

    const ordered = game.rules
      .get(game.rules.getById(CIV2_DEFEATED_RULE)!.constructor as never)
      .map((rule: any) => rule.id());

    expect(ids).to.include('promotions:unit/defeated/experience');
    expect(ordered.indexOf('promotions:unit/defeated/experience')).to.equal(
      ordered.indexOf(CIV2_DEFEATED_RULE) - 1
    );
  });

  it('doubles the experience from battle of Sun Tzu’s War Academy’s owner’s units', async (): Promise<void> => {
    const plain = await setUp(),
      held = await setUp({ sunTzu: true }),
      gained = ({ unit, dependencies }: typeof plain) => {
        const musketman = unit(Units.Musketman);

        gainExperience(musketman, 3, 'battle', dependencies);
        gainExperience(musketman, 3, 'building', dependencies);

        return experienceOf(musketman, dependencies);
      };

    expect(gained(plain)).to.equal(6);
    expect(gained(held)).to.equal(9);
  });

  it('heals with Civilization II’s own rule, adding only the order and its wake, after it', async (): Promise<void> => {
    const { game, unit } = await setUp(),
      ids = game.rules
        .get(TurnStart)
        .map((rule) => rule.id())
        .filter((id) => id !== null);

    expect(hasHealing(game)).to.true;
    expect(ids).not.to.include('promotions:player/turn-start/heal-units');
    expect(ids.indexOf('promotions:player/turn-start/wake-healed')).to.equal(
      ids.indexOf(CIV2_HEALING_RULE) + 1
    );

    const musketman = unit(Units.Musketman);

    musketman.setDamage(5);

    expect(musketman.actions().some((action) => action instanceof HealUnit)).to
      .true;
  });

  it('offers Medic, as the game heals its units', async (): Promise<void> => {
    const { game } = await setUp();

    expect(
      promotionRequirements(MedicPromotion, null, { ruleRegistry: game.rules })
    ).not.to.null;
  });

  it('heals the units on a Medic’s tile a step more a turn, and no others', async (): Promise<void> => {
    const { game, player, world, unit } = await setUp(),
      medic = unit(Units.Musketman),
      beside = unit(Units.Musketman),
      elsewhere = new Units.Musketman(
        null,
        player,
        world.get(0, 0),
        game.rules
      );

    game.units.register(elsewhere);

    expect(promotionHealingSteps(beside, game.rules)).to.equal(0);

    grantPromotion(medic, MedicPromotion, 'choice', {
      ruleRegistry: game.rules,
      unitImprovementRegistry: game.unitImprovements,
    });

    expect(promotionHealingSteps(beside, game.rules)).to.equal(1);
    expect(promotionHealingSteps(elsewhere, game.rules)).to.equal(0);
  });
});
