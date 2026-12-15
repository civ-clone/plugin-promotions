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

const names: { [promotion: string]: [string, string] } = {
  CombatIPromotion: ['Combat I', '+10% strength'],
  CombatIIPromotion: ['Combat II', '+10% more strength'],
  CombatIIIPromotion: ['Combat III', '+10% more strength'],
  RoughGroundIPromotion: [
    'Rough ground I',
    '+20% defence on hills, mountains, forest, jungle and swamp',
  ],
  RoughGroundIIPromotion: ['Rough ground II', '+20% more defence there'],
  OpenGroundIPromotion: [
    'Open ground I',
    '+20% attack onto grassland, plains, desert and tundra',
  ],
  OpenGroundIIPromotion: ['Open ground II', '+20% more attack there'],
  GarrisonIPromotion: ['Garrison I', '+20% defence in a city'],
  GarrisonIIPromotion: ['Garrison II', '+20% more defence in a city'],
  CityAssaultIPromotion: ['City assault I', '+20% attack against a city'],
  CityAssaultIIPromotion: [
    'City assault II',
    '+20% more attack against a city',
  ],
  PikeLinePromotion: ['Pike line', '+50% defence against mounted units'],
  MobilityPromotion: ['Mobility', '+1 move'],
  SentryPromotion: ['Sentry', 'Sees a tile further'],
  BroadsidePromotion: ['Broadside', '+20% attack against ships'],
  AcePromotion: ['Ace', '+20% attack against aircraft'],
  MedicPromotion: ['Medic', 'Units on its tile heal faster'],
};

i18next.addResources('en', 'default', {
  'Promotions.title': 'Choose a promotion',
  'Promotions.choose': 'Take {{promotion}}',
  'Promotions.experience': 'Experience',
  'Promotions.experienceOf': '{{xp}} / {{next}}',
  'Promotions.promotions': 'Promotions',
  ...Object.fromEntries(
    Object.entries(names).flatMap(([promotion, [name, effect]]) => [
      [`Civilopedia.name.${promotion}`, name],
      [`Promotions.effect.${promotion}`, effect],
    ])
  ),
  // What the web-renderer has no words for of the add-on's promotions, on their own pages: a strength against a class of
  //  unit, and sight.
  'Civilopedia.effect.promotion.promotion_strength_mounted_base':
    '+{{percent}}% {{yield}} against mounted units',
  'Civilopedia.effect.promotion.promotion_strength_ship_base':
    '+{{percent}}% {{yield}} against ships',
  'Civilopedia.effect.promotion.promotion_strength_aircraft_base':
    '+{{percent}}% {{yield}} against aircraft',
  'Civilopedia.effect.promotion.unit_visibility_one':
    'Sees {{count}} tile further',
  'Civilopedia.effect.promotion.unit_visibility_other':
    'Sees {{count}} tiles further',
  // Said in the wording above, so not again as the renderer's own clause.
  'Civilopedia.effect.clause.against_promotion_strength': '',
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
  'Promotions.ready.title': 'Promotion',
  'Promotions.ready.body':
    'Our $t({{unit._}}.name, { "defaultValue": "{{unit._}}", "ns": "unit" }) has earned a promotion. Choose it with the Promote order.',
});
