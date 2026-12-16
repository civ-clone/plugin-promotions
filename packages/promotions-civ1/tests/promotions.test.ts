import * as Units from '@civ-clone/civ1-unit/Units';
import {
  CityAssaultIPromotion,
  CombatIIPromotion,
  CombatIPromotion,
  GarrisonIPromotion,
  MedicPromotion,
  RoughGroundIPromotion,
  promotions,
} from '@civ-clone/promotions/Promotions';
import {
  experienceDependencies,
  experienceOf,
  gainExperience,
  levelsOwed,
  levelsTakenOf,
} from '@civ-clone/base-unit-experience/experience';
import {
  grantPromotion,
  hasPromotion,
  promotionsOf,
} from '@civ-clone/core-unit-promotion/promotions';
import { Grassland, Hills } from '@civ-clone/civ1-world/Terrains';
import Busy from '@civ-clone/core-unit/Rules/Busy';
import City from '@civ-clone/core-city/City';
import Defeated from '@civ-clone/core-unit/Rules/Defeated';
import { Engine } from '@civ-clone/core-engine/Engine';
import FillGenerator from '@civ-clone/simple-world-generator/tests/lib/FillGenerator';
import { Game } from '@civ-clone/core-game';
import Ceasefire from '@civ-clone/base-diplomacy-declaration-ceasefire/Ceasefire';
import Peace from '@civ-clone/base-diplomacy-declaration-peace/Peace';
import MandatoryPlayerAction from '@civ-clone/core-player/MandatoryPlayerAction';
import Player from '@civ-clone/core-player/Player';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import { PromotionAvailable } from '@civ-clone/promotions/available';
import PromoteUnit from '@civ-clone/base-unit-action-promote/PromoteUnit';
import Unit from '@civ-clone/core-unit/Unit';
import Veteran from '@civ-clone/base-unit-improvement-veteran/UnitImprovements/Veteran';
import World from '@civ-clone/core-world/World';
import { choosePromotion } from '@civ-clone/base-strategy-promotion/choose';
import { civ1Classes } from '../classes';
import { expect } from 'chai';
import { offeredPromotions } from '@civ-clone/base-unit-action-promote/promote';
import { promotionClassOf } from '@civ-clone/core-unit-promotion/allowed';
import registerCiv1, { CIV1_DEFEATED_RULE } from '../registerRules';
import { getRules as civ1Defeated } from '@civ-clone/civ1-unit/Rules/Unit/defeated';
import registerPromotions from '@civ-clone/promotions/registerRules';
import { PROMOTION_READY } from '@civ-clone/promotions/ready';
import { strength } from '@civ-clone/core-unit/strength';
import unitYields from '@civ-clone/civ1-unit/Rules/Unit/yield';

const { Settlers, Warrior, Musketman, Horseman, Swordman } = Units;

const setUp = async () => {
  const engine = new Engine(),
    game = new Game({ engine }),
    world = new World(new FillGenerator(5, 5, Grassland), game.rules);

  await world.build();

  game.rules.register(
    ...unitYields(game.unitImprovements, game.rules, game.transports)
  );
  registerPromotions(game);
  registerCiv1(game);

  const player = new Player(game.rules),
    rival = new Player(game.rules),
    dependencies = experienceDependencies(game),
    unit = (UnitType: typeof Unit, x = 2, y = 2, owner = player): Unit => {
      const created = new UnitType(null, owner, world.get(x, y), game.rules);

      game.units.register(created);

      return created;
    },
    city = (x: number, y: number, owner = player): City => {
      const made = Object.assign(Object.create(City.prototype), {
        destroyed: () => false,
        player: () => owner,
        tile: () => world.get(x, y),
      }) as City;

      game.cities.register(made);

      return made;
    },
    deps = {
      ruleRegistry: game.rules,
      unitImprovementRegistry: game.unitImprovements,
    },
    // A battle `attacker` won against `defender`, as base-unit-action-attack processes it.
    won = (winner: Unit, loser: Unit, attacked = true): void =>
      game.rules.process(Defeated, loser, winner, {
        unit: () => (attacked ? winner : loser),
      } as never);

  return { game, world, player, rival, dependencies, unit, city, deps, won };
};

