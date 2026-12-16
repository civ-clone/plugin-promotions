# plugin-promotions

Unit experience and chosen promotions, as a [civ-clone](https://github.com/civ-clone) add-on: units earn experience in
battle and, at each level, are offered a promotion to choose. Ticked in a new game in civ.one, for any rule set; a game
it isn't ticked in plays as it always has.

## Packages

- **`@civ-clone/promotions`**: the add-on. Its promotions (Combat I to III, Rough ground I and II, Open ground I and II,
  Garrison I and II, City assault I and II, Pike line, Mobility, Sentry, Broadside, Ace and, where units have hit points
  and heal, Medic), which unit classes may take each and what each needs first, the experience a unit earns (Civ4's
  shape: levels at 2, 5, 10, 17, 26 experience, a barbarian worth at most 10), the Promote order, the Heal order where
  units heal, the computer players' choices, and `PromotionAvailable`, a player action (never mandatory, so computer
  players aren't offered it) while one of a player's units can take a promotion now.
- **`@civ-clone/promotions-civ1`** and **`@civ-clone/promotions-civ2`**: what the add-on needs of each game, loaded only
  with that game's units: the class of each unit type, where battle experience comes among its rules, and, for Civ2,
  its healing, its own chance of a veteran after a win, and Sun Tzu's War Academy.
- **`@civ-clone/ui-promotions`**: its part of the renderer: the Promote order on V and its window (what each promotion
  does as icons, the words in their tooltips; it opens again while a level is still owed), a unit's experience and its
  promotions' icons in its details, a chevron on the map over a unit of yours with a promotion to choose, a notice
  for each unit that has one, which opens its window, a button beside choosing research while one of your units can
  take a promotion now, which leads to each in turn, and the Civilopedia's pages, under
  their own heading after the units'. A unit's experience is sent only to its own player; its promotions, Veteran among
  them, to everyone who sees it. The icons and the chevron are drawn in code. It needs the renderer's seams from
  civ-clone/web-renderer#2079, #2080, #2081, #2082, #2086, #2090 and #2103.

A promotion can be taken whenever a level is owed: a unit that wins with its last move can be promoted the same turn, and
one asleep or fortified stays so. With the turn set to end by itself, it waits for a promotion earned since the player
last ended one, until it's taken or End turn is pressed. One kept from an earlier turn, or already there when a game is
loaded, doesn't hold it.

## Veteran

A unit that can gain experience earns it in place of the Veteran it would have been given: one built where Barracks
make veterans starts with the experience to its first level, and a win gives experience rather than a chance of
Veteran. In Civ2 Sun Tzu's War Academy doubles the experience its owner's units earn in battle.

A unit that can't gain experience (Settlers and Engineers, Diplomats and Spies, Caravans and Freight, Explorers,
transports, missiles) keeps whatever Veteran the game
gives it, as before.

## Playing it in web-renderer

`npm run build`, then `node integration/run.js <web-renderer checkout>` plays each of civ1, civ1-enhanced, civ2 and
civ2-enhanced with the add-on and without, from a seed, saves and loads each game, and checks what's described above.
The checkout must be installed with a web-renderer that offers the add-on.

## Licence

MIT.
