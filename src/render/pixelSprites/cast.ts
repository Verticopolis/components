import { HAIR_COLORS, SKIN_TONES, type Look } from "./people";

/**
 * Who the web draws (#2097): the civilian cast, the staff and the housekeeping
 * crew, and `LOOKS`, every look a moving figure can wear, by one index. A
 * game may dress them all differently with {@link setCast}.
 */

/** The civilian cast the web draws by default. */
const DEFAULT_CAST: readonly Look[] = [
  {
    skin: SKIN_TONES[1],
    hair: HAIR_COLORS.brown,
    hairStyle: "short",
    top: "#3E4654",
    topKind: "suit",
    bottom: "#3E4654",
    shoe: "#1E1A1A",
    build: "average",
    height: "tall",
    carry: "briefcase",
    tie: "#B03A3A",
  },
  {
    skin: SKIN_TONES[3],
    hair: HAIR_COLORS.black,
    hairStyle: "bun",
    top: "#E8E2D6",
    topKind: "blouse",
    bottom: "#5A6E8C",
    skirt: true,
    shoe: "#2A2E38",
    build: "slim",
    height: "average",
    carry: "coffee",
  },
  {
    skin: SKIN_TONES[5],
    hair: HAIR_COLORS.black,
    hairStyle: "crop",
    top: "#5A6E8C",
    topKind: "suit",
    bottom: "#3E4654",
    shoe: "#1E1A1A",
    build: "broad",
    height: "tall",
    carry: "none",
    tie: "#3F6E8C",
  },
  {
    skin: SKIN_TONES[0],
    hair: HAIR_COLORS.red,
    hairStyle: "long",
    top: "#3F8C84",
    topKind: "tee",
    bottom: "#3E5A8A",
    shoe: "#E8E4DA",
    build: "slim",
    height: "average",
    carry: "none",
  },
  {
    skin: SKIN_TONES[2],
    hair: HAIR_COLORS.gray,
    hairStyle: "bald",
    top: "#6E5A4A",
    topKind: "sweater",
    bottom: "#5A5048",
    shoe: "#3A2E28",
    build: "broad",
    height: "short",
    carry: "none",
  },
  {
    skin: SKIN_TONES[4],
    hair: HAIR_COLORS.black,
    hairStyle: "curly",
    top: "#D8B05A",
    topKind: "tee",
    bottom: "#3E5A8A",
    shoe: "#E8E4DA",
    build: "average",
    height: "average",
    carry: "bag",
    carryColor: "#E8E4DA",
  },
  {
    skin: SKIN_TONES[1],
    hair: HAIR_COLORS.blonde,
    hairStyle: "bob",
    top: "#9A5FB0",
    topKind: "tee",
    bottom: "#3E4654",
    shoe: "#2A2E38",
    build: "slim",
    height: "average",
    carry: "suitcase",
  },
  {
    skin: SKIN_TONES[3],
    hair: HAIR_COLORS.brown,
    hairStyle: "cap",
    top: "#4FA0C8",
    topKind: "tee",
    bottom: "#6E5A4A",
    shoe: "#E8E4DA",
    build: "average",
    height: "tall",
    carry: "suitcase",
    carryColor: "#6E4A30",
  },
  {
    skin: SKIN_TONES[2],
    hair: HAIR_COLORS.auburn,
    hairStyle: "long",
    top: "#5AA85A",
    topKind: "blouse",
    bottom: "#3E4654",
    skirt: true,
    shoe: "#3A2E28",
    build: "slim",
    height: "short",
    carry: "bag",
    carryColor: "#3F8C84",
  },
  {
    skin: SKIN_TONES[5],
    hair: HAIR_COLORS.black,
    hairStyle: "short",
    top: "#C8C0B0",
    topKind: "tee",
    bottom: "#2A2E38",
    shoe: "#E8E4DA",
    build: "average",
    height: "average",
    carry: "coffee",
  },
];

/** The staff and the thief, by default. */
const DEFAULT_STAFF = {
  housekeeper: {
    skin: SKIN_TONES[4],
    hair: HAIR_COLORS.black,
    hairStyle: "bun",
    top: "#E8E4DA",
    topKind: "uniform",
    bottom: "#5A6E8C",
    shoe: "#2A2E38",
    build: "average",
    height: "average",
    carry: "cart",
  },
  security: {
    skin: SKIN_TONES[2],
    hair: HAIR_COLORS.brown,
    hairStyle: "guardCap",
    top: "#2E3A5A",
    topKind: "uniform",
    badge: true,
    bottom: "#1E2638",
    shoe: "#1E1A1A",
    build: "broad",
    height: "tall",
    carry: "flashlight",
  },
  maintenance: {
    skin: SKIN_TONES[2],
    hair: HAIR_COLORS.brown,
    hairStyle: "hardhat",
    top: "#3F5A7A",
    topKind: "uniform",
    hiVis: true,
    bottom: "#3E5A8A",
    shoe: "#3A2E28",
    build: "broad",
    height: "tall",
    carry: "none",
  },
  thief: {
    skin: SKIN_TONES[1],
    hair: "#1E1A1A",
    hairStyle: "beanie",
    top: "#3A3448",
    topKind: "tee",
    bottom: "#2A2E38",
    shoe: "#E8E4DA",
    build: "slim",
    height: "average",
    carry: "sack",
  },
} as const satisfies Record<string, Look>;

