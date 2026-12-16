import ChoiceWindow, {
  ChoiceIcon,
  ChoiceRow,
} from '@civ-clone/ui-component-choice-window/ChoiceWindow';
import { GlyphName, glyph } from '@civ-clone/ui-platform/lib/glyphs';
import civilopediaKinds from '@civ-clone/ui-reports/components/lib/civilopediaKinds';
import {
  drawChevron,
  drawIcon,
  drawMapChevron,
  icons,
  SIZE,
  promoteMark,
  spriteOf,
} from './icons';
import {
  orderMarks,
  unitActionIcons,
} from '@civ-clone/ui-assets/lib/unitActionIcon';
import {
  UnitActionPromptContext,
  unitActionPrompts,
} from '@civ-clone/ui-hud/lib/unitActionPrompts';
import Action from '@civ-clone/ui-hud/components/Actions/Action';
import { GameScope } from '@civ-clone/ui-platform/lib/registry';
import MapPortal from '@civ-clone/ui-map/MapPortal';
import { PlayerAction, Unit } from '@civ-clone/ui-protocol/types';
import Transport from '@civ-clone/ui-client/Transport';
import { registerPlayerAction } from '@civ-clone/ui-hud/components/Actions';
import { s } from '@dom111/element';
import { UnitDetailIcon } from '@civ-clone/ui-client/lib/unitDetailRows';
import { openCarriedOrder } from '@civ-clone/ui-hud/lib/carriedOrder';
import { keyTaken } from '@civ-clone/ui-client/lib/gameKeys';
import { pluginArt } from '@civ-clone/ui-assets/lib/pluginArt';
import { promotionsOf } from '@civ-clone/ui-client/lib/promotions';
import { t } from 'i18next';
import { unitActionKeys } from '@civ-clone/ui-client/lib/unitActionKeys';
import { unitDetailRows } from '@civ-clone/ui-client/lib/unitDetailRows';
import { effectValues } from './values';
import { unitMarks } from '@civ-clone/ui-client/lib/unitMarks';

/** A unit's experience, as base-unit-experience sends it to the unit's own player, and to no one else. */
type Experience = {
  xp: number;
  next: number | null;
  levels: number;
  owed: number;
};

// What a unit's next level not yet reached needs (`nextLevelExperience`, the add-on's): past `next` while a level is
//  owed. `null` where it isn't sent.
const nextLevelOf = (unit: object): number | null => {
  const next = (unit as { nextLevelExperience?: unknown }).nextLevelExperience;

  return typeof next === 'number' ? next : null;
};

const experienceOf = (unit: object): Experience | null => {
  const experience = (unit as { experience?: unknown }).experience;

  return typeof experience === 'object' &&
    experience !== null &&
    typeof (experience as Experience).xp === 'number'
    ? (experience as Experience)
    : null;
};

/** A promotion's name, by its class name. */
export const promotionName = (promotion: string): string =>
  t(`Civilopedia.name.${promotion}`, { defaultValue: promotion });

// The packs whose art the icons are drawn for: every one, as they're drawn in code.
const packs = ['civ1-pixelart', 'hex-pixelart', 'iso-pixelart', 'civ1'];

// The key for the Promote order: `v`, or the first of these nothing else answers.
const promoteKey = (): string | null =>
  ['v', 'V', 'j'].find((key) => keyTaken(key, 'unit order') === null) ?? null;

// What each promotion's figure on its row shows: the stats it changes, as the unit's card draws them.
const effectGlyphs: { [promotion: string]: GlyphName[] } = {
  CombatIPromotion: ['stat-attack', 'stat-defence'],
  CombatIIPromotion: ['stat-attack', 'stat-defence'],
  CombatIIIPromotion: ['stat-attack', 'stat-defence'],
  RoughGroundIPromotion: ['stat-defence'],
  RoughGroundIIPromotion: ['stat-defence'],
  OpenGroundIPromotion: ['stat-attack'],
  OpenGroundIIPromotion: ['stat-attack'],
  GarrisonIPromotion: ['stat-defence'],
  GarrisonIIPromotion: ['stat-defence'],
  CityAssaultIPromotion: ['stat-attack'],
  CityAssaultIIPromotion: ['stat-attack'],
  PikeLinePromotion: ['stat-defence'],
  MobilityPromotion: ['stat-moves'],
  SentryPromotion: ['stat-visibility'],
  BroadsidePromotion: ['stat-attack'],
  AcePromotion: ['stat-attack'],
  MedicPromotion: ['stat-hit-points'],
};

