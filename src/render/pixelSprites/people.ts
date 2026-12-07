/**
 * The cast of people the web draws (#2097): a dozen varied builds of office
 * workers, residents, hotel guests and shoppers, plus the staff and the thief,
 * each with a skin tone, a hair color and style, an outfit and sometimes
 * something in hand. A figure faces right in a three-quarter view; a caller
 * mirrors it for one walking left.
 *
 * Two looks share the drawing:
 * - flat (Classic, and every figure baked into a room): solid fills, as the
 *   1994 game drew its people;
 * - lit (Modern's moving people): lit from the upper left, with a highlight
 *   edge, a shadow edge, a darker back leg and a soft contact shadow.
 *
 * The mood colors stay on the top: amber for impatient and the reserved
 * stress red for fed up, so a waiting crowd still reads at a glance. No outfit
 * uses either color (`people.test.ts` keeps them apart). The cast itself is in
 * `cast.ts`, the hair, hats and carried things in `personParts.ts`.
 *
 * Everything draws at integer pixels with `fillRect`, like `personFigure`.
 */

import { drawCarry, drawHair, GOLD, shade } from "./personParts";

export type HairStyle =
  | "short"
  | "crop"
  | "long"
  | "bob"
  | "bun"
  | "curly"
  | "bald"
  | "cap"
  | "guardCap"
  | "beanie"
  | "hardhat"
  // Hats a cast may wear over the hair (in the look's `hat` color).
  | "fedora"
  | "bowler"
  | "cloche"
  | "newsboy";
export type TopKind = "suit" | "blouse" | "tee" | "sweater" | "uniform";
export type Carry =
  "none" | "briefcase" | "bag" | "suitcase" | "coffee" | "cart" | "flashlight" | "vacuum" | "sack" | "newspaper";
export type Build = "slim" | "average" | "broad";
export type Height = "short" | "average" | "tall";

/** One person's look. */
export interface Look {
  readonly skin: string;
  readonly hair: string;
  readonly hairStyle: HairStyle;
  readonly top: string;
  readonly topKind: TopKind;
  readonly bottom: string;
  readonly skirt?: boolean;
  readonly shoe: string;
  readonly build: Build;
  readonly height: Height;
  readonly carry: Carry;
  readonly carryColor?: string;
  readonly tie?: string;
  readonly hiVis?: boolean;
  readonly badge?: boolean;
  /** The hat's color, for a hat hair style. */
  readonly hat?: string;
  /** The hat's band (a fedora's ribbon, a cloche's trim). */
  readonly hatBand?: string;
  /** A skirt to mid-calf instead of the knee. */
  readonly longSkirt?: boolean;
  /** An overcoat over the top: the top's color hangs over the legs. */
  readonly coat?: boolean;
  /** A white apron over a uniform. */
  readonly apron?: boolean;
}

/** What the arms (and sometimes the whole body) are doing. */
export type Pose =
  | "walk" // arms swing with the stride
  | "stand" // arms at the sides
  | "watch" // checks the time while waiting
  | "hips" // hands on hips: impatient
  | "armsUp" // both arms thrown up: fed up
  | "climb" // on the emergency stairs
  | "push" // pushing a cart or a vacuum
  | "bend" // leaning over a bed
  | "run" // a longer stride (the thief)
  | "caught"; // hands up, caught

export type Mood = "content" | "impatient" | "fedUp";

/** The two reserved mood colors (the same as `moodTint` in common.ts). */
export const MOOD_TOP: Record<Exclude<Mood, "content">, string> = { impatient: "#E8862A", fedUp: "#C24A3A" };

export interface DrawOptions {
  readonly lit: boolean;
  /** Walk frame, 0 to 3: 0 and 2 are the two contact frames, 1 and 3 the
   *  passing ones. A flat walk uses only 0 and 2. */
  readonly frame?: number;
  readonly pose?: Pose;
  readonly mood?: Mood;
  /** Leave the carried thing out (inside a room, or in a car). */
  readonly empty?: boolean;
  /** Override the leg, torso and head heights, to fit a room's builds. */
  readonly dims?: Dims;
  /** Size, for a figure drawn on the overlay at the camera's zoom; every rect still lands on whole pixels. */
  readonly scale?: number;
  /** A sleeper on their back, head left, face up: upright cell (col, row) lands at (row, -col - 1), no shadow. */
  readonly lying?: boolean;
}

