import type { TowerEngine } from "./TowerEngine";

/**
 * The extend drag on an elevator's arrow or handle: a press takes hold of one
 * end of the shaft, a drag moves that end as many floors as the pointer moves,
 * and a press that never drags grows the shaft one floor.
 */

type Drag = NonNullable<TowerEngine["arrowDrag"]>;

/** Where a drag took hold: the end's floor and the floor under the press, as
 *  the box or pit sits a floor past the end it moves. `strayed` is set once a
 *  move asks for any floor other than the end's own. */
interface Grab {
  readonly endFloor: number;
  readonly pressFloor: number;
  strayed: boolean;
}

/** A vertical move under this many screen px is a click on the end. */
const CLICK_SLOP = 5;

// Keyed by the drag itself, so a drag set any other way reads no stale hold.
const grabs = new WeakMap<Drag, Grab>();

export function shaftOf(engine: TowerEngine, shaft: number | null) {
  return shaft == null ? undefined : engine.sim.tower.getTransport(shaft);
}

/** Take hold of `shaft`'s `end` with a press at screen y `sy`. */
export function startExtendDrag(engine: TowerEngine, end: "up" | "down", shaft: number | null, sy: number): void {
  const drag: Drag = { end, shaft };
  const t = shaftOf(engine, shaft);
  if (t)
    grabs.set(drag, {
      endFloor: end === "up" ? t.top : t.bottom,
      pressFloor: engine.screenToFloor(sy),
      strayed: false,
    });
  engine.arrowDrag = drag;
  engine.gesture = null;
}

/** Move the held end with the pointer at screen y `sy`: a drag of N floors asks for the end N floors on. */
export function moveExtendDrag(engine: TowerEngine, sy: number): void {
  const drag = engine.arrowDrag;
  if (!drag) return;
  engine.moved += Math.abs(sy - engine.lastSy);
  engine.lastSy = sy;
  const grab = grabs.get(drag);
  const under = engine.screenToFloor(sy);
  const target = grab ? grab.endFloor + under - grab.pressFloor : under;
  if (grab && target !== grab.endFloor) grab.strayed = true;
  engine.onExtendTo?.(drag.end, target, drag.shaft);
}

/** End the drag. A release that never took the end off its floor extends the shaft a single floor
 *  past where the press found it: a wobble across the band's edge may already have moved the end live. */
export function releaseExtendDrag(engine: TowerEngine, how: "release" | "cancel"): void {
  const drag = engine.arrowDrag;
  if (!drag) return;
  const grab = grabs.get(drag);
  if (how === "release" && (engine.moved < CLICK_SLOP || (grab && !grab.strayed))) {
    const t = shaftOf(engine, drag.shaft);
    if (t) {
      const from = grab?.endFloor ?? (drag.end === "up" ? t.top : t.bottom);
      engine.onExtendTo?.(drag.end, drag.end === "up" ? from + 1 : from - 1, drag.shaft);
    }
  }
  engine.onExtendEnd?.();
  engine.arrowDrag = null;
  engine.gesture = null;
}
