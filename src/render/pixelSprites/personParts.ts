import type { DrawOptions, Look } from "./people";

/**
 * The parts of a person `drawPerson` delegates: the hair or hat on top and the
 * thing carried in hand. Split from `people.ts` to keep each file short.
 */

/** The ink the shared sprites use for wheels and suitcase feet (`INK`). */
export const INK = "#2A2E38";

/** A color `amt` lighter (or darker, when negative) on every channel, as
 *  #RRGGBB so the lit look can shade an already-shaded color. A color that is
 *  not #RRGGBB comes back unchanged. */
export function shade(hex: string, amt: number): string {
  if (!/^#[0-9a-fA-F]{6}$/.test(hex)) return hex;
  const n = parseInt(hex.slice(1), 16);
  const c = (v: number) =>
    Math.max(0, Math.min(255, v + amt))
      .toString(16)
      .padStart(2, "0");
  return `#${c((n >> 16) & 255)}${c((n >> 8) & 255)}${c(n & 255)}`;
}
export const GOLD = "#C9A24B";

export type Px = (c: string, dx: number, dy: number, w?: number, h?: number) => void;

export function drawCarry(
  px: Px,
  look: Look,
  o: DrawOptions,
  at: { ox: number; ax: number; tt: number; hand: number; frame: number },
): void {
  const { ox, ax, tt, hand } = at;
  const lit = o.lit;
  const pose = o.pose ?? "walk";
  const color = look.carryColor;
  switch (look.carry) {
    case "briefcase":
      px(color ?? "#4A3426", ax, hand, 3, 3);
      if (lit) px(shade(color ?? "#4A3426", 25), ax, hand, 3, 1);
      return;
    case "bag":
      px(color ?? "#D84A7A", ax, hand, 3, 4);
      px("#F4F0E8", ax + 1, hand - 1, 1, 1);
      return;
    case "suitcase":
      px(color ?? "#3F6E8C", ox - 4, -9, 3, 8);
      px(INK, ox - 4, -1, 1, 1);
      px(INK, ox - 2, -1, 1, 1);
      px("#8A8A8A", ox - 3, -11, 1, 2);
      return;
    case "coffee":
      px("#F4F0E8", ax, hand - 1, 2, 2);
      px("#6E4A30", ax, hand - 1, 2, 1);
      return;
    case "cart": {
      if (pose === "bend" || pose === "stand") return; // parked while making a bed
      const cx = ax + 4;
      px("#8A8E96", cx, -2, 7, 1);
      px("#5A6E8C", cx, -8, 7, 6);
      px("#E8E4DA", cx + 1, -7, 2, 2);
      px("#4FA0C8", cx + 4, -7, 2, 3);
      px(INK, cx, -1, 1, 1);
      px(INK, cx + 6, -1, 1, 1);
      px("#8A8E96", ax + 2, tt + 3, 2, 1);
      if (lit) px(shade("#5A6E8C", 30), cx, -8, 7, 1);
      return;
    }
    case "vacuum": {
      const vx = ax + 2;
      px("#3A3E48", vx, tt + 3, 1, 1);
      px("#3A3E48", vx + 1, tt + 4, 1, 3);
      px("#3A3E48", vx + 2, tt + 7, 1, -tt - 9);
      px(color ?? "#B03A6A", vx + 1, -8, 3, 5);
      px(INK, vx + 1, -3, 5, 2);
      if (at.frame % 2 === 0) {
        px("rgba(200,190,170,0.6)", vx + 6, -2, 1, 1); // a puff of dust
        px("rgba(200,190,170,0.6)", vx + 7, -3, 1, 1);
      }
      return;
    }
    case "newspaper":
      px("#E8E2D0", ax, hand - 3, 2, 5);
      px("#6A6660", ax, hand - 2, 2, 1);
      return;
    case "flashlight":
      px("#3A3E48", ax, hand - 1, 2, 1);
      return;
    case "sack":
      px("#8A6A3A", ox - 4, tt - 1, 4, 6);
      px("#6E5230", ox - 4, tt + 4, 4, 1);
      px("#E8C77A", ox - 3, tt, 1, 1);
      return;
    case "none":
      return;
  }
}

export function drawHair(px: Px, look: Look, hx: number, ht: number, lit: boolean): void {
  const H = look.hair;
  const hat = look.hat ?? "#3A3634";
  switch (look.hairStyle) {
    case "fedora":
      px(H, hx, ht + 1, 1, 2);
      px(hat, hx - 1, ht, 7, 1); // the brim
      px(look.hatBand ?? shade(hat, -30), hx, ht - 1, 5, 1);
      px(hat, hx, ht - 2, 5, 1);
      px(hat, hx + 1, ht - 3, 3, 1); // the pinched crown
      if (lit) px(shade(hat, 30), hx + 1, ht - 2, 1, 1);
      return;
    case "bowler":
      px(H, hx, ht + 1, 1, 2);
      px(hat, hx - 1, ht, 7, 1);
      px(hat, hx, ht - 2, 5, 2);
      px(hat, hx + 1, ht - 3, 3, 1);
      if (lit) px(shade(hat, 30), hx + 1, ht - 2, 1, 1);
      return;
    case "cloche":
      px(H, hx - 1, ht + 2, 1, 2); // a curl at the nape
      px(H, hx + 4, ht + 2, 1, 1);
      px(hat, hx - 1, ht - 1, 6, 3); // the bell, low over the brow
      px(hat, hx, ht - 2, 4, 1);
      px(look.hatBand ?? shade(hat, -30), hx - 1, ht + 1, 6, 1);
      return;
    case "newsboy":
      px(H, hx, ht + 1, 1, 2);
      px(hat, hx - 1, ht - 1, 6, 2);
      px(hat, hx, ht - 2, 4, 1);
      px(shade(hat, -24), hx + 4, ht + 1, 2, 1); // the peak
      return;
    case "short":
      px(H, hx + 1, ht, 3, 2);
      px(H, hx + 1, ht - 1, 3, 1);
      px(H, hx, ht + 1, 1, 3);
      break;
    case "crop":
      px(H, hx + 1, ht, 3, 1);
      px(H, hx, ht + 1, 4, 1);
      px(H, hx, ht + 2, 1, 1);
      break;
    case "long":
      px(H, hx, ht - 1, 4, 1);
      px(H, hx - 1, ht, 5, 2);
      px(H, hx - 1, ht + 2, 2, 5);
      px(H, hx + 4, ht + 1, 1, 1);
      break;
    case "bob":
      px(H, hx, ht - 1, 4, 1);
      px(H, hx - 1, ht, 6, 2);
      px(H, hx - 1, ht + 2, 2, 3);
      break;
    case "bun":
      px(H, hx - 1, ht - 2, 2, 2);
      px(H, hx, ht, 5, 1);
      px(H, hx, ht + 1, 2, 1);
      px(H, hx - 1, ht + 1, 1, 3);
      break;
    case "curly":
      px(H, hx - 1, ht - 1, 6, 3);
      px(H, hx - 1, ht + 2, 2, 2);
      px(H, hx + 1, ht - 2, 1, 1);
      px(H, hx + 3, ht - 2, 1, 1);
      break;
    case "bald":
      px(H, hx, ht + 2, 1, 2);
      return;
    case "cap":
      px(H, hx, ht - 1, 5, 2);
      px(H, hx + 4, ht + 1, 2, 1);
      break;
    case "guardCap":
      px("#1E2638", hx - 1, ht, 7, 1);
      px("#2E3A5A", hx, ht - 2, 5, 2);
      px(GOLD, hx + 2, ht - 1, 1, 1);
      px(H, hx, ht + 1, 1, 2);
      break;
    case "beanie":
      px("#1E1A1A", hx - 1, ht - 1, 6, 3);
      px("#1E1A1A", hx, ht - 2, 4, 1);
      px("#1E1A1A", hx, ht + 2, 6, 1); // the mask band across the eyes
      px("#E8E4DA", hx + 3, ht + 2, 1, 1);
      break;
    case "hardhat":
      px("#F4D24A", hx - 1, ht, 7, 1);
      px("#F4D24A", hx, ht - 1, 5, 1);
      return;
  }
  if (lit) px(shade(H, 30), hx + 1, ht - 1, 1, 1);
}
