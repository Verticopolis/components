/**
 * The machine room box above an elevator shaft and the buffer pit below it:
 * the handles a player drags to grow or shrink the shaft. Hand-drawn pixel
 * art, one character per pixel: `k` outline, `l` highlight, `b` brass,
 * `d` brass shadow, `n` and `m` dark slats, `g` the crown's lamp, `.` clear.
 * The lamp glows while the shaft's cars run.
 */

const PALETTE: Readonly<Record<string, readonly [number, number, number]>> = {
  k: [25, 10, 1],
  l: [255, 227, 169],
  b: [206, 163, 100],
  d: [146, 110, 62],
  n: [38, 42, 51],
  m: [62, 68, 80],
  g: [120, 92, 52],
};
const LAMP_ON: readonly [number, number, number] = [255, 236, 160];

/** How much a lit (hovered or dragged) handle moves each color toward white.
 *  The outline stays dark so the shape keeps its edge. */
const LIT = 0.25;

export const MACHINE_ROOM: readonly string[] = [
  "...................kkkkkkkkkkkkkkkkkkk...................",
  "...................klllllllllllllllldk...................",
  "...................klbkggkggkggkggkbdk...................",
  "...................klbkggkggkggkggkbdk...................",
  "...................kdddddddddddddddddk...................",
  "........kkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkk........",
  "........klllllllllllllllllllllllllllllllllllllldk........",
  "........klbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbdk........",
  "........kdddddddddddddddddddddddddddddddddddddddk........",
  "kkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkk",
  "klllllllllllllllllllllllllllllllllllllllllllllllllllllldk",
  "klbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbdk",
  "klbldkbbbbbbbbbbbbbbbbbbbbbldkbbbbbbbbbbbbbbbbbbbbbldkbdk",
  "klbldkbbkkkkkkkkkkkkkkkkkkkldkkkkkkkkkkkkkkkkkkkbbbldkbdk",
  "klbldkbbknnnnnnnnnnnnnnnnnnldknnnnnnnnnnnnnnnnnkbbbldkbdk",
  "klbldkbbkmmmmmmmmmmmmmmmmmmldkmmmmmmmmmmmmmmmmmkbbbldkbdk",
  "klbldkbbknnnnnnnnnnnnnnnnnnldknnnnnnnnnnnnnnnnnkbbbldkbdk",
  "klbldkbbkmmmmmmmmmmmmmmmmmmldkmmmmmmmmmmmmmmmmmkbbbldkbdk",
  "klbldkbbknnnnnnnnnnnnnnnnnnldknnnnnnnnnnnnnnnnnkbbbldkbdk",
  "klbldkbbkmmmmmmmmmmmmmmmmmmldkmmmmmmmmmmmmmmmmmkbbbldkbdk",
  "klbldkbbknnnnnnnnnnnnnnnnnnldknnnnnnnnnnnnnnnnnkbbbldkbdk",
  "klbldkbbkmmmmmmmmmmmmmmmmmmldkmmmmmmmmmmmmmmmmmkbbbldkbdk",
  "klbldkbbknnnnnnnnnnnnnnnnnnldknnnnnnnnnnnnnnnnnkbbbldkbdk",
  "klbldkbbkmmmmmmmmmmmmmmmmmmldkmmmmmmmmmmmmmmmmmkbbbldkbdk",
  "klbldkbbknnnnnnnnnnnnnnnnnnldknnnnnnnnnnnnnnnnnkbbbldkbdk",
  "klbldkbbkkkkkkkkkkkkkkkkkkkldkkkkkkkkkkkkkkkkkkkbbbldkbdk",
  "klbldkbbbbbbbbbbbbbbbbbbbbbldkbbbbbbbbbbbbbbbbbbbbbldkbdk",
  "klbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbdk",
  "kdddkddddkddddkddddkddddkddddkddddkddddkddddkddddkddddddk",
  "kdddddddddddddddddddddddddddddddddddddddddddddddddddddddk",
  "kkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkk",
];

export const BUFFER_PIT: readonly string[] = [
  "kkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkk",
  "klllllllllllllllllllllllllllllllllllllllllllllllllllllldk",
  "klbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbdk",
  "klbkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkbdk",
  "klbknnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnkbdk",
  "klbknnnnnnnnlllllllllnnnnnnnnnnnnnnnlllllllllnnnnnnnnkbdk",
  "klbknnnnnnnnnbbbbbbbnnnnnnnnnnnnnnnnnbbbbbbbnnnnnnnnnkbdk",
  "klbknnnnnnnnndddddddnnnnnnnnnnnnnnnnndddddddnnnnnnnnnkbdk",
  "klbknnnnnnnnnbbbbbbbnnnnnnnnnnnnnnnnnbbbbbbbnnnnnnnnnkbdk",
  "klbknnnnnnnnndddddddnnnnnnnnnnnnnnnnndddddddnnnnnnnnnkbdk",
  "klbknnnnnnnnnbbbbbbbnnnnnnnnnnnnnnnnnbbbbbbbnnnnnnnnnkbdk",
  "klbknnnnnnnnndddddddnnnnnnnnnnnnnnnnndddddddnnnnnnnnnkbdk",
  "klbknnnnnnnnnbbbbbbbnnnnnnnnnnnnnnnnnbbbbbbbnnnnnnnnnkbdk",
  "klbknnnnnnnnndddddddnnnnnnnnnnnnnnnnndddddddnnnnnnnnnkbdk",
  "klbkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkbdk",
  "klbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbdk",
  "kdddddddddddddddddddddddddddddddddddddddddddddddddddddddk",
  "kkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkk",
];

/** The color of one pixel, or null where the art is clear. */
export function handlePixel(
  art: readonly string[],
  x: number,
  y: number,
  lit: boolean,
  running = false,
): string | null {
  const ch = art[y]?.[x] ?? ".";
  const rgb = ch === "g" && running ? LAMP_ON : PALETTE[ch];
  if (!rgb) return null;
  const k = lit && art[y]![x] !== "k" ? LIT : 0;
  const [r, g, b] = rgb.map((c) => Math.round(c + (255 - c) * k));
  return `rgb(${r},${g},${b})`;
}

const baked = new Map<string, HTMLCanvasElement>();

/** The art painted on a canvas at one pixel per character, made once. */
export function shaftHandleCanvas(part: "top" | "pit", lit: boolean, running = false): HTMLCanvasElement | null {
  const key = `${part}:${lit}:${running}`;
  const hit = baked.get(key);
  if (hit) return hit;
  const art = part === "top" ? MACHINE_ROOM : BUFFER_PIT;
  const cv = document.createElement("canvas");
  cv.width = art[0]!.length;
  cv.height = art.length;
  const ctx = cv.getContext("2d");
  if (!ctx) return null;
  for (let y = 0; y < cv.height; y++) {
    for (let x = 0; x < cv.width; x++) {
      const c = handlePixel(art, x, y, lit, running);
      if (c === null) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  baked.set(key, cv);
  return cv;
}