export interface Dims {
  readonly legs: number;
  readonly torso: number;
  readonly head: number;
  readonly seated?: boolean;
  /** The torso's width, for a room's tightly packed figures; the arms add a
   *  pixel on each side. */
  readonly width?: number;
}

export const SKIN_TONES = ["#F1D3B3", "#E8C9A0", "#D2A57A", "#B07F55", "#8A5A3A", "#5E3B26"] as const;
export const HAIR_COLORS = {
  black: "#1E1A1A",
  brown: "#5A3A26",
  blonde: "#D8B860",
  red: "#A0482A",
  gray: "#B8B4B0",
  auburn: "#7A3A2A",
} as const;

const EYE = "#2A2228";
const SHIRT_WHITE = "#EDEBE6";

/** How many walk frames each look has: the flat look keeps 1994's two. */
export const WALK_FRAMES = { flat: 2, lit: 4 } as const;
/** The walk frames a flat figure steps through (the two contact frames). */
const FLAT_FRAMES = [0, 2] as const;

/** The frame a look shows at step `step` of its walk. */
export function walkFrame(lit: boolean, step: number): number {
  const n = lit ? WALK_FRAMES.lit : WALK_FRAMES.flat;
  const i = ((step % n) + n) % n;
  return lit ? i : FLAT_FRAMES[i];
}

const TORSO_W: Record<Build, number> = { slim: 5, average: 6, broad: 7 };
const LEGS_H: Record<Height, number> = { short: 6, average: 7, tall: 8 };

/** A figure's full height in pixels above its foot line, for sizing a bake. */
export function figureHeight(look: Look, dims?: Dims): number {
  const legs = dims?.seated ? 0 : (dims?.legs ?? LEGS_H[look.height]);
  const torso = dims?.torso ?? (look.height === "short" ? 8 : 9);
  return legs + torso + 1 + (dims?.head ?? 6) + 2;
}

/**
 * Draw one person with the foot line at `foot` and the left edge near `x`
 * (the back arm and a carried suitcase reach a few pixels left of it).
 */
