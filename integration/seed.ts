// Imported first by `play.ts`, before any other module of the game, so every number the game draws comes from one
//  seeded stream: core-random's shared generator is seeded from the clock otherwise, and two runs would differ.
import { instance as rng } from '@civ-clone/core-random';

export const SEED = Number(process.env.PROMOTIONS_SEED ?? 1);

rng.restore(SEED, 0);

// Nothing should draw from `Math.random`: count any that does, so a run that isn't reproducible says why.
let strayCalls = 0;

Math.random = (): number => {
  strayCalls++;

  return rng();
};

export const mathRandomCalls = (): number => strayCalls;
