import ChoiceWindow, {
  ChoiceRow,
} from '@civ-clone/ui-component-choice-window/ChoiceWindow';
import {
  drawChevron,
  drawIcon,
  drawMapChevron,
  icons,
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
import { GameScope } from '@civ-clone/ui-platform/lib/registry';
import { UnitDetailIcon } from '@civ-clone/ui-client/lib/unitDetailRows';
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

/**
 * The Promote order's window: the promotions on offer, each with its icon and what it does, and the one chosen sent with
 *  the order. Closing it leaves the unit as it was, to choose later.
 */
export const promotePrompt = ({
  action,
  perform,
}: UnitActionPromptContext): void => {
  const targets = (action.targets ?? []).filter(
    (target): target is string => typeof target === 'string'
  );

  if (targets.length === 0) {
    return;
  }

  const rows: ChoiceRow[] = targets.map((promotion) => ({
    value: promotion,
    label: promotionName(promotion),
    sprite: () => (icons[promotion] === undefined ? null : drawIcon(promotion)),
    meta:
      t(`Promotions.effect.${promotion}`, {
        defaultValue: '',
        ...effectValues[promotion],
      }) || null,
    primary: t('Promotions.choose', { promotion: promotionName(promotion) }),
  }));

  new ChoiceWindow(
    t('Promotions.title'),
    rows,
    // Without its `targets`, which would have the renderer ask again for a target from them (`chooseTarget`): the
    //  worker checks the choice against what it offers, whatever the page sends.
    (choice: string): void =>
      perform({ ...action, choice, targets: [] } as typeof action),
    { autoChooseSingle: false, canClose: true, classes: ['promotions'] }
  );
};

/**
 * Promotions' page part, in a game that has the add-on:
 *  - the Promote order, on `v`, with a chevron over the unit on its button, opens a window to choose a promotion from;
 *  - a unit's details say its experience ("Experience 7 / 10") and show its promotions' icons;
 *  - a unit of the player's own with a promotion to choose is marked on the map with a chevron (no one else is sent
 *    its experience, so no one else sees it);
 *  - each promotion's icon, a badge drawn in code, is in every pack.
 * Everything is registered through `scope`, so it goes when the game is left.
 */
export default (scope: GameScope): void => {
  const key = promoteKey();

  if (key !== null) {
    scope.register(unitActionKeys, 'PromoteUnit', { key });
  }

  scope.register(unitActionPrompts, 'PromoteUnit', { prompt: promotePrompt });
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

      return experience === null
        ? null
        : {
            label: t('Promotions.experience'),
            value:
              experience.next === null
                ? String(experience.xp)
                : t('Promotions.experienceOf', {
                    xp: experience.xp,
                    next: experience.next,
                  }),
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
          // In art without the icons, rather than the name's first letter, which Combat and City assault share.
          initial: t(`Promotions.initial.${promotion}`, {
            defaultValue: promotionName(promotion).slice(0, 2),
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
      (unit as { promotable?: unknown }).promotable === true
        ? { text: '⌃', draw: drawMapChevron }
        : null,
  });
};
