// The promotions' icons, drawn in code as pixel art, so every pack has them and nothing is taken from any game's art.
//  Each is a badge: a dark disc with a picture of what the promotion is for in gold, and its level as pips beneath.

/** Each promotion's icon by its class name: the picture it shows, and its level (0 for one with no levels). */
export const icons: { [promotion: string]: [Picture, number] } = {};

/** The pictures, 10 pixels square, a row a string: `#` drawn, anything else clear. */
type Picture = readonly string[];

const pictures: { [name: string]: Picture } = {
  // Two crossed swords.
  combat: [
    '#........#',
    '.#......#.',
    '..#....#..',
    '...#..#...',
    '....##....',
    '....##....',
    '...#..#...',
    '.##....##.',
    '.##....##.',
    '#........#',
  ],
  // Hills.
  rough: [
    '..........',
    '..........',
    '...#......',
    '..###.....',
    '.#####.#..',
    '######.##.',
    '#########.',
    '##########',
    '..........',
    '..........',
  ],
  // Grass under an open sky.
  open: [
    '..........',
    '.......##.',
    '.......##.',
    '..........',
    '..........',
    '#..#..#..#',
    '##.##.##.#',
    '##########',
    '..........',
    '..........',
  ],
  // A tower.
  garrison: [
    '#.#.##.#.#',
    '##########',
    '.########.',
    '.###..###.',
    '.###..###.',
    '.########.',
    '.########.',
    '.###..###.',
    '.###..###.',
    '##########',
  ],
  // A ram against a wall.
  assault: [
    '........##',
    '........##',
    '......#.##',
    '.....##.##',
    '#########.',
    '#########.',
    '.....##.##',
    '......#.##',
    '........##',
    '........##',
  ],
  // A pike.
  pike: [
    '....##....',
    '...####...',
    '....##....',
    '....##....',
    '....##....',
    '....##....',
    '....##....',
    '....##....',
    '....##....',
    '....##....',
  ],
  // Running forward.
  mobility: [
    '..........',
    '#...#.....',
    '.#...#....',
    '..#...#...',
    '...#...#..',
    '...#...#..',
    '..#...#...',
    '.#...#....',
    '#...#.....',
    '..........',
  ],
  // An eye.
  sentry: [
    '..........',
    '..........',
    '...####...',
    '.##....##.',
    '#...##...#',
    '#...##...#',
    '.##....##.',
    '...####...',
    '..........',
    '..........',
  ],
  // A cannon's mouth and its shot.
  broadside: [
    '..........',
    '..........',
    '######....',
    '#######.##',
    '#######.##',
    '######....',
    '.#..#.....',
    '.#..#.....',
    '..........',
    '..........',
  ],
  // Wings.
  ace: [
    '..........',
    '..........',
    '#........#',
    '##......##',
    '####..####',
    '.########.',
    '...####...',
    '....##....',
    '..........',
    '..........',
  ],
  // A cross.
  medic: [
    '..........',
    '...####...',
    '...####...',
    '##########',
    '##########',
    '##########',
    '##########',
    '...####...',
    '...####...',
    '..........',
  ],
};

[
  ['CombatIPromotion', 'combat', 1],
  ['CombatIIPromotion', 'combat', 2],
  ['CombatIIIPromotion', 'combat', 3],
  ['RoughGroundIPromotion', 'rough', 1],
  ['RoughGroundIIPromotion', 'rough', 2],
  ['OpenGroundIPromotion', 'open', 1],
  ['OpenGroundIIPromotion', 'open', 2],
  ['GarrisonIPromotion', 'garrison', 1],
  ['GarrisonIIPromotion', 'garrison', 2],
  ['CityAssaultIPromotion', 'assault', 1],
  ['CityAssaultIIPromotion', 'assault', 2],
  ['PikeLinePromotion', 'pike', 0],
  ['MobilityPromotion', 'mobility', 0],
  ['SentryPromotion', 'sentry', 0],
  ['BroadsidePromotion', 'broadside', 0],
  ['AcePromotion', 'ace', 0],
  ['MedicPromotion', 'medic', 0],
].forEach(([promotion, picture, level]) => {
  icons[promotion as string] = [pictures[picture as string], level as number];
});

/** The sprite a promotion's icon is drawn as, by its class name: `promotions/combat_1`. */
export const spriteOf = (promotion: string): string | null => {
  const icon = icons[promotion];

  if (icon === undefined) {
    return null;
  }

  const [picture, level] = icon,
    [name] = Object.entries(pictures).find(([, each]) => each === picture)!;

  return `promotions/${name}${level > 0 ? `_${level}` : ''}`;
};

export const SIZE = 16;

const BADGE = '#1b222c',
  RIM = '#5a4a1e',
  GOLD = '#f2c94c',
  MEDIC = '#3fbf5f';

/** Draws a promotion's icon, `SIZE` pixels square, on a canvas of its own. */
export const drawIcon = (promotion: string): HTMLCanvasElement => {
  const canvas = document.createElement('canvas'),
    context = canvas.getContext('2d')!,
    [picture, level] = icons[promotion];

  canvas.width = SIZE;
  canvas.height = SIZE;

  // The badge: a disc, its rim a shade of the gold.
  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      const distance = Math.hypot(x + 0.5 - SIZE / 2, y + 0.5 - SIZE / 2);

      if (distance <= SIZE / 2) {
        context.fillStyle = distance > SIZE / 2 - 1 ? RIM : BADGE;
        context.fillRect(x, y, 1, 1);
      }
    }
  }

  context.fillStyle = picture === pictures.medic ? MEDIC : GOLD;

  // The picture, centred, a little high where there are pips beneath it.
  const top = level > 0 ? 2 : 3;

  picture.forEach((row, y) =>
    [...row].forEach((pixel, x) => {
      if (pixel === '#') {
        context.fillRect(3 + x, top + y, 1, 1);
      }
    })
  );

  // Its level, as pips along the bottom.
  context.fillStyle = GOLD;

  for (let pip = 0; pip < level; pip++) {
    context.fillRect(SIZE / 2 - level + pip * 2, 13, 1, 1);
  }

  return canvas;
};

/** The order mark the Promote order's button carries, and the map's mark for a unit with a promotion to choose: a chevron. */
export const promoteMark = {
  colours: { K: BADGE, G: GOLD },
  small: ['...K....', '..KGK...', '.KGKGK..', 'KGK.KGK.', 'GK...KG.'],
  large: [
    '.....KK.....',
    '....KGGK....',
    '...KGGGGK...',
    '..KGGKKGGK..',
    '.KGGK..KGGK.',
    'KGGK....KGGK',
    'GGK......KGG',
    'GK........KG',
  ],
};

/** Draws the chevron in a box one unit across, from its top left, as the 3D map's style draws its icons. */
export const drawChevron = (context: CanvasRenderingContext2D): void => {
  context.save();
  context.lineJoin = 'miter';
  context.lineCap = 'square';
  context.strokeStyle = BADGE;
  context.lineWidth = 0.34;
  context.beginPath();
  context.moveTo(0.15, 0.75);
  context.lineTo(0.5, 0.35);
  context.lineTo(0.85, 0.75);
  context.stroke();
  context.strokeStyle = GOLD;
  context.lineWidth = 0.2;
  context.stroke();
  context.restore();
};

/** Draws the chevron on the 2D map, into the corner of a unit's tile it's given. */
export const drawMapChevron = (
  context: CanvasRenderingContext2D,
  { x, y, size }: { x: number; y: number; size: number }
): void => {
  context.save();
  context.translate(x, y);
  context.scale(size, size);
  drawChevron(context);
  context.restore();
};
