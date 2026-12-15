import {
  ACE_SHARE,
  BROADSIDE_SHARE,
  CITY_ASSAULT_SHARE,
  COMBAT_SHARE,
  GARRISON_SHARE,
  MOBILITY_MOVES,
  PIKE_LINE_SHARE,
  SENTRY_SIGHT,
  TERRAIN_SHARE,
} from '@civ-clone/promotions/numbers';

const percent = (share: number): { percent: number } => ({
  percent: Math.round(share * 100),
});

/**
 * The numbers each promotion's line in the choice window says (`Promotions.effect.<promotion>`), from the add-on's
 *  own, so the words can't drift from what it does.
 */
export const effectValues: {
  [promotion: string]: { percent?: number; count?: number };
} = {
  CombatIPromotion: percent(COMBAT_SHARE),
  CombatIIPromotion: percent(COMBAT_SHARE),
  CombatIIIPromotion: percent(COMBAT_SHARE),
  RoughGroundIPromotion: percent(TERRAIN_SHARE),
  RoughGroundIIPromotion: percent(TERRAIN_SHARE),
  OpenGroundIPromotion: percent(TERRAIN_SHARE),
  OpenGroundIIPromotion: percent(TERRAIN_SHARE),
  GarrisonIPromotion: percent(GARRISON_SHARE),
  GarrisonIIPromotion: percent(GARRISON_SHARE),
  CityAssaultIPromotion: percent(CITY_ASSAULT_SHARE),
  CityAssaultIIPromotion: percent(CITY_ASSAULT_SHARE),
  PikeLinePromotion: percent(PIKE_LINE_SHARE),
  MobilityPromotion: { count: MOBILITY_MOVES },
  SentryPromotion: { count: SENTRY_SIGHT },
  BroadsidePromotion: percent(BROADSIDE_SHARE),
  AcePromotion: percent(ACE_SHARE),
};

export default effectValues;