/**
 * What a promotion does, as its row's icons: the stats it changes and by how much ("+10%"), with what it does in words
 *  (`Promotions.effect.<promotion>`) as their tooltip, for a screen reader, and beside them while the row is chosen.
 */
export const effectIcons = (promotion: string): ChoiceIcon[] => {
  const words = t(`Promotions.effect.${promotion}`, {
      defaultValue: '',
      ...effectValues[promotion],
    }),
    { percent, count } = effectValues[promotion] ?? {},
    figure =
      percent !== undefined
        ? `+${percent}%`
        : count !== undefined
        ? `+${count}`
        : '';

  if (words === '') {
    return [];
  }

  return [
    {
      icon: () => {
        const icon = document.createElement('span');

        icon.className = 'promotions-effect';
        icon.innerHTML = (effectGlyphs[promotion] ?? []).map(glyph).join('');
        icon.append(figure);

        return icon;
      },
      label: words,
    },
  ];
};

// The units whose choice is on its way to the worker, by id.
const answering = new Set<string>();

/**
 * The Promote order's window: the promotions on offer, each with its icon and what it does in icons, and the one
 *  chosen sent with the order. Closing it leaves the unit as it was, to choose later. Once the choice is answered, it
 *  opens again while the unit is still owed a level with something on offer (a second level earned at once), from what
 *  it's offered now, which never has the promotion just taken.
 */
export const promotePrompt = (
  context: UnitActionPromptContext,
  taken: string | null = null
): void => {
  const { action, perform } = context,
    unitId = context.unit.id,
    targets = (action.targets ?? []).filter(
      (target): target is string =>
        typeof target === 'string' && target !== taken
    );

  // Nor while a choice for the unit is on its way: its answer opens the window again, from what's on offer then.
  if (targets.length === 0 || answering.has(unitId)) {
    return;
  }

  const rows: ChoiceRow[] = targets.map((promotion) => ({
    value: promotion,
    label: promotionName(promotion),
    sprite: () => (icons[promotion] === undefined ? null : drawIcon(promotion)),
    icons: effectIcons(promotion),
    primary: t('Promotions.choose', { promotion: promotionName(promotion) }),
  }));

  new ChoiceWindow(
    t('Promotions.title'),
    rows,
    // Without its `targets`, which would have the renderer ask again for a target from them (`chooseTarget`): the
    //  worker checks the choice against what it offers, whatever the page sends.
    (choice: string): void => {
      answering.add(unitId);

      Promise.resolve(
        perform({ ...action, choice, targets: [] } as typeof action)
      )
        .then((actions) => {
          answering.delete(unitId);

          const again = (actions ?? []).find(
            (offered) => offered._ === 'PromoteUnit'
          );

          if (again !== undefined) {
            promotePrompt(
              { ...context, action: again, actionsOnTile: actions! },
              choice
            );
          }
        })
        .catch((error) => {
          answering.delete(unitId);
          console.error("PromoteUnit's window failed to open again:", error);
        });
    },
    { autoChooseSingle: false, canClose: true, classes: ['promotions'] }
  );
};

/**
 * The add-on's `PromotionAvailable`, while one of the player's units has a promotion it can take now: an orb beside
 *  choosing research and the rest, and an item in the Next Turn button's queue. Opening it opens that unit's Promote
 *  window, with moves left or none, and leaves the unit as it was: asleep or fortified, say, and no more the active unit
 *  than before. The engine offers one for each such unit: the Next Turn button leads to each in turn. Never mandatory,
 *  so the turn can be ended with it there: opened, it leaves the queue for the rest of the turn, whether a promotion was
 *  chosen or not. The turn doesn't end by itself on one earned since the player last ended one, though
 *  (`holdsAutoEndTurn`), or their last move could never be the one that earned it.
 */
export class PromotionAvailableAction extends Action {
  #portal: MapPortal;

  constructor(action: PlayerAction, portal: MapPortal, transport: Transport) {
    super(action, transport);

    this.#portal = portal;
  }

  override build(): void {
    // Drawn for the screen's pixels, at an icon's size.
    const size =
        SIZE * Math.max(1, Math.ceil(globalThis.devicePixelRatio ?? 1)),
      button = s(
        `<button class="btn-bare notice" title="${t(
          'Actions.PromotionAvailable.title'
        )}"><canvas width="${size}" height="${size}" style="width: ${SIZE}px; height: ${SIZE}px"></canvas></button>`
      ),
      canvas = button.querySelector('canvas')!,
      context = canvas.getContext('2d');

    if (context !== null) {
      context.scale(size, size);
      drawChevron(context);
    }

    this.append(button);
  }

