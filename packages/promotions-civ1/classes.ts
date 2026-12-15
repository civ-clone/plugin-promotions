import {
  AIRCRAFT,
  ClassTable,
  FOOT_ATTACKER,
  FOOT_DEFENDER,
  MOUNTED,
  PromotionClassName,
  SHIP,
  SIEGE,
} from '@civ-clone/promotions/classes';
import {
  Artillery,
  Battleship,
  Bomber,
  Cannon,
  Carrier,
  Catapult,
  Chariot,
  Cruiser,
  Fighter,
  Frigate,
  Horseman,
  Ironclad,
  Knight,
  MechanizedInfantry,
  Musketman,
  Rifleman,
  Sail,
  Spearman,
  Submarine,
  Swordman,
  Tank,
  Trireme,
  Warrior,
} from '@civ-clone/civ1-unit/Units';
import Unit from '@civ-clone/core-unit/Unit';

/**
 * Civilization's units, by the class they take promotions as. Settlers, the Diplomat, the Caravan, the Transport and
 *  the Nuclear missile have none: they take no promotion and gain no experience.
 */
export const civ1Classes: ClassTable = new Map<typeof Unit, PromotionClassName>(
  [
    [Warrior, FOOT_DEFENDER],
    [Spearman, FOOT_DEFENDER],
    [Musketman, FOOT_DEFENDER],
    [Rifleman, FOOT_DEFENDER],
    [MechanizedInfantry, FOOT_DEFENDER],
    [Swordman, FOOT_ATTACKER],
    [Horseman, MOUNTED],
    [Chariot, MOUNTED],
    [Knight, MOUNTED],
    [Tank, MOUNTED],
    [Catapult, SIEGE],
    [Cannon, SIEGE],
    [Artillery, SIEGE],
    [Trireme, SHIP],
    [Sail, SHIP],
    [Frigate, SHIP],
    [Ironclad, SHIP],
    [Cruiser, SHIP],
    [Battleship, SHIP],
    [Submarine, SHIP],
    [Carrier, SHIP],
    [Fighter, AIRCRAFT],
    [Bomber, AIRCRAFT],
  ]
);

export default civ1Classes;
