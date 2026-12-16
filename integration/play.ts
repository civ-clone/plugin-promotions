// One game, as a worker plays it, for `run.js`: a set with Promotions installed, through the worker's own receivers as
//  the page drives them. Each scenario is a process of its own, as each game is a worker: plugins can't be unloaded.
//
//   plain <file>         the add-on installed and not ticked: play, save
//   bare <file>          the same game in a worker that doesn't have the add-on at all: play, save
//   ticked <file>        ticked: play, save
//   load <file>          load <file>, play on, report
//   load-missing <file>  load <file> in a worker that doesn't have the add-on
//
// PROMOTIONS_SET names the set (the default set otherwise), PROMOTIONS_TURNS how many turns to play, PROMOTIONS_SEED
//  the seed (1 by default) and PROMOTIONS_FORCE_TURN the turn the rare paths are forced on (10 by default).
//
// A game is played the same from the same seed: `seed.ts`, imported first, seeds the one generator the game draws
//  from, and the game stops, and is counted and saved, inside the `turn:start` it stops on, never after a wait.
import { SEED, mathRandomCalls } from './seed';
import { readFileSync, writeFileSync } from 'fs';
import Game from '@civ-clone/ui-worker-client/Game';
import { createHash } from 'crypto';
import { defaultGame } from '@civ-clone/core-game/defaultGame';
import { instance as engine } from '@civ-clone/core-engine/Engine';
import pluginSets from 'web-renderer/src/js/pluginSets';
import { pluginsFrom } from '@civ-clone/ui-worker-client/Plugins';
import { isBarbarian } from '@civ-clone/base-civilization-barbarian/isBarbarian';
import { typeNameOf } from '@civ-clone/core-data-object/DataObject';

const [scenario, file] = process.argv.slice(2) as [string, string],
  TURNS = Number(process.env.PROMOTIONS_TURNS ?? 100),
  SET = process.env.PROMOTIONS_SET ?? pluginSets.default,
  FORCE_TURN = Number(process.env.PROMOTIONS_FORCE_TURN ?? 10),
  SEATS = Number(process.env.PROMOTIONS_SEATS ?? 7),
  // How many turns the pair of damaged units is watched for once it's made.
  HEAL_TURNS = 15;

let turns = 0,
  // What runs as each turn starts: the checks, and the end of the game.
  everyTurn: (() => void)[] = [];

engine.on('turn:start', (): void => {
  turns++;

  everyTurn.forEach((check) => check());
});

const live = (): any[] =>
  defaultGame.units.entries().filter((unit: any) => !unit.destroyed());

// What's to be checked in a game with the add-on, filled in by `watch`.
const ticked = {
  // Experience gained, by cause: by the game's own units, and by those the harness makes.
  xpByCause: {} as { [cause: string]: number },
  forcedXpByCause: {} as { [cause: string]: number },
  // Promotions taken, by promotion, and how many by each player.
  taken: {} as { [promotion: string]: number },
  takenByPlayer: {} as { [player: string]: number },
  // The units seen with Veteran that can gain experience, with experience that can't, and with levels or promotions
  //  that don't agree (a level taken twice).
  veteranOnXp: [] as string[],
  xpOnClassless: [] as string[],
  levelProblems: [] as string[],
  // The most experience and levels any unit had.
  mostXp: 0,
  mostLevels: 0,
  // Units upgraded, and those whose experience or promotions an upgrade lost.
  upgraded: 0,
  upgradedWithPromotions: 0,
  upgradeLost: [] as string[],
  upgradeCauses: {} as { [cause: string]: number },
  // The rare paths, forced on `FORCE_TURN`.
  forced: null as null | { [check: string]: unknown },
  heal: [] as [number, number, boolean, boolean][],
  healWake: null as null | boolean,
  healMaximum: 0,
  // Two damaged units asleep beside a city, one on a Medic's tile: their damage when made, and at the next two turns'
  //  starts.
  medic: [] as number[][],
  // The units a Heal order was given to by the computer players, over the game.
  healOrders: 0,
  // Units defeated in battle over the game.
  battles: 0,
  // Medic and the Heal order offered in the game at all.
  medicOffered: null as null | boolean,
};

const unticked = {
  // Units offered PromoteUnit or HealUnit in a game without the add-on, sampled every 10 turns.
  offered: [] as string[],
  sampled: 0,
};

// Every live unit, as a digest of what promotions keep: its type, where it is, its damage, experience, levels and
//  promotions. Equal digests from two runs say they played the same.
const digestOf = (rows: unknown[]): string =>
  createHash('sha256').update(JSON.stringify(rows)).digest('hex').slice(0, 16);