describe('Promotions with Civilization’s units', (): void => {
  it('gives every unit type a class but those that take no promotion', (): void => {
    const none = [
      Units.Settlers,
      Units.Diplomat,
      Units.Caravan,
      Units.Transport,
      Units.Nuclear,
    ];

    Object.values(Units).forEach((UnitType: typeof Unit): void =>
      expect(
        civ1Classes.has(UnitType),
        `${UnitType.name} has a class`
      ).to.equal(!none.includes(UnitType))
    );
  });

  it('answers each type its class, and none for a non-combatant', async (): Promise<void> => {
    const { deps } = await setUp();

    expect(promotionClassOf(Warrior, deps)).to.equal('foot-defender');
    expect(promotionClassOf(Swordman, deps)).to.equal('foot-attacker');
    expect(promotionClassOf(Horseman, deps)).to.equal('mounted');
    expect(promotionClassOf(Settlers, deps)).to.null;
  });

  it('turns a building’s Veteran into experience to the next level, so a promotion is owed', async (): Promise<void> => {
    const { unit, deps, dependencies } = await setUp(),
      warrior = unit(Warrior);

    expect(grantPromotion(warrior, Veteran, 'building', deps)).to.eql({
      xp: 2,
    });
    expect(hasPromotion(warrior, Veteran, deps)).to.false;
    expect(experienceOf(warrior, dependencies)).to.equal(2);
    expect(levelsOwed(warrior, dependencies)).to.equal(1);
  });

  it('turns a battle’s Veteran into nothing, as battles give experience', async (): Promise<void> => {
    const { unit, deps, dependencies } = await setUp(),
      warrior = unit(Warrior);

    expect(grantPromotion(warrior, Veteran, 'battle', deps)).to.null;
    expect(promotionsOf(warrior, deps)).to.eql([]);
    expect(experienceOf(warrior, dependencies)).to.equal(0);
  });

  it('lets a Veteran through to a unit that can’t gain experience', async (): Promise<void> => {
    const { unit, deps, dependencies } = await setUp(),
      settlers = unit(Settlers);

    expect(
      grantPromotion(settlers, Veteran, 'building', deps)
    ).to.be.instanceOf(Veteran);
    expect(experienceOf(settlers, dependencies)).to.equal(0);
  });

  it('lets a chosen promotion through', async (): Promise<void> => {
    const { unit, deps } = await setUp(),
      warrior = unit(Warrior);

    expect(
      grantPromotion(warrior, CombatIPromotion, 'choice', deps)
    ).to.be.instanceOf(CombatIPromotion);
  });

  it('places its battle experience straight before civ1-unit destroys the loser', async (): Promise<void> => {
    const { game } = await setUp();

    // civ1-unit's own, as its set registers them: the rest of this suite plays battles out without them.
    game.rules.register(
      ...civ1Defeated(
        game.cities,
        game.rules,
        game.tileImprovements,
        game.units
      )
    );

    const ordered = game.rules.get(Defeated).map((rule) => rule.id());

    expect(game.rules.getById(CIV1_DEFEATED_RULE)).not.to.null;
    expect(ordered.indexOf('promotions:unit/defeated/experience')).to.equal(
      ordered.indexOf(CIV1_DEFEATED_RULE) - 1
    );
  });

  it('says when a unit reaches a level it can choose a promotion for, once a level', async (): Promise<void> => {
    const { game, unit, dependencies } = await setUp(),
      musketman = unit(Units.Musketman),
      settlers = unit(Units.Settlers),
      ready: Unit[] = [];

    game.engine.on(PROMOTION_READY, (readied: Unit) => ready.push(readied));

    gainExperience(musketman, 1, 'event', dependencies);
    expect(ready).to.deep.equal([]);

    gainExperience(musketman, 1, 'event', dependencies);
    gainExperience(musketman, 2, 'event', dependencies);
    gainExperience(settlers, 5, 'event', dependencies);
    expect(ready).to.deep.equal([musketman]);

    gainExperience(musketman, 1, 'event', dependencies);
    expect(ready).to.deep.equal([musketman, musketman]);
  });

  it('gives a winning attacker 4 × D / A experience, clamped to 1 to 10, and the loser nothing', async (): Promise<void> => {
    const { unit, dependencies, won } = await setUp(),
      warrior = unit(Warrior),
      musketman = unit(Musketman, 3, 2);

    // Attack 1 against defence 3: 12, clamped to 10.
    won(warrior, musketman);

    expect(experienceOf(warrior, dependencies)).to.equal(10);
    expect(experienceOf(musketman, dependencies)).to.equal(0);
  });

  it('gives a winning defender 2 × A / D, at least 1', async (): Promise<void> => {
    const { unit, dependencies, won } = await setUp(),
      warrior = unit(Warrior),
      musketman = unit(Musketman, 3, 2);

    // Attack 1 against defence 3: 2 / 3, rounded to 1.
    won(musketman, warrior, false);

    expect(experienceOf(musketman, dependencies)).to.equal(1);
  });

  it('offers what the unit’s class may take, takes a choice once, and leaves Medic out where nothing heals', async (): Promise<void> => {
    const { game, unit, dependencies, deps } = await setUp(),
      warrior = unit(Warrior);

    grantPromotion(warrior, Veteran, 'building', deps);

    const offered = offeredPromotions(warrior, game);

    expect(offered).to.include(CombatIPromotion);
    expect(offered).to.include(GarrisonIPromotion);
    expect(offered).to.include(RoughGroundIPromotion);
    expect(offered).not.to.include(CombatIIPromotion);
    expect(offered).not.to.include(MedicPromotion);

    const action = new PromoteUnit(
      warrior.tile(),
      warrior.tile(),
      warrior,
      game.rules
    );

    action.perform('CombatIPromotion');
    action.perform('CombatIPromotion');

    expect(promotionsOf(warrior, deps).map((p) => p.constructor)).to.eql([
      CombatIPromotion,
    ]);
    expect(levelsTakenOf(warrior, dependencies)).to.equal(1);
    expect(offeredPromotions(warrior, game)).to.eql([]);
  });

  it('refuses a choice that isn’t on offer', async (): Promise<void> => {
    const { game, unit, deps } = await setUp(),
      warrior = unit(Warrior);

    grantPromotion(warrior, Veteran, 'building', deps);

    new PromoteUnit(
      warrior.tile(),
      warrior.tile(),
      warrior,
      game.rules
    ).perform('CombatIIIPromotion');
    new PromoteUnit(
      warrior.tile(),
      warrior.tile(),
      warrior,
      game.rules
    ).perform('Veteran');

    expect(promotionsOf(warrior, deps)).to.eql([]);
  });

  it('adds Combat I’s tenth of the base attack and defence', async (): Promise<void> => {
    const { unit, deps } = await setUp(),
      musketman = unit(Musketman);

    expect(musketman.defence().value()).to.equal(3);

    grantPromotion(musketman, CombatIPromotion, 'choice', deps);

    expect(musketman.defence().value()).to.be.closeTo(3.3, 1e-9);
  });

  it('adds Garrison I’s defence only in a city, and Rough ground’s only on rough ground', async (): Promise<void> => {
    const { game, world, unit, city, rival, deps } = await setUp(),
      musketman = unit(Musketman),
      horseman = unit(Horseman, 3, 2, rival),
      defence = (): number =>
        strength(horseman, musketman, game.rules)[1].value();

    grantPromotion(musketman, GarrisonIPromotion, 'choice', deps);
    grantPromotion(musketman, RoughGroundIPromotion, 'choice', deps);

    const outside = defence();

    city(2, 2);

    expect(defence() - outside).to.be.closeTo(0.6, 1e-9);

    world.get(2, 2).setTerrain(new Hills());

    expect(defence() - outside).to.be.closeTo(1.2, 1e-9);
  });

  it('chooses by role: a defender in a city takes Garrison', async (): Promise<void> => {
    const { game, unit, city, deps } = await setUp(),
      musketman = unit(Musketman);

    city(2, 2);
    grantPromotion(musketman, Veteran, 'building', deps);

    expect(
      choosePromotion(musketman, offeredPromotions(musketman, game), deps)
    ).to.equal(GarrisonIPromotion);
  });

  [Peace, Ceasefire].forEach((Treaty) =>
    it(`chooses City assault beside an enemy’s city, and not beside one with a ${Treaty.name} with it`, async (): Promise<void> => {
      const { game, unit, city, deps, player, rival } = await setUp(),
        swordman = unit(Units.Swordman);

      city(3, 2, rival);
      grantPromotion(swordman, Veteran, 'building', deps);

      expect(
        choosePromotion(swordman, offeredPromotions(swordman, game), deps)
      ).to.equal(CityAssaultIPromotion);

      game.interactions.register(new Treaty(player, rival, game.rules));

      expect(
        choosePromotion(swordman, offeredPromotions(swordman, game), deps)
      ).to.equal(CombatIPromotion);
    })
  );

  it('says a unit is promotable only while it’s owed a level and something is on offer for it', async (): Promise<void> => {
    const { game, unit, dependencies } = await setUp(),
      warrior = unit(Warrior),
      settlers = unit(Settlers),
      promotableOf = (of: Unit): unknown =>
        game.additionalData
          .getByType(of.constructor as typeof Unit)
          .find((data) => data.key() === 'promotable')
          ?.data(of),
      promotable = (): unknown => promotableOf(warrior);

    // Nothing for a unit that can't gain experience, as `experience` sends.
    expect(promotableOf(settlers)).to.null;

    expect(promotable()).to.false;

    gainExperience(warrior, 2, 'event', dependencies);

    expect(promotable()).to.true;

    new PromoteUnit(
      warrior.tile(),
      warrior.tile(),
      warrior,
      game.rules
    ).perform(offeredPromotions(warrior, game)[0].name);

    expect(promotable()).to.false;

    // Far more levels than a Warrior has promotions to take: once it has taken them all, it's still owed levels, with
    //  nothing on offer.
    gainExperience(warrior, 1000, 'event', dependencies);

    for (
      let offered = offeredPromotions(warrior, game);
      offered.length > 0;
      offered = offeredPromotions(warrior, game)
    ) {
      new PromoteUnit(
        warrior.tile(),
        warrior.tile(),
        warrior,
        game.rules
      ).perform(offered[0].name);
    }

    expect(levelsOwed(warrior, dependencies)).to.above(0);
    expect(promotable()).to.false;
  });

  it('says what a unit’s next level not yet reached needs, past the levels it’s owed', async (): Promise<void> => {
    const { game, unit, dependencies } = await setUp(),
      warrior = unit(Warrior),
      settlers = unit(Settlers),
      dataOf = (of: Unit, key: string): any =>
        game.additionalData
          .getByType(of.constructor as typeof Unit)
          .find((data) => data.key() === key)
          ?.data(of),
      read = (): [number, number | null, number | null] => {
        const { xp, next } = dataOf(warrior, 'experience');

        return [xp, next, dataOf(warrior, 'nextLevelExperience')];
      };

    expect(dataOf(settlers, 'nextLevelExperience')).to.null;

    // Civilization IV's levels: 2, 5, 10, 17 and 26.
    expect(read()).to.deep.equal([0, 2, 2]);

    // Two levels owed: the next to take is 2, which it has passed; the next it hasn't reached is 10.
    gainExperience(warrior, 8, 'event', dependencies);

    expect(read()).to.deep.equal([8, 2, 10]);

    new PromoteUnit(
      warrior.tile(),
      warrior.tile(),
      warrior,
      game.rules
    ).perform(offeredPromotions(warrior, game)[0].name);

    expect(read()).to.deep.equal([8, 5, 10]);
  });

  it('offers the player a promotion to take for each unit with one, never as a mandatory action', async (): Promise<void> => {
    const { game, player, rival, unit, dependencies } = await setUp(),
      warrior = unit(Warrior),
      spearman = unit(Units.Spearman),
      available = (of = player): (PlayerAction & { value(): Unit })[] =>
        of
          .actions()
          .filter((action) => action instanceof PromotionAvailable) as any;

    // At the start of the turn, with their moves.
    warrior.moves().set(1);
    spearman.moves().set(1);

    expect(available()).to.be.empty;

    gainExperience(warrior, 2, 'event', dependencies);
    gainExperience(spearman, 2, 'event', dependencies);

    const units = () => available().map((action) => action.value()),
      named = () =>
        units().map((each) =>
          each === warrior ? 'warrior' : each === spearman ? 'spearman' : '?'
        );

    expect(named()).to.deep.equal(['warrior', 'spearman']);
    expect(
      available().some((action) => action instanceof MandatoryPlayerAction)
    ).to.be.false;
    expect(available(rival)).to.be.empty;

    new PromoteUnit(
      warrior.tile(),
      warrior.tile(),
      warrior,
      game.rules
    ).perform(offeredPromotions(warrior, game)[0].name);

    expect(named()).to.deep.equal(['spearman']);

    // One with no moves left, or asleep, can take it all the same, and is left as it was.
    spearman.moves().set(0);

    const asleep = new Busy();

    spearman.setActive(false);
    spearman.setBusy(asleep);

    expect(named()).to.deep.equal(['spearman']);

    const promote = spearman
      .actions(spearman.tile())
      .find((action) => action instanceof PromoteUnit)!;

    promote.perform(offeredPromotions(spearman, game)[0].name);

    expect(named()).to.be.empty;
    expect(spearman.moves().value()).to.equal(0);
    expect(spearman.active()).to.be.false;
    expect(spearman.busy()).to.equal(asleep);
  });

  it('registers each promotion for saves to name, with a name no other class has', async (): Promise<void> => {
    const { game } = await setUp();

    expect(promotions.every((P) => game.availableUnitImprovements.includes(P)))
      .to.true;
    expect(promotions.every((P) => P.name.endsWith('Promotion'))).to.true;
  });
});
