#!/usr/bin/env node
// Plays Promotions in a checkout of civ-clone/web-renderer, as a player who installs it would:
//
//   node integration/run.js <web-renderer checkout>
//
// It copies this repository's packages into the checkout's `node_modules/@civ-clone` (built first: `npm run build`),
// regenerates the checkout's plugin list, so the add-on is found as any installed one is, and plays each scenario of
// `play.ts` as a process of its own, in civ1, civ1-enhanced, civ2 and civ2-enhanced. The checkout must be installed
// (`pnpm install`), with the engine packages the add-on needs (web-renderer's own install of the add-on brings them);
// nothing of it is committed.
//
// Every game is seeded (PROMOTIONS_SEED, 1 by default), and the first is played twice: the same seed must play the
// same game, or nothing else here can be trusted.
//
// What a short game may never reach is made to happen once, on PROMOTIONS_FORCE_TURN (play.ts's `force`), in every set:
// a battle through the game's own Attack, a Barracks grant, a unit of a computer player's owed a level, and, where units
// have hit points, one of theirs damaged in its city. The turn after, the human player's own units are given the Promote
// order as the page gives it, with no moves left or asleep.

const { execFileSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

const webRenderer = path.resolve(process.argv[2] ?? '');

if (!fs.existsSync(path.join(webRenderer, 'buildPluginList.js'))) {
  process.stderr.write(
    'usage: node integration/run.js <web-renderer checkout>\n'
  );
  process.exit(2);
}

const here = path.resolve(__dirname, '..'),
  installedIn = (name) =>
    path.join(webRenderer, 'node_modules', '@civ-clone', name),
  installed = installedIn('promotions');

// What the add-on needs of the engine, which an older checkout may not have: refused here rather than played wrong.
const missing = [
  'base-strategy-promotion',
  'base-unit-action-heal',
  'base-unit-action-promote',
  'base-unit-experience',
  'core-unit-promotion',
].filter(
  (name) => !fs.existsSync(path.join(installedIn(name), 'package.json'))
);

if (missing.length > 0) {
  process.stderr.write(
    `the checkout doesn't have ${missing.join(
      ', '
    )}: install a web-renderer that offers Promotions\n`
  );
  process.exit(2);
}

// Real directories, not links: their imports must resolve from the checkout's `node_modules`, so the game has one
//  copy of each engine and UI package.
// Each run's copy is the packages as they are now: a file an earlier run copied that they no longer have is taken
//  out, file by file, or the build would take it.
const filesIn = (directory) =>
  fs.existsSync(directory)
    ? fs
        .readdirSync(directory, { recursive: true, withFileTypes: true })
        .filter((entry) => entry.isFile())
        .map((entry) =>
          path.relative(directory, path.join(entry.parentPath, entry.name))
        )
    : [];

fs.readdirSync(path.join(here, 'packages')).forEach((name) => {
  // A link (the release web-renderer installs) would be written through, into whatever it points at. The link alone
  //  is taken out, never what it points at, and the packages as they are here go in its place.
  const link = (() => {
    try {
      return fs.lstatSync(installedIn(name)).isSymbolicLink();
    } catch {
      return false;
    }
  })();

  if (link) {
    fs.unlinkSync(installedIn(name));
  }

  const source = path.join(here, 'packages', name),
    target = installedIn(name),
    copied = (file) =>
      !file.split(path.sep).includes('tests') &&
      !file.split(path.sep).includes('node_modules'),
    wanted = new Set(filesIn(source).filter(copied));

  filesIn(target)
    .filter((file) => !wanted.has(file))
    .forEach((file) => fs.unlinkSync(path.join(target, file)));

  wanted.forEach((file) => {
    fs.mkdirSync(path.dirname(path.join(target, file)), { recursive: true });
    fs.copyFileSync(path.join(source, file), path.join(target, file));
  });
});

['buildPluginList.js', 'buildTranslationList.js'].forEach((script) =>
  execFileSync(process.execPath, [script], {
    cwd: webRenderer,
    // Their errors reach the log, so a failure says why.
    stdio: ['ignore', 'ignore', 'inherit'],
  })
);

// A UI package imports only what web-renderer's packages export, each as a peer (its own suite, which checks every
//  installed outside UI package).
const packagesCheck = (() => {
  try {
    return execFileSync('npm', ['run', '--silent', 'test:packages'], {
      cwd: webRenderer,
      encoding: 'utf8',
    });
  } catch (error) {
    return (error.stdout || '') + (error.stderr || '');
  }
})();

const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'promotions-')),
  bundle = path.join(directory, 'play.js');

process.stderr.write(`games and saves in ${directory}\n`);