const receivers = new Map<string, (data: any, meta?: any) => void>(),
  sent: { channel: string; data: any }[] = [],
  replies: { channel: string; data: any; id: number }[] = [],
  transport: any = {
    receive: (channel: string, handler: (data: any) => void) => {
      receivers.set(channel, handler);

      return () => {};
    },
    receiveOnce: () => () => {},
    reply: (channel: string, data: any, id: number) => {
      replies.push({ channel, data, id });
    },
    request: () => new Promise(() => {}),
    send: (channel: string, data: any) => {
      sent.push({ channel, data });
    },
  },
  until = async (done: () => boolean, tries = 120000): Promise<boolean> => {
    for (let i = 0; i < tries; i++) {
      if (done()) {
        return true;
      }

      await new Promise((resolve) => setTimeout(resolve, 10));
    }

    return false;
  },
  ask = async (channel: string, data: unknown): Promise<any> => {
    const id = 1000 + replies.length + sent.length;

    receivers.get(channel)!(data, { id });

    let answered: { data: any } | undefined, refused: any;

    await until(() => {
      answered = replies.find((candidate) => candidate.id === id);
      refused = sent.find(
        (candidate) =>
          candidate.channel === 'requestFailed' && candidate.data?.id === id
      );

      return answered !== undefined || refused !== undefined;
    });

    if (answered === undefined) {
      throw new Error(refused?.data?.message ?? `${channel} wasn't answered`);
    }

    return answered.data;
  },
  saved = (): any => {
    receivers.get('save')!({ name: 'promotions' });

    const message = [...sent]
      .reverse()
      .find(({ channel }) => channel === 'saveGame');

    return message ? JSON.parse(message.data.data) : null;
  },
  loadFinished = (): boolean =>
    sent.some(
      ({ channel, data }) =>
        channel === 'loadFailed' ||
        (channel === 'notification' &&
          typeof data === 'string' &&
          data.startsWith('loaded'))
    ),
  loadFailure = (): string | null =>
    sent.find(({ channel }) => channel === 'loadFailed')?.data?.message ?? null,
  // How many of the add-on's rules are in this game.
  present = (): number =>
    defaultGame.rules
      .entries()
      .filter((rule) => /^promotions(-civ[12])?:/.test(rule.id() ?? '')).length,
  report = (what: object): void => {
    process.stdout.write(`\n${JSON.stringify(what)}\n`);
    process.exit(0);
  },
  workerErrors = () =>
    sent
      .filter(({ channel }) => channel === 'workerError')
      .map(({ data }) => data);

/** Ends the game where it is, on the turn it reaches `turn`: `done` runs inside that turn's `turn:start`. */
const stopAt = (turn: number, done: () => void): void => {
  everyTurn.push(() => {
    if (turns >= turn) {
      done();
    }
  });
};

// The modules the add-on's helpers read: none of them registers anything on import, but they're imported only in a
//  worker that has the add-on.
const modules = async () => ({
  experience: await import('@civ-clone/base-unit-experience/experience'),
  promotions: await import('@civ-clone/core-unit-promotion/promotions'),
  addOn: await import('@civ-clone/promotions/Promotions'),
  allowed: await import('@civ-clone/core-unit-promotion/allowed'),
  veteran: await import(
    '@civ-clone/base-unit-improvement-veteran/UnitImprovements/Veteran'
  ),
});

// The add-on's helpers, once it's in the game: what they read of `defaultGame` (its experience extension) is read only
//  then.
const helpersFrom = ({
  experience,
  promotions,
  addOn,
  allowed,
  veteran,
}: Awaited<ReturnType<typeof modules>>) => {
  const { promotions: addOnPromotions, MedicPromotion } = addOn,
    { promotionRequirements } = allowed,
    { default: Veteran } = veteran,
    deps = experience.experienceDependencies(defaultGame as never),
    promotionDeps = {
      ruleRegistry: defaultGame.rules,
      unitImprovementRegistry: defaultGame.unitImprovements,
    },
    chosen = (unit: any): string[] =>
      promotions
        .promotionsOf(unit, promotionDeps)
        .filter((promotion: any) =>
          addOnPromotions.includes(promotion.constructor)
        )
        .map((promotion: any) => typeNameOf(promotion.constructor));

  return {
    experience,
    promotions,
    addOnPromotions,
    MedicPromotion,
    promotionRequirements,
    Veteran,
    deps,
    promotionDeps,
    chosen,
  };
};

// Every live unit as any game keeps it, read without the add-on's helpers, for a digest that compares a game with the
//  add-on installed and unticked against the same game without it: its type, where it is, its damage and its unit
//  improvements (Veteran, Fortified), and each player's cities.
const plainRows = (): unknown[] => [
  live()
    .map((unit: any) => [
      unit.id(),
      typeNameOf(unit.constructor),
      unit.tile().x(),
      unit.tile().y(),
      unit.damage(),
      defaultGame.unitImprovements
        .getByUnit(unit)
        .map((improvement: any) => typeNameOf(improvement.constructor))
        .sort(),
    ])
    .sort((a: any, b: any) => String(a[0]).localeCompare(String(b[0]))),
  defaultGame.players
    .entries()
    .map((player: any) => [
      String(player.id()),
      defaultGame.cities
        .getByPlayer(player)
        .map((city: any) => [city.id(), city.tile().x(), city.tile().y()]),
    ]),
];

// Every live unit's promotions and experience, for a digest: what a save keeps of them.
const rowsWith = ({
  experience,
  promotions,
  deps,
  promotionDeps,
}: ReturnType<typeof helpersFrom>): unknown[] =>
  live()
    .map((unit: any) => [
      unit.id(),
      typeNameOf(unit.constructor),
      unit.tile().x(),
      unit.tile().y(),
      unit.damage(),
      experience.experienceOf(unit, deps),
      experience.levelsTakenOf(unit, deps),
      promotions
        .promotionsOf(unit, promotionDeps)
        .map((promotion: any) => typeNameOf(promotion.constructor))
        .sort(),
    ])
    .sort((a: any, b: any) => String(a[0]).localeCompare(String(b[0])));