export function drawPerson(ctx: CanvasRenderingContext2D, x: number, foot: number, look: Look, o: DrawOptions): void {
  const X = Math.round(x);
  const F = Math.round(foot);
  const s = o.scale ?? 1;
  const at = (d: number) => Math.round(d * s);
  const size = (d: number) => Math.max(1, Math.round(d * s));
  const px = (c: string, dx: number, dy: number, w = 1, h = 1) => {
    ctx.fillStyle = c;
    if (o.lying) ctx.fillRect(X + at(dy), F - at(dx) - size(w), size(h), size(w));
    else ctx.fillRect(X + at(dx), F + at(dy), size(w), size(h));
  };
  const lit = o.lit;
  const frame = o.frame ?? 1;
  const pose = o.pose ?? "walk";
  const hi = (c: string) => (lit ? shade(c, 34) : c);
  const lo = (c: string) => (lit ? shade(c, -42) : c);
  const W = o.dims?.width ?? TORSO_W[look.build];
  const seated = o.dims?.seated === true;
  const legsH = seated ? 0 : (o.dims?.legs ?? LEGS_H[look.height]);
  const torsoH = o.dims?.torso ?? (look.height === "short" ? 8 : 9);
  const headH = o.dims?.head ?? 6;
  const top = o.mood && o.mood !== "content" ? MOOD_TOP[o.mood] : look.top;
  const ox = 1; // room for the back arm on the left

  // Contact shadow: one hard row when flat, a soft two-row pool when lit.
  if (!o.lying && lit) {
    px("rgba(0,0,0,0.18)", -1, 0, W + 4, 1);
    px("rgba(0,0,0,0.10)", -2, 0, W + 6, 1);
    px("rgba(0,0,0,0.10)", 0, 1, W + 2, 1);
  } else if (!o.lying) {
    px("rgba(0,0,0,0.24)", -1, 0, W + 3, 1);
  }

  // Legs: the stride moves the back leg left and the front leg right on frame
  // 0, the other way on frame 2, and together on the passing frames.
  const still =
    pose === "climb" ||
    pose === "stand" ||
    pose === "watch" ||
    pose === "hips" ||
    pose === "armsUp" ||
    pose === "caught" ||
    pose === "bend";
  const reach = pose === "run" ? 1 : 0;
  const swing = still ? 0 : strideSwing(frame);
  const inset = Math.floor((W - 4) / 2);
  const backLeg = ox + inset - swing * (2 + reach) + (swing < 0 ? 1 : 0);
  // A torso narrower than five (a room's packed figures) keeps a pixel of
  // daylight between the legs by setting the front one under the arm.
  const legGap = W < 5 ? 1 : 0;
  const frontLeg = ox + W - 2 - inset + legGap + swing * (2 + reach);
  const legTop = seated ? -1 : -legsH;
  const legColor = look.skirt ? look.skin : look.bottom;
  if (seated) {
    px(look.bottom, ox, -1, W + 2, 1);
    if (lit) px(lo(look.bottom), ox, 0, W + 2, 1);
  } else {
    px(lo(shade(legColor, -14)), backLeg, legTop, 2, legsH); // the back leg sits in shadow
    px(legColor, frontLeg, legTop, 2, legsH);
    if (lit) px(hi(legColor), frontLeg, legTop, 1, legsH);
    px(look.shoe, backLeg, -1, 3, 1);
    px(look.shoe, frontLeg, -1, 3, 1);
    if (look.skirt && legsH >= 6) {
      const sk = look.longSkirt ? legsH - 2 : 3;
      px(look.bottom, ox - 1, legTop, W + 2, sk);
      px(look.bottom, ox, legTop + sk, W, 1);
      if (lit) {
        px(hi(look.bottom), ox - 1, legTop, 1, sk);
        px(lo(look.bottom), ox + W, legTop, 1, sk);
      }
    }
    if (look.coat) {
      // The overcoat's skirts, split at the front.
      const ch = look.skirt ? legsH - 1 : 4;
      px(top, ox - 1, legTop, W + 2, ch);
      px(shade(top, -22), ox + Math.floor(W / 2), legTop, 1, ch);
    }
  }

  // Torso, with rounded shoulders (the top row stops short of both corners,
  // never cleared, so a figure drawn over other art leaves no holes in it),
  // then the outfit's detail.
  const tt = legTop - torsoH + (pose === "bend" ? 3 : 0);
  px(top, ox + 1, tt, W - 2, 1);
  px(top, ox, tt + 1, W, torsoH - 1);
  if (lit) {
    px(hi(top), ox, tt + 1, 1, torsoH - 1);
    px(lo(top), ox + W - 1, tt + 1, 1, torsoH - 1);
    px(lo(top), ox, tt + torsoH - 1, W, 1);
    px(hi(top), ox + 1, tt, W - 2, 1);
  } else {
    px(shade(top, -18), ox, tt + torsoH - 1, W, 1);
  }
  const mid = ox + Math.floor(W / 2);
  if (look.topKind === "suit") {
    px(SHIRT_WHITE, mid - 1, tt, 2, 2);
    px(SHIRT_WHITE, mid, tt + 2, 1, 1);
    px(look.tie ?? "#B03A3A", mid, tt + 1, 1, 4);
  } else if (look.topKind === "uniform") {
    if (look.apron) {
      px(SHIRT_WHITE, ox + 2, tt + 3, Math.max(1, W - 4), torsoH - 3);
      if (!seated) px(SHIRT_WHITE, ox + 1, legTop, W - 2, 3);
    }
    px(shade(top, -40), ox, tt + Math.floor(torsoH / 2), W, 1); // belt line
    if (look.hiVis) px("#F4D24A", ox, tt + 3, W, 1);
    if (look.badge) px(GOLD, ox + 1, tt + 2, 1, 1);
  } else if (look.topKind === "tee") {
    px(shade(top, -22), ox + 1, tt, W - 2, 1); // neckline
  }

  // Arms: the back arm on the left, darker; the front arm on the right edge.
  const back = lo(shade(top, -20));
  const front = lit ? lo(top) : shade(top, -10);
  const ax = ox + W;
  const armH = torsoH - 2;
  const armSwing = swing;
  if (pose === "armsUp" || pose === "caught") {
    px(back, ox - 1, tt - 3, 1, 4);
    px(lo(look.skin), ox - 1, tt - 4, 1, 1);
    px(front, ax, tt - 3, 1, 4);
    px(look.skin, ax, tt - 4, 1, 1);
  } else if (pose === "watch") {
    px(back, ox - 1, tt + 1, 1, armH - 1);
    px(lo(look.skin), ox - 1, tt + armH, 1, 1);
    px(front, ax, tt + 1, 1, 3);
    px(front, ax - 2, tt + 3, 2, 1);
    px(look.skin, ax - 3, tt + 3, 1, 1);
    px(GOLD, ax - 2, tt + 3, 1, 1); // the watch
  } else if (pose === "hips") {
    px(back, ox - 2, tt + 1, 1, 3);
    px(lo(look.skin), ox - 1, tt + 4, 1, 1);
    px(front, ax + 1, tt + 1, 1, 3);
    px(look.skin, ax, tt + 4, 1, 1);
  } else if (pose === "climb") {
    const up = frame % 2 === 0;
    px(back, ox - 1, tt - (up ? 3 : 1), 1, 4);
    px(front, ax, tt - (up ? 1 : 3), 1, 4);
    px(look.skin, ox - 1, tt - (up ? 4 : 2), 1, 1);
    px(look.skin, ax, tt - (up ? 2 : 4), 1, 1);
  } else if (pose === "push" || pose === "bend") {
    px(back, ox - 1, tt + 1, 1, 3);
    px(front, ax, tt + 1, 1, 3);
    px(front, ax + 1, tt + 3, 2, 1);
    px(look.skin, ax + 3, tt + 3, 1, 1);
  } else {
    px(back, ox - 1, tt + 1 + (armSwing < 0 ? 1 : 0), 1, armH - 1);
    px(lo(look.skin), ox - 1, tt + armH + (armSwing < 0 ? 1 : 0), 1, 1);
    px(front, ax, tt + 1 + (armSwing > 0 ? 1 : 0), 1, armH - 1);
    px(look.skin, ax + (armSwing > 0 ? 1 : 0), tt + armH + (armSwing > 0 ? 1 : 0), 1, 1);
  }

  // A cart is drawn only while it is pushed: a housekeeper standing in a line
  // or riding leaves it out of the picture.
  const parked = look.carry === "cart" && pose !== "push";
  if (!o.empty && !parked) drawCarry(px, look, o, { ox, ax, tt, hand: tt + armH + 1 + (armSwing > 0 ? 1 : 0), frame });

  // Neck and head: five wide, rounded, facing right, with an eye and a nose.
  const nt = tt - 1;
  px(lo(look.skin), mid - 1, nt, 2, 1);
  const lean = pose === "bend" || pose === "run" ? 1 : 0;
  const hx = ox + Math.floor((W - 5) / 2) + 1 + lean;
  const ht = nt - headH;
  // A rounded head: the top row and the chin stop short of the corners.
  px(look.skin, hx + 1, ht, 3, 1);
  px(look.skin, hx, ht + 1, 5, headH - 2);
  px(look.skin, hx + 1, ht + headH - 1, 4, 1);
  if (lit) {
    px(hi(look.skin), hx + 1, ht + 1, 1, 2);
    px(lo(look.skin), hx + 1, ht + headH - 1, 3, 1);
    px(shade(look.skin, -22), hx + 4, ht + 2, 1, headH - 3);
  }
  const ey = headH >= 6 ? 3 : 2;
  px(EYE, hx + 3, ht + ey, 1, 1);
  px(lo(look.skin), hx + 5, ht + ey, 1, 1);
  drawHair(px, look, hx, ht, lit);
}

/** Which way a walk frame throws the legs and arms: forward on the first
 *  contact frame, back on the second, together while passing. */
function strideSwing(frame: number): number {
  if (frame === 0) return 1;
  if (frame === 2) return -1;
  return 0;
}