// Beside the installed package, so that the driver's imports resolve from the checkout, as the plugin's do: one copy
//  of each module. `seed.ts` goes with it, as `play.ts` imports it first.
const driver = path.join(installed, '.integration', 'play.ts');

fs.mkdirSync(path.dirname(driver), { recursive: true });
['play.ts', 'seed.ts'].forEach((file) =>
  fs.copyFileSync(
    path.join(__dirname, file),
    path.join(path.dirname(driver), file)
  )
);

// The driver type-checked, as esbuild doesn't (this repository's `tsconfig` covers `packages/` only), with the
//  renderer's TypeScript, where its imports resolve. Only its own files' errors count: the engine's and the renderer's
//  sources are checked where they're built.
const typeErrors = (() => {
  const directory = path.dirname(driver);

  fs.writeFileSync(
    path.join(directory, 'tsconfig.typecheck.json'),
    JSON.stringify({
      compilerOptions: {
        baseUrl: webRenderer,
        esModuleInterop: true,
        lib: ['es2022'],
        module: 'commonjs',
        moduleResolution: 'node',
        noEmit: true,
        paths: { 'web-renderer/*': ['./*'] },
        resolveJsonModule: true,
        skipLibCheck: true,
        strict: true,
        target: 'es2022',
        types: ['node'],
      },
      files: ['play.ts', 'seed.ts'],
    })
  );

  try {
    execFileSync(
      process.execPath,
      [
        require.resolve('typescript/bin/tsc', { paths: [webRenderer] }),
        '-p',
        'tsconfig.typecheck.json',
      ],
      { cwd: directory, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 }
    );

    return [];
  } catch (error) {
    const output = `${error.stdout ?? ''}`,
      // Its own files' errors, and any not in a file (a bad option, a missing type).
      own = output
        .split('\n')
        .filter((line) => /^((play|seed)\.ts\(|error TS)/.test(line));

    // A tsc that found errors only in the engine's or the renderer's sources passes; one that didn't run, or ended
    //  without saying why, doesn't.
    return own.length > 0 || /error TS\d+/.test(output)
      ? own
      : [`tsc didn't run: ${error.message.split('\n')[0]}`];
  }
})();

require(path.join(webRenderer, 'node_modules', 'esbuild')).buildSync({
  entryPoints: [driver],
  bundle: true,
  keepNames: true,
  platform: 'node',
  format: 'cjs',
  target: 'node18',
  outfile: bundle,
  logLevel: 'error',
  alias: { 'web-renderer': webRenderer },
});

const play = (scenario, file, env = {}) => {
  const output = execFileSync(process.execPath, [bundle, scenario, file], {
    cwd: webRenderer,
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
    // A game that hangs fails rather than holding CI for an hour.
    timeout: 15 * 60 * 1000,
    env: { ...process.env, ...env },
  });

  return JSON.parse(output.trim().split('\n').slice(-1)[0]);
};

// PROMOTIONS_SETS, a comma-separated list, plays fewer sets, while working on one.
const SETS = (
    process.env.PROMOTIONS_SETS ?? 'civ1,civ1-enhanced,civ2,civ2-enhanced'
  ).split(','),
  fileOf = (name) => path.join(directory, `${name}.json`),
  played = Object.fromEntries(
    SETS.map((set) => [
      set,
      {
        plain: play('plain', fileOf(`${set}-plain`), { PROMOTIONS_SET: set }),
        bare: play('bare', fileOf(`${set}-bare`), { PROMOTIONS_SET: set }),
        ticked: play('ticked', fileOf(`${set}-ticked`), {
          PROMOTIONS_SET: set,
        }),
      },
    ])
  ),
  [first] = SETS,
  // The first set, and Civ2's if it's played, as its battles draw the most numbers: each played again from its seed.
  replayed = [...new Set([first, ...SETS.filter((set) => set === 'civ2')])],
  again = Object.fromEntries(
    replayed.map((set) => [
      set,
      play('ticked', fileOf(`${set}-again`), { PROMOTIONS_SET: set }),
    ])
  ),
  loads = Object.fromEntries(
    SETS.map((set) => [
      set,
      {
        ticked: play('load', fileOf(`${set}-ticked`), { PROMOTIONS_SET: set }),
        plain: play('load', fileOf(`${set}-plain`), { PROMOTIONS_SET: set }),
        missing: play('load-missing', fileOf(`${set}-ticked`), {
          PROMOTIONS_SET: set,
        }),
        missingPlain: play('load-missing', fileOf(`${set}-plain`), {
          PROMOTIONS_SET: set,
        }),
      },
    ])
  );

const each = (check) => SETS.map((set) => [set, check(played[set], set)]);

// The two kinds of Civ2's sets: the only ones with hit points and healing, and so with Medic and the Heal order.
const civ2 = (set) => set.startsWith('civ2');

// The pair of damaged units forced on: alike until the one healing is whole, which wakes it. Healing is never more
//  than it was (the resting one heals as Civ2 does; the one healing heals with it).
const healChecks = ({ ticked }) => {
  const rows = ticked.ticked.heal,
    alike = rows.every(([healing, resting]) => healing === resting);

  return {
    healed: rows.length > 1 && rows.at(-1)[0] < rows[0][0],
    alike,
    healingAtFirst: rows[0]?.[2] ?? null,
    restingAsleep: ticked.ticked.forced?.restingAsleep ?? null,
    noneLost: rows.every(([, , , lost]) => !lost),
    wokenWhole: ticked.ticked.healWake,
  };
};

const forcedChecks = ({ ticked }) => {
  const forced = ticked.ticked.forced;

  return forced === null
    ? null
    : {
        offered: forced.offered,
        forgedListed: forced.forgedListed,
        forgedTookNothing: forced.afterForged,
        oneTaken: [
          forced.afterChosen.promotions.length,
          forced.afterChosen.levels,
        ],
        upgradeKept: [
          forced.upgrade.type,
          forced.upgrade.xpKept,
          forced.upgrade.promotionsKept,
        ],
      };
};

const all = (report) => report.ticked;

const checks = [
  [
    'the add-on is offered for every set, by the worker and in civ.one’s plugin list',
    each(({ plain }, set) => [
      plain.offered.includes('promotions'),
      plain.offeredFor.includes(set),
      plain.listedFor.includes(set),
    ]),
    SETS.map((set) => [set, [true, true, true]]),
  ],
  [
    'unticked, a game plays as it does where the add-on isn’t installed at all',
    each(({ plain, bare }) => [
      JSON.stringify(plain.players) === JSON.stringify(bare.players),
      plain.plainDigest === bare.plainDigest,
      bare.offered.includes('promotions'),
      bare.present,
    ]),
    SETS.map((set) => [set, [true, true, false, 0]]),
  ],
  [
    'unticked, a game has none of its rules, offers no unit Promote or Heal, and saves no add-on',
    each(({ plain }) => [
      plain.present,
      plain.unticked.offered.length,
      plain.unticked.sampled > 0,
      plain.addOns,
      plain.inManifest,
    ]),
    SETS.map((set) => [set, [0, 0, true, null, null]]),
  ],
  [
    'ticked, its rules are in the game, its save names it and its glue, and nothing draws from Math.random, ticked or not',
    each(({ plain, ticked }, set) => [
      ticked.present > 0,
      ticked.addOns,
      ticked.inManifest !== null,
      ticked.also,
      ticked.mathRandomCalls,
      plain.mathRandomCalls,
    ]),
    SETS.map((set) => [
      set,
      [
        true,
        ['promotions'],
        true,
        [
          civ2(set)
            ? '@civ-clone/promotions-civ2'
            : '@civ-clone/promotions-civ1',
        ],
        0,
        0,
      ],
    ]),
  ],
  [
    'the game names its UI package, for the page to start',
    each(({ ticked }) => ticked.uiPackages),
    SETS.map((set) => [set, ['@civ-clone/ui-promotions']]),
  ],
  [
    'no worker errors',
    each(({ plain, bare, ticked }) => [
      plain.workerErrors,
      bare.workerErrors,
      ticked.workerErrors,
    ]),
    SETS.map((set) => [set, [[], [], []]]),
  ],
  [
    'the same seed plays the same game',
    replayed.map((set) => [
      set,
      again[set].digest,
      again[set].ticked.taken,
      again[set].ticked.battles,
    ]),
    replayed.map((set) => [
      set,
      played[set].ticked.digest,
      played[set].ticked.ticked.taken,
      played[set].ticked.ticked.battles,
    ]),
  ],
  [
    'every game where units were defeated in battle gave experience for it',
    each(({ ticked }) => [
      all(ticked).battles > 0,
      (all(ticked).xpByCause.battle ?? 0) > 0,
    ]).map(([set, [fought, earned]]) => [set, !fought || earned]),
    SETS.map((set) => [set, true]),
  ],
  [
    'in every set, a battle won through the game’s own Attack gives the winner experience',
    each(({ ticked }) => {
      const battle = all(ticked).forced?.battle;

      return typeof battle === 'object' && battle !== null
        ? battle.gained > 0
        : battle ?? 'not forced';
    }),
    SETS.map((set) => [set, true]),
  ],
  [
    'in every set, a unit owed a level is promoted by the computer player that plays its seat, with no moves left',
    each(({ ticked }) => all(ticked).forced?.pupilTook ?? 'not promoted'),
    // Its moves, and the turns since: none of either.
    SETS.map((set) => [set, [0, 0]]),
  ],
  [
    'a unit that wins with its last move is promoted the same turn, its moves still spent',
    each(
      ({ ticked }) =>
        all(ticked).forced?.carriedFailed ??
        all(ticked).forced?.carried?.won ??
        'not won'
    ),
    SETS.map((set) => [
      set,
      {
        moves: 0,
        available: true,
        offered: true,
        chosen: 1,
        movesAfter: 0,
        availableAfter: false,
      },
    ]),
  ],
  [
    'a unit asleep with two levels owed is promoted twice, the second from what’s on offer then, and sleeps on',
    each(({ ticked }) => all(ticked).forced?.carried?.sleeper ?? 'not made'),
    SETS.map((set) => [
      set,
      {
        first: 1,
        second: true,
        both: 2,
        none: [],
        kept: true,
        asleep: true,
      },
    ]),
  ],
  [
    'a forged choice, none, or an order the player’s action doesn’t carry is refused, and changes nothing',
    each(({ ticked }) => all(ticked).forced?.carried?.forged ?? 'not made'),
    SETS.map((set) => [set, [0, false, true]]),
  ],
  [
    'another player’s unit is neither offered nor given a promotion',
    each(({ ticked }) => all(ticked).forced?.carried?.rival ?? 'not made'),
    SETS.map((set) => [set, [true, [], 0]]),
  ],
  [
    'a unit that wins asleep in a rival’s turn is promoted on its player’s, and sleeps on',
    each(
      ({ ticked }) => all(ticked).forced?.carried?.defended ?? 'never attacked'
    ),
    SETS.map((set) => [set, { asleep: [false, true], chosen: 1, kept: true }]),
  ],
  [
    'in every set, Barracks give a unit that can gain experience the experience to its first level, not Veteran',
    each(({ ticked }) => {
      const barracks = all(ticked).forced?.barracks;

      return typeof barracks === 'object' && barracks !== null
        ? [
            barracks.xp > 0,
            barracks.level,
            barracks.veteran,
            barracks.fromBuilding === barracks.xp,
          ]
        : barracks ?? 'not forced';
    }),
    SETS.map((set) => [set, [true, 1, false, true]]),
  ],
  [
    'where units have hit points, the computer player that plays a seat orders a damaged unit resting in its city to Heal',
    each(({ ticked }, set) =>
      civ2(set) ? all(ticked).forced?.patientHealing ?? false : null
    ),
    SETS.map((set) => (civ2(set) ? [set, true] : [set, null])),
  ],
  [
    'no Veteran on a unit that can gain experience, no experience on one that can’t, no level taken twice',
    each(({ ticked }) => [
      all(ticked).veteranOnXp.slice(0, 3),
      all(ticked).xpOnClassless.slice(0, 3),
      all(ticked).levelProblems.slice(0, 3),
    ]),
    SETS.map((set) => [set, [[], [], []]]),
  ],
  [
    'a unit owed a level is offered Promote; forged and stale choices take nothing; one choice takes one level',
    each(forcedChecks),
    SETS.map((set) => [
      set,
      {
        offered: true,
        forgedListed: [],
        forgedTookNothing: { promotions: [], levels: 0 },
        oneTaken: [1, 1],
        upgradeKept: ['Rifleman', true, true],
      },
    ]),
  ],
  [
    'Leonardo’s Workshop, where the set has it, upgrades a promoted unit keeping its experience and promotions',
    each(({ ticked }) => {
      const forced = all(ticked).forced,
        leonardo = forced?.leonardo;

      return forced?.leonardoBuilt !== true
        ? null
        : leonardo === undefined
        ? 'not upgraded'
        : [
            leonardo.type !== 'Warrior',
            leonardo.xp >= leonardo.before.xp,
            JSON.stringify(leonardo.promotions) ===
              JSON.stringify(leonardo.before.promotions),
            leonardo.before.promotions.length,
          ];
    }),
    each(({ ticked }) =>
      all(ticked).forced?.leonardoBuilt === true ? [true, true, true, 1] : null
    ),
  ],
  [
    'Leonardo’s Workshop is in the Civ2 sets (from the Upgrades plugin)',
    SETS.filter(civ2).map(
      (set) => all(played[set].ticked).forced?.leonardoBuilt === true
    ),
    SETS.filter(civ2).map(() => true),
  ],
  [
    'no upgrade loses a unit’s experience or promotions',
    each(({ ticked }) => all(ticked).upgradeLost.slice(0, 3)),
    SETS.map((set) => [set, []]),
  ],
  [
    'Medic and the Heal order only where units have hit points',
    each(({ ticked }) => [
      all(ticked).medicOffered,
      all(ticked).forced?.healOffered ?? false,
    ]),
    SETS.map((set) => [set, [civ2(set), civ2(set)]]),
  ],
  [
    'a unit ordered to heal heals as one asleep beside it does (Civ2’s amounts), and wakes once whole',
    each((report, set) => (civ2(set) ? healChecks(report) : null)),
    SETS.map((set) => [
      set,
      civ2(set)
        ? {
            healed: true,
            alike: true,
            healingAtFirst: true,
            restingAsleep: true,
            noneLost: true,
            wokenWhole: true,
          }
        : null,
    ]),
  ],
  [
    'in a played game a unit on a Medic’s tile heals a step more than one beside it (a step is a tenth of its hit points)',
    each(({ ticked }, set) => {
      if (!civ2(set)) {
        return null;
      }

      const [[a0, b0] = [], [a1, b1] = []] = all(ticked).medic,
        step = Math.trunc(all(ticked).healMaximum / 10);

      return a1 === undefined
        ? 'not placed'
        : !all(ticked).forced.medicChosen.includes('MedicPromotion')
        ? 'no Medic'
        : [a0 === b0, b0 - b1 + step === a0 - a1];
    }),
    SETS.map((set) => [set, civ2(set) ? [true, true] : null]),
  ],
  [
    'a save made with it loads with it, with every unit’s experience and promotions as saved, and plays on',
    SETS.map((set) => [
      set,
      [
        loads[set].ticked.failure,
        loads[set].ticked.digestAtLoad === played[set].ticked.digest,
        loads[set].ticked.turnsPlayed >= 5,
        loads[set].ticked.workerErrors,
      ],
    ]),
    SETS.map((set) => [set, [null, true, true, []]]),
  ],
  [
    'a save made with it is refused without it, saying so',
    SETS.map((set) => [
      set,
      /"promotions" add-on/.test(loads[set].missing.failure ?? '') ||
        loads[set].missing.failure,
    ]),
    SETS.map((set) => [set, true]),
  ],
  [
    'a save made without it is unaffected, with it installed or not',
    SETS.map((set) => [
      set,
      [
        loads[set].plain.failure,
        loads[set].plain.present,
        loads[set].missingPlain.failure,
      ],
    ]),
    SETS.map((set) => [set, [null, 0, null]]),
  ],
  ['the harness type-checks', typeErrors.slice(0, 10), []],
  [
    'whose UI packages import only what the renderer exports, as peers',
    /^PASS packages/m.test(packagesCheck) ||
      packagesCheck.trim().split('\n').slice(-12).join('\n'),
    true,
  ],
];

let failed = 0;

checks.forEach(([label, actual, expected]) => {
  const ok = JSON.stringify(actual) === JSON.stringify(expected);

  failed += ok ? 0 : 1;

  process.stdout.write(
    `${ok ? '  ok  ' : '  FAIL'} ${label}${
      ok
        ? ''
        : `: ${JSON.stringify(actual)} (expected ${JSON.stringify(expected)})`
    }\n`
  );
});

// What each game came to: experience by cause, promotions taken, and the most any unit had.
SETS.forEach((set) => {
  const { ticked } = played[set],
    report = all(ticked);

  process.stdout.write(
    `  ${set}: ${ticked.turns} turns, ${ticked.unitCount} units, ${
      report.battles
    } defeated; experience ${JSON.stringify(report.xpByCause)}; ${Object.values(
      report.taken
    ).reduce((total, count) => total + count, 0)} promotions ${JSON.stringify(
      report.taken
    )} by ${JSON.stringify(report.takenByPlayer)}; most ${
      report.mostXp
    } experience, ${report.mostLevels} levels; ${report.upgraded} upgrades (${
      report.upgradedWithPromotions
    } with promotions) ${JSON.stringify(report.upgradeCauses)}; ${
      report.healOrders
    } Heal orders; heal ${JSON.stringify(report.heal)} of ${
      report.healMaximum
    }; Medic ${JSON.stringify(report.medic)}\n`
  );
});

process.stdout.write(
  `\n${failed === 0 ? 'PASS' : 'FAIL'} promotions in web-renderer (${
    checks.length - failed
  }/${checks.length}, seed ${played[first].ticked.seed})\n`
);
process.exit(failed === 0 ? 0 : 1);