/** The staff roles every cast dresses. */
export type StaffRole = keyof typeof DEFAULT_STAFF;

/** The cast member for a seed, as an index into `LOOKS`. */
export function castIndex(seed: number): number {
  return Math.abs(seed) % CAST.length;
}

/** The housekeeping crew: one uniform, different people, so a crew lined up
 *  for the elevator reads as a crew rather than one figure stamped out. */
const CREW_FACES: readonly Pick<Look, "skin" | "hair" | "hairStyle" | "build" | "height">[] = [
  { skin: SKIN_TONES[4], hair: HAIR_COLORS.black, hairStyle: "bun", build: "average", height: "average" },
  { skin: SKIN_TONES[1], hair: HAIR_COLORS.brown, hairStyle: "short", build: "broad", height: "tall" },
  { skin: SKIN_TONES[2], hair: HAIR_COLORS.black, hairStyle: "long", build: "slim", height: "short" },
  { skin: SKIN_TONES[5], hair: HAIR_COLORS.black, hairStyle: "crop", build: "average", height: "tall" },
  { skin: SKIN_TONES[0], hair: HAIR_COLORS.blonde, hairStyle: "bob", build: "slim", height: "average" },
  { skin: SKIN_TONES[3], hair: HAIR_COLORS.gray, hairStyle: "curly", build: "broad", height: "short" },
];

/** Every look a moving figure can wear: the civilian cast first, then the
 *  housekeeping crew with carts, the same crew with vacuums, and the other
 *  staff, so a figure names its look by one index. */
export const LOOKS: Look[] = [];

/** The civilian cast in use. Index 0 to 9 are drawn for tenants and visitors. */
export const CAST: Look[] = [];
/** The staff and the thief in use. */
export const STAFF_LOOK = { ...DEFAULT_STAFF } as Record<StaffRole, Look>;

function dress(civilians: readonly Look[], staff: Readonly<Record<StaffRole, Look>>): void {
  const crew = CREW_FACES.map((face) => ({ ...staff.housekeeper, ...face }));
  CAST.splice(0, CAST.length, ...civilians);
  Object.assign(STAFF_LOOK, staff);
  LOOKS.splice(
    0,
    LOOKS.length,
    ...civilians,
    ...crew,
    ...crew.map((h) => ({ ...h, carry: "vacuum" as const })),
    staff.security,
    staff.maintenance,
    staff.thief,
  );
}
dress(DEFAULT_CAST, DEFAULT_STAFF);

/** Another set of clothes for everyone a scene draws: the civilians (as many
 *  as the default cast, since figures name their look by index) and every
 *  staff role. The crew keeps its faces in the new housekeeper's uniform.
 *  Pass null to dress everyone as before. Set it before a scene is built: a
 *  figure already baked keeps the clothes it was baked in. */
export function setCast(cast: { civilians: readonly Look[]; staff: Readonly<Record<StaffRole, Look>> } | null): void {
  if (cast && cast.civilians.length !== DEFAULT_CAST.length) {
    throw new Error(`setCast: ${cast.civilians.length} civilians, the cast holds ${DEFAULT_CAST.length}`);
  }
  if (cast) dress(cast.civilians, cast.staff);
  else dress(DEFAULT_CAST, DEFAULT_STAFF);
}

/** The staff looks' indexes into `LOOKS` (a housekeeper's first crew face). */
export const LOOK = {
  housekeeper: DEFAULT_CAST.length,
  housekeeperCleaning: DEFAULT_CAST.length + CREW_FACES.length,
  security: DEFAULT_CAST.length + 2 * CREW_FACES.length,
  maintenance: DEFAULT_CAST.length + 2 * CREW_FACES.length + 1,
  thief: DEFAULT_CAST.length + 2 * CREW_FACES.length + 2,
} as const;

/** The housekeeper look for a seed, pushing a cart or, at work, a vacuum. */
export function crewIndex(seed: number, cleaning: boolean): number {
  return (cleaning ? LOOK.housekeeperCleaning : LOOK.housekeeper) + (Math.abs(seed) % CREW_FACES.length);
}

/** Every outfit color a look can wear, for the palette guard. */
export function outfitColors(look: Look): string[] {
  return [
    look.top,
    look.bottom,
    look.shoe,
    ...(look.carryColor ? [look.carryColor] : []),
    ...(look.tie ? [look.tie] : []),
  ];
}