// Watches what the add-on does, once it is in the game.
const watch = async (): Promise<void> => {
  const h = helpersFrom(await modules()),
    { experience, promotions, deps, promotionDeps, chosen, Veteran } = h,
    { default: TurnStart } = await import(
      '@civ-clone/core-player/Rules/TurnStart'
    ),
    { default: Low } = await import('@civ-clone/core-rule/Priorities/Low'),
    { default: Effect } = await import('@civ-clone/core-rule/Effect'),
    { default: ExperienceGained } = await import(
      '@civ-clone/base-unit-experience/Rules/ExperienceGained'
    ),
    { default: PromotionTaken } = await import(
      '@civ-clone/core-unit-promotion/Rules/PromotionTaken'
    ),
    { default: HealUnit } = await import(
      '@civ-clone/base-unit-action-heal/HealUnit'
    ),
    { upgradeUnit } = await import(
      '@civ-clone/base-unit-upgrade/lib/upgradeUnits'
    ),
    { hasHitPoints } = await import(
      '@civ-clone/core-unit-promotion/capabilities'
    ),
    { offeredPromotions } = await import(
      '@civ-clone/base-unit-action-promote/promote'
    ),
    { Healing: healingBusy } = await import(
      '@civ-clone/base-unit-action-heal/Rules/Healing'
    );

  // Each unit's experience and promotions as the turn started, for what an upgrade keeps.
  const before = new Map<string, { xp: number; promotions: string[] }>();

  const check = (): void => {
    live().forEach((unit: any): void => {
      const id = String(unit.id()),
        name = `${typeNameOf(unit.constructor)}#${id}@${turns}`,
        xp = experience.experienceOf(unit, deps),
        can = experience.canGainExperience(unit, deps),
        taken = experience.levelsTakenOf(unit, deps),
        level = experience.levelOf(unit, deps),
        mine = chosen(unit);

      if (can && promotions.hasPromotion(unit, Veteran, promotionDeps)) {
        ticked.veteranOnXp.push(name);
      }

      if (!can && xp > 0) {
        ticked.xpOnClassless.push(name);
      }

      if (
        mine.length !== taken ||
        taken > level ||
        new Set(mine).size !== mine.length
      ) {
        ticked.levelProblems.push(
          `${name}: ${JSON.stringify({ mine, taken, level, xp })}`
        );
      }

      ticked.mostXp = Math.max(ticked.mostXp, xp);
      ticked.mostLevels = Math.max(ticked.mostLevels, taken);

      before.set(id, { xp, promotions: mine });
    });
  };

  everyTurn.push(check);

  // The battles the game's own units win, as the experience counted below is theirs: not those the harness's units
  //  win (`battle`, checked on its own), though a game unit beating one of the harness's is counted, as its
  //  experience is.
  engine.on('unit:defeated', (unit: any, by: any): void => {
    if (!forcedUnits.has(by)) {
      ticked.battles++;
    }
  });

  engine.on('unit:upgraded', (...args: any[]): void => {
    const [unit] = args,
      cause = args[3],
      kind =
        cause?.kind === 'wonder'
          ? `wonder:${typeNameOf(cause.Wonder)}`
          : cause?.kind ?? 'none',
      was = before.get(String(unit.id()));

    ticked.upgraded++;
    ticked.upgradeCauses[kind] = (ticked.upgradeCauses[kind] ?? 0) + 1;

    if (was === undefined) {
      return;
    }

    if (was.promotions.length > 0) {
      ticked.upgradedWithPromotions++;
    }

    const now = chosen(unit);

    if (
      experience.experienceOf(unit, deps) < was.xp ||
      !was.promotions.every((promotion) => now.includes(promotion))
    ) {
      ticked.upgradeLost.push(
        `${typeNameOf(unit.constructor)}#${unit.id()}: ${JSON.stringify({
          was,
          now,
        })}`
      );
    }
  });

  const playerOf = (unit: any): string => String(unit.player().id());

  defaultGame.rules.register(
    new ExperienceGained(
      'promotions-integration:unit/experience-gained/count',
      new Effect((unit: any, amount: number, cause: string): void => {
        // The units the harness makes apart, and anything gained while it forces its set-ups (a unit its Barracks
        //  trains), so the game's own experience is what's counted.
        const counted =
          forcedUnits.has(unit) || forcing
            ? ticked.forcedXpByCause
            : ticked.xpByCause;

        counted[cause] = (counted[cause] ?? 0) + amount;
      })
    ),
    new PromotionTaken(
      'promotions-integration:unit/promotion-taken/count',
      new Effect((unit: any, promotion: any): void => {
        const name = typeNameOf(promotion.constructor);

        // The harness's unit left to its computer player: the moves it had as it was promoted, and how many turns on.
        if (unit === pupil) {
          (ticked.forced as any).pupilTook ??= [
            unit.moves().value(),
            turns - pupilFrom,
          ];
        }

        // What the harness chose for the units it made isn't the computer players' choice.
        if (forcedUnits.has(unit)) {
          return;
        }

        ticked.taken[name] = (ticked.taken[name] ?? 0) + 1;
        ticked.takenByPlayer[playerOf(unit)] =
          (ticked.takenByPlayer[playerOf(unit)] ?? 0) + 1;
      })
    )
  );

  // The Heal orders the computer players give the game's own units, and every unit given one (the harness's
  //  patient among them).
  const healOrdered = new Set<any>(),
    perform = HealUnit.prototype.perform;

  HealUnit.prototype.perform = function (this: any, ...args: any[]) {
    healOrdered.add(this.unit());

    if (!forcedUnits.has(this.unit())) {
      ticked.healOrders++;
    }

    return perform.apply(this, args as never);
  };

  const typeNamed = (name: string): any =>
      defaultGame.availableCityBuildItems
        .entries()
        .find((Item: any) => typeNameOf(Item) === name),
    actionNamed = (unit: any, name: string): any =>
      unit
        .actions(unit.tile())
        .find((action: any) => typeNameOf(action.sourceClass()) === name),
    targetsOf = (action: any): string[] =>
      defaultGame.additionalData
        .getByType(action.sourceClass())
        .find((data: any) => data.key() === 'targets')
        ?.data(action) ?? [],
    make = (
      name: string,
      city: any,
      player: any,
      tile = city.tile(),
      home: any = city
    ): any => {
      const Type = typeNamed(name),
        unit = new Type(home, player, tile, defaultGame.rules);

      defaultGame.units.register(unit);
      forcedUnits.add(unit);

      return unit;
    },
    forcedUnits = new Set<any>();

  // The unit with a promotion that Leonardo's Workshop is to upgrade, once it gets to it.
  let leonardo: null | { unit: any; before: object; from: number } = null;

  let medicPair: [any, any] | null = null;

  // Units of the computer player's own (made here, but theirs to play): one owed a level, which it's to choose a
  //  promotion for, and, where units have hit points, one damaged in its city, which it's to order to heal.
  let pupil: any = null,
    pupilFrom = 0,
    patient: any = null;

  // Set while the harness forces its set-ups, so that experience gained then isn't counted as the game's own.
  let forcing = false;

  let pair: [any, any] | null = null,
    pairFrom = 0,
    pairPlayer: any = null;

  // A battle the harness makes, as a short game may see none: a Tank from a city against a rival's Warrior beside it,
  //  through the game's own Attack, the barbarians (always at war) tried first. Another Tank attacks while the Warrior
  //  stands, up to five, as battles can be lost against the odds.
  const battle = (player: any): object | string => {
    // An empty land tile beside one of the player's cities, or a tile further out, and a land tile of theirs beside it to
    //  attack from (the city, where it can): the Medic's units may have taken every tile beside the city.
    const empty = (tile: any): boolean =>
        tile.isLand() &&
        defaultGame.cities.getByTile(tile) === null &&
        defaultGame.units.getByTile(tile).length === 0,
      [from, target] =
        defaultGame.cities
          .getByPlayer(player)
          .flatMap((each: any) => {
            const home = each.tile(),
              beside = home.getAdjacent();

            return [
              ...beside.filter(empty).map((tile: any) => [home, tile]),
              ...beside
                .filter(
                  (tile: any) =>
                    tile.isLand() &&
                    defaultGame.units
                      .getByTile(tile)
                      .every((unit: any) => unit.player() === player)
                )
                .flatMap((near: any) =>
                  near
                    .getAdjacent()
                    .filter(
                      (tile: any) =>
                        tile !== home && !beside.includes(tile) && empty(tile)
                    )
                    .map((tile: any) => [near, tile])
                ),
            ];
          })
          .at(0) ?? [],
      city = defaultGame.cities.getByPlayer(player)[0],
      rivals = defaultGame.players
        .entries()
        .filter((other: any) => other !== player)
        .sort(
          (a: any, b: any) => Number(isBarbarian(b)) - Number(isBarbarian(a))
        );

    if (target === undefined) {
      return 'no tile';
    }

    const attackOn = (unit: any): any =>
      unit
        .actions(target)
        .find((action: any) => typeNameOf(action.sourceClass()) === 'Attack');

    for (const rival of rivals) {
      const defender = new (typeNamed('Warrior'))(
          null,
          rival,
          target,
          defaultGame.rules
        ),
        attackers: any[] = [],
        xpBefore = new Map<any, number>();

      forcedUnits.add(defender);
      defaultGame.units.register(defender);

      while (
        !defender.destroyed() &&
        attackers.length < 5 &&
        (attackers.length === 0 || attackers.at(-1).destroyed())
      ) {
        // With no home city, so that no city's Barracks gives it experience before it fights.
        const attacker = make('Tank', city, player, from, null),
          attack = attackOn(attacker);

        attackers.push(attacker);

        if (attack === undefined) {
          break;
        }

        xpBefore.set(attacker, experience.experienceOf(attacker, deps));
        attack.perform();
      }

      const winner = attackers.find((attacker) => !attacker.destroyed());

      if (defender.destroyed() && winner !== undefined) {
        const won = {
          rival: isBarbarian(rival) ? 'barbarian' : 'player',
          gained:
            experience.experienceOf(winner, deps) - (xpBefore.get(winner) ?? 0),
          attackers: attackers.length,
        };

        // The Tanks left are taken out of the game too, so that the game played on is the add-on's alone.
        attackers
          .filter((unit) => !unit.destroyed())
          .forEach((unit) => defaultGame.units.unregister(unit));

        return won;
      }

      // Attack wasn't offered against this rival (at peace, say), or five Tanks lost: what's left of the Warrior and
      //  the Tanks are taken out of the game, and the next rival tried.
      [defender, ...attackers]
        .filter((unit) => !unit.destroyed())
        .forEach((unit) => defaultGame.units.unregister(unit));
    }

    return 'no rival to attack';
  };

  // The rare paths a short game may not reach, forced once, as the first player with a city starts `FORCE_TURN`:
  //  after the game's own turn-start rules (healing, the Heal order's wake), so what they did is what's read.
  const force = (player: any): void => {
    const [city] = defaultGame.cities.getByPlayer(player);

    if (ticked.forced !== null || turns < FORCE_TURN || city === undefined) {
      return;
    }

    const forged: { [check: string]: unknown } = {};

    ticked.forced = forged;
    forcing = true;
    ticked.medicOffered =
      h.promotionRequirements(h.MedicPromotion, null, promotionDeps) !== null;

    // A unit owed a level, sent choices that aren't on offer, as a forged or stale request would be: none is taken.
    const chooser = make('Musketman', city, player);

    experience.gainExperience(chooser, 2, 'event', deps);

    const promote = actionNamed(chooser, 'PromoteUnit'),
      targets = promote === undefined ? [] : targetsOf(promote),
      // None of these may be offered to a fresh Musketman: one that needs Combat II, Veteran (no choice), one for
      //  ships, and no promotion at all.
      forgeries = [
        'CombatIIIPromotion',
        'Veteran',
        'BroadsidePromotion',
        'NotAPromotion',
      ];

    forged.offered = promote !== undefined;
    forged.targets = targets;
    forged.forgedListed = forgeries.filter((choice) =>
      targets.includes(choice)
    );

    forgeries.forEach((choice) => promote?.perform(choice));

    forged.afterForged = {
      promotions: chosen(chooser),
      levels: experience.levelsTakenOf(chooser, deps),
    };

    // The first choice, then the same again, stale: one is taken.
    promote?.perform(targets[0]);
    promote?.perform(targets[0]);

    forged.afterChosen = {
      promotions: chosen(chooser),
      levels: experience.levelsTakenOf(chooser, deps),
    };

    // An upgrade, as a paid one is made: experience and promotions are kept.
    const xp = experience.experienceOf(chooser, deps),
      kept = chosen(chooser);

    upgradeUnit(
      chooser,
      typeNamed('Rifleman'),
      { kind: 'paid', cost: 0 } as never,
      {
        ruleRegistry: defaultGame.rules,
        transportRegistry: defaultGame.transports,
        transportRuleRegistry: defaultGame.rules,
      } as never
    );

    forged.upgrade = {
      type: typeNameOf(chooser.constructor),
      xpKept: experience.experienceOf(chooser, deps) === xp,
      promotionsKept: JSON.stringify(chosen(chooser)) === JSON.stringify(kept),
    };

    // A Barracks grant, as the set makes it: the city builds Barracks (unless it has them), then a Warrior, whose
    //  Veteran the add-on turns into experience to its first level.
    const cityBuild = defaultGame.cityBuilds.getByCity(city),
      buildNow = (name: string): any => {
        cityBuild.build(typeNamed(name) as never);
        cityBuild
          .progress()
          .add(cityBuild.cost().value(), 'promotions-integration');

        return cityBuild.check();
      };

    // Built here, and taken away once the Warrior is made (or making it fails), so that it changes nothing else forced
    //  below (Civ2's Barracks heal a land unit fully, and give a unit made in the city experience).
    let built: any = null;

    try {
      built = defaultGame.cityImprovements
        .getByCity(city)
        .some(
          (improvement: any) =>
            typeNameOf(improvement.constructor) === 'Barracks'
        )
        ? null
        : buildNow('Barracks');

      const fromBuilding = ticked.forcedXpByCause.building ?? 0,
        recruit = buildNow('Warrior');

      forcedUnits.add(recruit);
      forged.barracks = {
        xp: experience.experienceOf(recruit, deps),
        level: experience.levelOf(recruit, deps),
        veteran: promotions.hasPromotion(recruit, Veteran, promotionDeps),
        fromBuilding: (ticked.forcedXpByCause.building ?? 0) - fromBuilding,
      };
    } catch (error) {
      forged.barracks = (error as Error).message;
    } finally {
      if (built !== null) {
        defaultGame.cityImprovements.unregister(built);
      }
    }

    // A unit owed a level, with no moves left, left to its player, whose seat the computer plays (every seat here is automated): it chooses
    //  its promotion.
    pupil = make('Musketman', city, player, city.tile(), null);
    experience.gainExperience(pupil, 2, 'event', deps);
    pupil.moves().set(0);
    pupilFrom = turns;

    // A unit with a promotion, old enough for Leonardo's Workshop to upgrade once the advances below are known.
    const old = make('Warrior', city, player);

    experience.gainExperience(old, 2, 'event', deps);
    actionNamed(old, 'PromoteUnit')?.perform(
      offeredPromotions(old, defaultGame as never)
        .map((P: any) => typeNameOf(P))
        .at(0)
    );

    const oldBefore = {
      xp: experience.experienceOf(old, deps),
      promotions: chosen(old),
    };

    // Leonardo's Workshop, where the set has it, built in the city with the advances that make the Warrior obsolete.
    const Wonder = typeNamed('LeonardosWorkshop');

    if (Wonder !== undefined) {
      const research = defaultGame.playerResearch.getByPlayer(player);

      defaultGame.advances
        .entries()
        .filter((Advance: any) =>
          ['Invention', 'BronzeWorking', 'Gunpowder', 'Feudalism'].includes(
            typeNameOf(Advance)
          )
        )
        .forEach((Advance: any) => research.addAdvance(Advance));

      cityBuild.build(Wonder as never);
      cityBuild
        .progress()
        .add(cityBuild.cost().value(), 'promotions-integration');
      cityBuild.check();

      leonardo = { unit: old, before: oldBefore, from: turns };
      forged.leonardoBuilt = true;
    }

    // Two damaged units of the same kind side by side in the city, one ordered to heal and one asleep: they heal
    //  alike, and the one healing is woken once it's whole.
    if (hasHitPoints(defaultGame as never)) {
      const healing = make('Musketman', city, player),
        resting = make('Musketman', city, player),
        [, maximum] = healing.hitPoints();

      ticked.healMaximum = maximum;

      healing.setDamage(maximum - Math.ceil(maximum / 5));
      resting.setDamage(maximum - Math.ceil(maximum / 5));

      const heal = actionNamed(healing, 'HealUnit');

      forged.healOffered = heal !== undefined;
      heal?.perform();
      actionNamed(resting, 'Sleep')?.perform();
      forged.restingAsleep = resting.busy() !== null;

      pair = [healing, resting];

      // Two more, equally damaged and asleep, on two land tiles beside the city, one of them with a Medic: that one
      //  heals a step more a turn, all else being equal.
      const [withMedic, without] = city
        .tile()
        .getAdjacent()
        .filter(
          (tile: any) =>
            tile.isLand() &&
            defaultGame.cities.getByTile(tile) === null &&
            defaultGame.units.getByTile(tile).length === 0
        );

      if (withMedic !== undefined && without !== undefined) {
        // With no home city, so that no city's upkeep disbands them.
        const medic = make('Musketman', city, player, withMedic, null),
          healed = make('Musketman', city, player, withMedic, null),
          unhealed = make('Musketman', city, player, without, null);

        // Medic as a player gets it: three levels, Combat I and II first.
        experience.gainExperience(medic, 10, 'event', deps);
        ['CombatIPromotion', 'CombatIIPromotion', 'MedicPromotion'].forEach(
          (choice) => actionNamed(medic, 'PromoteUnit')?.perform(choice)
        );

        forged.medicChosen = chosen(medic);

        [medic, healed, unhealed].forEach((unit: any): void =>
          actionNamed(unit, 'Sleep')?.perform()
        );

        healed.setDamage(maximum - Math.ceil(maximum / 5));
        unhealed.setDamage(maximum - Math.ceil(maximum / 5));

        medicPair = [healed, unhealed];
        ticked.medic.push([healed.damage(), unhealed.damage()]);
      }

      // A damaged unit of the computer player's own in its city: it rests there to heal, and is ordered to.
      patient = make('Musketman', city, player, city.tile(), null);
      patient.setDamage(maximum - Math.ceil(maximum / 3));

      pairFrom = turns;
      pairPlayer = player;
      ticked.heal.push([
        healing.damage(),
        resting.damage(),
        healing.busy() instanceof healingBusy,
        false,
      ]);
    }

    // Last, so that whatever goes wrong in it, the rest is set up: a failure is reported with why.
    try {
      forged.battle = battle(player);
    } catch (error) {
      forged.battle = (error as Error).stack ?? String(error);
    }
  };

  // The Promote order a player gives on the page, for units `ActiveUnit` offers none (web-renderer#2088): through the
  //  human player's own client, which is there though the computer plays the seat. The set-ups are made the turn after
  //  `force`'s, as the human player's turn starts.
  const human = (): any =>
      defaultGame.players
        .entries()
        .find(
          (player: any) =>
            typeNameOf(
              defaultGame.clients.getByPlayer(player).constructor as never
            ) === 'DataTransferClient'
        ),
    // Performed at once, no talks being under way: what comes of it is read in the same breath.
    carry = (
      unit: any,
      choice: unknown,
      unitAction = 'PromoteUnit',
      name = 'CarriedOrder'
    ): void =>
      void (defaultGame.clients.getByPlayer(human()) as any).handleAction({
        name,
        id: unit.id(),
        unitAction,
        choice,
      }),
    // What's on offer, as the page is told it.
    offeredTo = (unit: any): string[] | null => {
      const id = 1000000 + replies.length;

      receivers.get('carriedOrders')!(
        { unit: unit.id(), order: 'PromoteUnit' },
        { id }
      );

      const { data } = replies.find((reply) => reply.id === id)!;

      return data === null
        ? null
        : Object.values(data.objects)
            .filter(({ _ }: any) => _ === 'PromoteUnit')
            .flatMap(({ targets }: any) => targets);
    },
    stateOf = (unit: any): unknown[] => [
      unit.moves().value(),
      unit.active(),
      unit.busy()?.constructor.name ?? null,
    ],
    // Two empty land tiles side by side, for a battle away from everyone.
    field = (): any[] => {
      const empty = (tile: any): boolean =>
        tile.isLand() &&
        defaultGame.cities.getByTile(tile) === null &&
        defaultGame.units.getByTile(tile).length === 0;

      return (
        live()
          .flatMap((unit: any) => unit.tile().getNeighbours())
          .flatMap((tile: any) => [tile, ...tile.getNeighbours()])
          .filter(empty)
          .map((tile: any) => [tile, tile.getNeighbours().find(empty)])
          .find(([, beside]) => beside !== undefined) ?? []
      );
    },
    // `attackerOf`'s units attack `defenderOf`'s one, one after another, up to five, each with one move left: the winner,
    //  which had an experience before, one short of a level. The others leave the game.
    fight = (
      attackerOf: any,
      Attacker: string,
      defenderOf: any,
      Defender: string,
      ready: (defender: any) => void = () => {}
    ): { winner: any; defended: boolean } | null => {
      const [from, target] = field();

      if (from === undefined) {
        return null;
      }

      const defender = make(Defender, null, defenderOf, target, null);

      experience.gainExperience(defender, 1, 'event', deps);
      ready(defender);

      for (let i = 0; i < 5 && !defender.destroyed(); i++) {
        const attacker = make(Attacker, null, attackerOf, from, null);

        experience.gainExperience(attacker, 1, 'event', deps);
        attacker.moves().set(1);

        const attack = attacker
          .actions(target)
          .find((action: any) => typeNameOf(action.sourceClass()) === 'Attack');

        attack?.perform();

        if (attack === undefined || !attacker.destroyed()) {
          if (defender.destroyed()) {
            return { winner: attacker, defended: false };
          }

          defaultGame.units.unregister(attacker);
        } else if (experience.levelsOwed(defender, deps) > 0) {
          return { winner: defender, defended: true };
        }
      }

      if (!defender.destroyed()) {
        defaultGame.units.unregister(defender);
      }

      return null;
    },
    // Whether the player is offered `PromotionAvailable` for it.
    available = (unit: any): boolean =>
      unit
        .player()
        .actions()
        .some(
          (action: any) =>
            action.constructor.name === 'PromotionAvailable' &&
            action.value() === unit
        );

  // Attacked in a rival's turn, asleep, and won: promoted on the human player's own.
  let attacked: { unit: any; after: unknown[] } | null = null;

  const carriedOrders = (player: any): void => {
    const me = human(),
      forced = ticked.forced as any;

    if (me === undefined || turns <= FORCE_TURN || forced.carried?.defended) {
      return;
    }

    if (player !== me) {
      if (forced.carried === undefined || attacked !== null) {
        return;
      }

      const fought = fight(player, 'Warrior', me, 'Musketman', (defender) =>
        actionNamed(defender, 'Sleep').perform()
      );

      if (fought?.defended) {
        attacked = { unit: fought.winner, after: stateOf(fought.winner) };
      } else if (fought !== null) {
        defaultGame.units.unregister(fought.winner);
      }

      return;
    }

    if (forced.carried !== undefined) {
      if (attacked === null || attacked.unit.destroyed()) {
        attacked = null;

        return;
      }

      const { unit, after } = attacked,
        before = stateOf(unit),
        offered = offeredTo(unit) ?? [];

      carry(unit, offered[0]);
      forced.carried.defended = {
        asleep: [after[1], after[2] !== null],
        chosen: chosen(unit).length,
        kept: JSON.stringify(stateOf(unit)) === JSON.stringify(before),
      };

      return;
    }

    const carried: any = (forced.carried = {}),
      [city] = defaultGame.cities.getByPlayer(me),
      rivals = defaultGame.players
        .entries()
        .filter((other: any) => other !== me)
        .sort(
          (a: any, b: any) => Number(isBarbarian(b)) - Number(isBarbarian(a))
        );

    // Wins with its last move, and takes its promotion the same turn, its moves still spent.
    const won = rivals
      .map((rival: any) => () => fight(me, 'Tank', rival, 'Warrior'))
      .reduce((found: any, attempt: () => any) => found ?? attempt(), null);

    if (won !== null && !won.defended) {
      const { winner } = won,
        offered = offeredTo(winner) ?? [],
        moves = winner.moves().value();

      carried.won = {
        moves,
        available: available(winner),
        offered: offered.length > 0,
      };
      carry(winner, offered[0]);
      carried.won.chosen = chosen(winner).length;
      carried.won.movesAfter = winner.moves().value();
      carried.won.availableAfter = available(winner);
      defaultGame.units.unregister(winner);
    }

    if (city === undefined) {
      return;
    }

    // Asleep, and owed two levels: each taken in turn, the second from what's on offer then, and it sleeps on.
    const sleeper = make('Musketman', city, me);

    experience.gainExperience(sleeper, 5, 'event', deps);
    actionNamed(sleeper, 'Sleep').perform();
    sleeper.moves().set(0);

    const asleep = stateOf(sleeper),
      first = offeredTo(sleeper) ?? [];

    // Forged: promotions it isn't offered, no promotion, an order the action doesn't carry, the action's own name, and
    //  `ActiveUnit`, which isn't offered for it.
    [
      'CombatIIIPromotion',
      'Veteran',
      'BroadsidePromotion',
      'NotAPromotion',
      undefined,
    ].forEach((choice) => carry(sleeper, choice));
    ['Fortify', 'Disband', 'HealUnit'].forEach((order) =>
      carry(sleeper, undefined, order)
    );
    carry(sleeper, first[0], 'PromoteUnit', 'PromotionAvailable');
    carry(sleeper, first[0], 'PromoteUnit', 'ActiveUnit');
    carried.forged = [
      chosen(sleeper).length,
      sleeper.destroyed(),
      JSON.stringify(stateOf(sleeper)) === JSON.stringify(asleep),
    ];

    carry(sleeper, first[0]);

    const second = offeredTo(sleeper) ?? [];

    // The one taken, again: stale.
    carry(sleeper, first[0]);
    carried.sleeper = {
      first: chosen(sleeper).length,
      second: second.length > 0 && !second.includes(first[0]!),
    };
    carry(sleeper, second[0]);
    carried.sleeper.both = chosen(sleeper).length;
    carried.sleeper.none = offeredTo(sleeper);
    carried.sleeper.kept =
      JSON.stringify(stateOf(sleeper)) === JSON.stringify(asleep);
    carried.sleeper.asleep = asleep[1] === false && asleep[2] !== null;
    defaultGame.units.unregister(sleeper);

    // A rival's unit, owed a level: the client gives it nothing.
    const other = rivals.find(
      (rival: any) =>
        !isBarbarian(rival) && defaultGame.cities.getByPlayer(rival).length > 0
    );

    if (other !== undefined) {
      const theirs = make(
        'Musketman',
        defaultGame.cities.getByPlayer(other)[0],
        other
      );

      experience.gainExperience(theirs, 2, 'event', deps);
      carried.rival = [available(theirs), offeredTo(theirs)];
      carry(theirs, 'CombatIPromotion');
      carried.rival.push(chosen(theirs).length);
      defaultGame.units.unregister(theirs);
    }
  };

  defaultGame.rules.register(
    new TurnStart(
      'promotions-integration:player/turn-start/carried',
      new Low(),
      new Effect((player: any): void => {
        if (ticked.forced === null || (ticked.forced as any).carriedFailed) {
          return;
        }

        forcing = true;

        try {
          carriedOrders(player);
        } catch (error) {
          (ticked.forced as any).carriedFailed =
            (error as Error).stack ?? String(error);
        } finally {
          forcing = false;
        }
      })
    ),
    new TurnStart(
      'promotions-integration:player/turn-start/force',
      new Low(),
      new Effect((player: any): void => {
        if (ticked.forced === null) {
          try {
            force(player);
          } finally {
            forcing = false;
          }

          return;
        }

        if (
          leonardo !== null &&
          (ticked.forced as any).leonardo === undefined &&
          typeNameOf(leonardo.unit.constructor) !== 'Warrior'
        ) {
          (ticked.forced as any).leonardo = {
            before: leonardo.before,
            type: typeNameOf(leonardo.unit.constructor),
            xp: experience.experienceOf(leonardo.unit, deps),
            promotions: chosen(leonardo.unit),
            turns: turns - leonardo.from,
          };
        }

        const forcedNow = ticked.forced as any;

        if (
          patient !== null &&
          forcedNow.patientHealing === undefined &&
          healOrdered.has(patient)
        ) {
          forcedNow.patientHealing = true;
        }

        if (
          medicPair !== null &&
          player === pairPlayer &&
          ticked.medic.length < 3
        ) {
          ticked.medic.push(medicPair.map((unit: any) => unit.damage()));
        }

        if (pair === null || player !== pairPlayer) {
          return;
        }

        if (turns > pairFrom + HEAL_TURNS) {
          return;
        }

        const [healing, resting] = pair;

        ticked.heal.push([
          healing.damage(),
          resting.damage(),
          healing.busy() instanceof healingBusy,
          healing.destroyed() || resting.destroyed(),
        ]);

        if (healing.damage() === 0 && ticked.healWake === null) {
          ticked.healWake = !(healing.busy() instanceof healingBusy);
        }
      })
    )
  );
};