  override activate(): void {
    openCarriedOrder(this.value() as Unit, 'PromoteUnit', {
      portal: this.#portal,
      transport: this.transport(),
    }).catch((error) =>
      console.error("PromoteUnit's window failed to open:", error)
    );

    // Not `complete()`: the orb stays while the unit can still take a promotion (its window closed unanswered, say), and
    //  goes once the engine stops offering it.
  }
}

/**
 * Promotions' page part, in a game that has the add-on:
 *  - the Promote order, on `v`, with a chevron over the unit on its button, opens a window to choose a promotion from;
 *  - a unit's details say its experience ("Experience 7 / 10") and show its promotions' icons;
 *  - a unit of the player's own with a promotion to choose is marked on the map with a chevron (no one else is sent
 *    its experience, so no one else sees it);
 *  - while one can take a promotion now, an orb and a Next Turn item lead to it (`PromotionAvailableAction`);
 *  - each promotion's icon, a badge drawn in code, is in every pack.
 * Everything is registered through `scope`, so it goes when the game is left.
 */
export default (scope: GameScope): void => {
  const key = promoteKey();

  if (key !== null) {
    scope.register(unitActionKeys, 'PromoteUnit', { key });
  }

  // After the units awaiting orders, before the cities in disorder; among the orbs, before them too.
  registerPlayerAction(scope, 'PromotionAvailable', {
    panel: 'primary',
    priority: 20,
    queue: 45,
    leavesQueueOnceOpened: true,
    // By the levels owed: one kept for later and another won since is worth waiting for again.
    holdsAutoEndTurn: ({ value }) => experienceOf(value as Unit)?.owed ?? 1,
    component: (action, { portal, transport }) =>
      new PromotionAvailableAction(action, portal, transport),
  });
  scope.register(unitActionPrompts, 'PromoteUnit', {
    prompt: (context) => promotePrompt(context),
  });
  // Promotions' pages in the Civilopedia, under their own heading after the units'.
  scope.register(civilopediaKinds, 'promotion', {
    order: 55,
    name: promotionName,
  });
  scope.register(orderMarks, 'promote', {
    ...promoteMark,
    drawn: { version: 'promotions-1', draw: drawChevron },
  });
  scope.register(unitActionIcons, 'PromoteUnit', ({ unit }) => [
    { type: 'unit', unit, fortified: false, status: '' },
    { type: 'mark', mark: 'promote' },
  ]);

  scope.register(pluginArt, 'promotions-icons', {
    packs,
    sprites: Object.fromEntries(
      Object.keys(icons).map((promotion) => [
        spriteOf(promotion)!,
        () => Promise.resolve(drawIcon(promotion)),
      ])
    ),
  });

  scope.register(unitDetailRows, 'promotions-experience', {
    order: 20,
    row: (unit) => {
      const experience = experienceOf(unit);

      if (experience === null) {
        return null;
      }

      // Over the next level it hasn't reached: with levels owed, the next level to take is one it has passed ("8 / 5").
      const next = experience.owed > 0 ? nextLevelOf(unit) : experience.next;

      return {
        label: t('Promotions.experience'),
        value:
          next === null
            ? String(experience.xp)
            : t('Promotions.experienceOf', { xp: experience.xp, next }),
      };
    },
  });

  scope.register(unitDetailRows, 'promotions-list', {
    order: 21,
    row: (unit) => {
      const shown: UnitDetailIcon[] = promotionsOf(unit)
        .map(({ _ }) => _)
        .filter((promotion) => icons[promotion] !== undefined)
        .map((promotion) => ({
          sprite: spriteOf(promotion)!,
          label: promotionName(promotion),
          // In art without the icons: a letter for the line, with its level where it has levels ("C1"), each line's
          //  letter its own (Combat and City assault share a first letter).
          initial: t(`Promotions.initial.${promotion}`, {
            defaultValue: Array.from(promotionName(promotion))[0] ?? '?',
          }),
        }));

      return shown.length === 0
        ? null
        : { label: t('Promotions.promotions'), value: shown };
    },
  });

  // Only while there's something on offer for a level owed (`promotable`, the add-on's): a unit owed a level with
  //  nothing left it can take isn't marked.
  scope.register(unitMarks, 'promotions-ready', {
    order: 10,
    reads: ['promotable'],
    mark: (unit) =>
      unit.promotable === true ? { text: '⌃', draw: drawMapChevron } : null,
  });
};
