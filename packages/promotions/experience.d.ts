import { BattleStrengths } from '@civ-clone/base-unit-experience/experienceRules';
import BattleExperience from '@civ-clone/base-unit-experience/Rules/BattleExperience';
import Defeated from '@civ-clone/core-unit/Rules/Defeated';
import ExperienceCap from '@civ-clone/base-unit-experience/Rules/ExperienceCap';
import { ExperienceGame } from '@civ-clone/base-unit-experience/experience';
import LevelThreshold from '@civ-clone/base-unit-experience/Rules/LevelThreshold';
/** The id of the `Defeated` rule giving a battle's winner its experience (`battleExperience`). */
export declare const BATTLE_EXPERIENCE_RULE =
  'promotions:unit/defeated/experience';
/** The id of the `BattleExperience` rule, Civilization IV's numbers (`battleExperience`). */
export declare const STRENGTH_EXPERIENCE_RULE =
  'promotions:unit/battle-experience/strength';
/**
 * The experience levels need, Civilization IV's (level n at n² + 1: 2, 5, 10, 17, 26), and its cap on what's learnt
 *  from barbarians (10). Registered by the add-on, in every set.
 */
export declare const experienceNumberRules: () => (
  | ExperienceCap
  | LevelThreshold
)[];
/** Where a set's battles give experience. */
export interface BattleExperienceOptions {
  /**
   * The id of the set's `Defeated` rule that destroys the loser: the add-on's rule runs straight before it, so it reads
   *  both units. Without, `High`.
   */
  before?: string;
  /** The strengths battles are fought at: base-unit-experience's `attackStrengths` by default. */
  strengths?: BattleStrengths;
}
/**
 * A battle's winner gains experience, Civilization IV's way (a winning attacker `clamp(round(4 × D / A), 1, 10)`, a
 *  winning defender `clamp(round(2 × A / D), 1, 10)`, at the strengths fought at), from a `Defeated` rule placed before
 *  the set's own that destroys the loser. A set's glue registers these, as only it knows that rule and how its battles
 *  are fought.
 */
export declare const battleExperience: (
  game: ExperienceGame,
  { before, strengths }?: BattleExperienceOptions
) => (BattleExperience | Defeated)[];