// In a game without the add-on: no unit is ever offered the Promote or Heal order.
const watchUnticked = (): void => {
  everyTurn.push((): void => {
    if (turns % 10 !== 0) {
      return;
    }

    unticked.sampled++;

    live().forEach((unit: any): void => {
      unit
        .actions()
        .map((action: any) => typeNameOf(action.sourceClass()))
        .filter((name: string) => ['PromoteUnit', 'HealUnit'].includes(name))
        .forEach((name: string) => unticked.offered.push(`${name}@${turns}`));
    });
  });
};

console.error = () => {};
console.warn = () => {};

const withoutPromotions = {
  ...pluginSets,
  addOns: pluginSets.addOns.filter(({ id }) => id !== 'promotions'),
};

// The scenarios whose worker doesn't have the add-on at all.
const without = scenario === 'load-missing' || scenario === 'bare';

new Game(
  transport,
  pluginsFrom((without ? withoutPromotions : pluginSets) as never)
);

(async (): Promise<void> => {
  receivers.get('setOption')!({ name: 'automateLocalPlayer', value: true });

  if (scenario === 'plain' || scenario === 'ticked' || scenario === 'bare') {
    // With the set's own art, as a page that can draw it asks: a set is offered only for art the page has.
    const offered = await ask(
      'pluginSets',
      pluginSets.sets.find(({ id }) => id === SET)?.tilesets ?? []
    );

    await ask('choosePluginSet', {
      id: SET,
      addOns: scenario === 'ticked' ? ['promotions'] : [],
    });

    if (scenario === 'ticked') {
      await watch();
    } else {
      watchUnticked();
    }

    Object.entries({
      width: 40,
      // Even, as a staggered isometric world (the Civ2 sets') must be to wrap north to south.
      height: 26,
      difficulty: 'Chieftain',
      // Crowded, so that the players meet and fight within the game.
      seats: [
        { kind: 'human' },
        ...Array.from({ length: SEATS - 1 }, () => ({ kind: 'computer' })),
      ],
    }).forEach(([option, value]) =>
      receivers.get('setOption')!({ name: option, value })
    );

    // Everything the report needs is read here, in the `turn:start` the game stops on.
    const h = scenario === 'ticked' ? helpersFrom(await modules()) : null;

    stopAt(TURNS, (): void => {
      const written = saved();

      writeFileSync(file, JSON.stringify(written));

      const units = h === null ? null : rowsWith(h);

      report({
        seed: SEED,
        offered: (offered.addOns ?? []).map(({ id }: { id: string }) => id),
        // The sets the worker offers it for, and those civ.one's plugin list names it for.
        offeredFor:
          (offered.addOns ?? []).find(
            ({ id }: { id: string }) => id === 'promotions'
          )?.sets ?? [],
        listedFor:
          pluginSets.addOns.find(({ id }) => id === 'promotions')?.sets ?? [],
        set: SET,
        turns,
        present: present(),
        players: defaultGame.players
          .entries()
          .map((player: any) => [
            String(player.id()),
            defaultGame.cities.getByPlayer(player).length,
            defaultGame.units
              .getByPlayer(player)
              .filter((u: any) => !u.destroyed()).length,
          ]),
        ticked: scenario === 'ticked' ? ticked : null,
        unticked: scenario === 'plain' ? unticked : null,
        digest: units === null ? null : digestOf(units),
        plainDigest: digestOf(plainRows()),
        rows: process.env.PROMOTIONS_ROWS ? units : undefined,
        unitCount: units?.length ?? null,
        addOns: written.addOns ?? null,
        also: written.also ?? null,
        inManifest: written.engine.plugins['@civ-clone/promotions'] ?? null,
        uiPackages: (() => {
          const data = sent.find(({ channel }) => channel === 'gameData')?.data;

          return data?.objects?.[data.hierarchy?.['#ref']]?.uiPackages ?? null;
        })(),
        mathRandomCalls: mathRandomCalls(),
        workerErrors: workerErrors(),
      });
    });

    receivers.get('start')!(null);

    // The game ends itself in `stopAt`: this only gives up on one that never gets there.
    await until(() => false, 60000);

    throw new Error(
      `the game never reached turn ${TURNS}: ${JSON.stringify(workerErrors())}`
    );
  }

  // Every unit as the loaded game's first turn starts, which is where the save was made: before anything is played.
  let rowsAtLoad: unknown[] | null = null;

  // A worker without the add-on imports nothing of it.
  const loaded = without ? null : await modules();

  everyTurn.unshift((): void => {
    if (rowsAtLoad === null && loaded !== null && present() > 0) {
      rowsAtLoad = rowsWith(helpersFrom(loaded));
    }
  });

  const read = JSON.parse(readFileSync(file, 'utf8'));

  receivers.get('load')!({ data: JSON.stringify(read) });

  await until(loadFinished);

  const failure = loadFailure();

  if (failure !== null) {
    report({ failure, present: present() });

    return;
  }

  const turnsAtLoad = turns;

  stopAt(turnsAtLoad + 5, (): void =>
    report({
      failure,
      present: present(),
      digestAtLoad: rowsAtLoad === null ? null : digestOf(rowsAtLoad),
      rows: process.env.PROMOTIONS_ROWS ? rowsAtLoad : undefined,
      turnsPlayed: turns - turnsAtLoad,
      workerErrors: workerErrors(),
    })
  );

  await until(() => false, 60000);

  throw new Error('the loaded game never played 5 turns');
})().catch((error: Error) => {
  process.stdout.write(
    `\n${JSON.stringify({ error: error.message, stack: error.stack })}\n`
  );
  process.exit(1);
});
