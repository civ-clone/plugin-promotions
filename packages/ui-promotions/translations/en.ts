import i18next from 'i18next';

i18next.addResources('en', 'addon', {
  'promotions.name': 'Promotions',
  'promotions.description':
    'Units earn experience in battle and, at each level, choose a promotion: Combat, Garrison, Rough ground and more. Barracks and the like give experience instead of veterans. Where units heal, they can be ordered to, and a Medic heals the units on its tile faster.',
});

i18next.addResources('en', 'unit', {
  'Action.PromoteUnit.name': 'Promote',
  'Action.PromoteUnit.label': 'Promote',
});

// Each promotion's name, what its icon falls back to in art without it, and what it does in a line, the numbers filled
//  in from the add-on's own (`effectValues`). The fallback is a letter for its line, its own in the set (City assault's
//  A for assault, Ace's F for fighter, Medic's H for healing), and the level where the line has levels.
const names: { [promotion: string]: [string, string, string] } = {
  CombatIPromotion: ['Combat I', 'C1', '+{{percent}}% strength'],
  CombatIIPromotion: ['Combat II', 'C2', '+{{percent}}% more strength'],
  CombatIIIPromotion: ['Combat III', 'C3', '+{{percent}}% more strength'],
  RoughGroundIPromotion: [
    'Rough ground I',
    'R1',
    '+{{percent}}% defense on hills, mountains, forest, jungle and swamp',
  ],
  RoughGroundIIPromotion: [
    'Rough ground II',
    'R2',
    '+{{percent}}% more defense there',
  ],
  OpenGroundIPromotion: [
    'Open ground I',
    'O1',
    '+{{percent}}% attack onto grassland, plains, desert and tundra',
  ],
  OpenGroundIIPromotion: [
    'Open ground II',
    'O2',
    '+{{percent}}% more attack there',
  ],
  GarrisonIPromotion: ['Garrison I', 'G1', '+{{percent}}% defense in a city'],
  GarrisonIIPromotion: [
    'Garrison II',
    'G2',
    '+{{percent}}% more defense in a city',
  ],
  CityAssaultIPromotion: [
    'City assault I',
    'A1',
    '+{{percent}}% attack against a city',
  ],
  CityAssaultIIPromotion: [
    'City assault II',
    'A2',
    '+{{percent}}% more attack against a city',
  ],
  PikeLinePromotion: [
    'Pike line',
    'P',
    '+{{percent}}% defense against mounted units',
  ],
  MobilityPromotion: ['Mobility', 'M', '+{{count}} move'],
  SentryPromotion: ['Sentry', 'S', 'Sees {{count}} tile further'],
  BroadsidePromotion: ['Broadside', 'B', '+{{percent}}% attack against ships'],
  AcePromotion: ['Ace', 'F', '+{{percent}}% attack against aircraft'],
  MedicPromotion: ['Medic', 'H', 'Units on its tile heal faster'],
};

i18next.addResources('en', 'default', {
  'Promotions.title': 'Choose a promotion',
  'Actions.PromotionAvailable.title': 'Choose a promotion',
  'Promotions.choose': 'Take {{promotion}}',
  'Promotions.experience': 'Experience',
  'Promotions.experienceOf': '{{xp}} / {{next}}',
  // Mobility's and Sentry's lines, said with their counts.
  'Promotions.effect.MobilityPromotion_other': '+{{count}} moves',
  'Promotions.effect.SentryPromotion_other': 'Sees {{count}} tiles further',
  'Promotions.promotions': 'Promotions',
  ...Object.fromEntries(
    Object.entries(names).flatMap(([promotion, [name, initial, effect]]) => [
      [`Civilopedia.name.${promotion}`, name],
      [`Promotions.initial.${promotion}`, initial],
      [`Promotions.effect.${promotion}`, effect],
    ])
  ),
  // What the web-renderer has no words for of the add-on's promotions, on their own pages: a strength against a class of
  //  unit, and a flat yield (Sentry's sight).
  // Their classes are said as the add-on's `versus`, which the renderer has no clause for, so only here.
  'Civilopedia.effect.promotion.promotion_strength_mounted_base':
    '+{{percent}}% {{yield}} against mounted units',
  'Civilopedia.effect.promotion.promotion_strength_ship_base':
    '+{{percent}}% {{yield}} against ships',
  'Civilopedia.effect.promotion.promotion_strength_aircraft_base':
    '+{{percent}}% {{yield}} against aircraft',
  'Civilopedia.effect.promotion.promotion_yield_flat': '+{{count}} {{yield}}',
  'Civilopedia.class.Visibility': 'Sight',
  'Civilopedia.section.promotion': 'Promotions',
  'Civilopedia.kind.promotion': 'Promotion',
  'Civilopedia.name.PromoteUnit': 'Experience',
  'Civilopedia.text.PromoteUnit':
    'A unit that fights earns experience from each battle it wins: more for beating a stronger unit, though fighting barbarians never takes it past {{barbarians}}. Its levels come at {{levels}} experience and so on, and at each it chooses a promotion with the Promote order, from those its kind of unit can take and has the promotions before it for. Settlers, Diplomats, Caravans and the like earn none.',
  'Civilopedia.name.Veteran': 'Veteran',
  'Civilopedia.text.Veteran':
    'With Promotions, a unit that can earn experience is never made a veteran: what would have made it one (Barracks, say) gives it the experience to its next level instead, and a battle won gives it experience. A unit that earns none is still made a veteran as before.',
});

i18next.addResources('en', 'notification', {
  // Named for the unit: each unit owed one has a notice of its own, which opens its window.
  'Promotions.ready.title':
    'Promotion: $t({{unit._}}.name, { "defaultValue": "{{unit._}}", "ns": "unit" })',
  'Promotions.ready.body':
    'Our $t({{unit._}}.name, { "defaultValue": "{{unit._}}", "ns": "unit" }) has earned a promotion. Choose it with the Promote order.',
});

// Each promotion's name where the renderer names a unit's improvements, `Improvement.<class>.name` in `unit`: the active
//  unit's card and the stack window say a lone promotion by it ("Spearman (Combat I)").
i18next.addResources(
  'en',
  'unit',
  Object.fromEntries(
    Object.entries(names).map(([promotion, [name]]) => [
      `Improvement.${promotion}.name`,
      name,
    ])
  )
);
