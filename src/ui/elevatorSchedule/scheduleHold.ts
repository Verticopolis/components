/**
 * Press and hold on a stepper button: after 400 ms the step repeats every
 * 150 ms until the pointer lifts, leaves or is cancelled, so eight presses of
 * − collapse into one hold. The template binds all four: `holdStart` on
 * pointerdown, `holdEnd` on pointerup, pointercancel and pointerleave, and
 * `holdClick` on click, which steps once for a short press and nothing after
 * a hold that already repeated.
 *
 * The hold is kept per button element, outside the template, because the
 * dialog draws again on every step: the bindings change, the button stays.
 */

interface Hold {
  start: ReturnType<typeof setTimeout>;
  repeat: ReturnType<typeof setInterval> | undefined;
  repeated: boolean;
}

const holds = new WeakMap<EventTarget, Hold>();

function stopTimers(hold: Hold | undefined): void {
  if (!hold) return;
  clearTimeout(hold.start);
  if (hold.repeat !== undefined) clearInterval(hold.repeat);
  hold.repeat = undefined;
}

/** Pointerdown: start the hold. Only the primary button or a touch holds. */
export function holdStart(fire: () => void): (e: PointerEvent) => void {
  return (e) => {
    if (e.button !== 0 || !e.currentTarget) return;
    const btn = e.currentTarget as HTMLButtonElement;
    stopTimers(holds.get(btn));
    const hold: Hold = {
      repeated: false,
      repeat: undefined,
      start: setTimeout(() => {
        hold.repeat = setInterval(() => {
          // A closed dialog takes the button away with no pointerup to stop
          // the repeat, so the button's state is the last check.
          if (btn.disabled || !btn.isConnected) return stopTimers(hold);
          hold.repeated = true;
          fire();
        }, 150);
      }, 400),
    };
    holds.set(btn, hold);
  };
}

/** Pointerup, pointercancel or pointerleave: stop repeating. The hold stays
 *  for the click that may follow in the same turn (a touch fires it even after
 *  pointerleave), then goes, so a later keyboard click on the button steps. */
export function holdEnd(e: Event): void {
  const btn = e.currentTarget;
  if (!btn) return;
  const hold = holds.get(btn);
  if (!hold) return;
  stopTimers(hold);
  setTimeout(() => {
    if (holds.get(btn) === hold) holds.delete(btn);
  }, 0);
}

/** Click: one step for a short press; nothing after a hold that repeated. */
export function holdClick(fire: () => void): (e: MouseEvent) => void {
  return (e) => {
    const hold = e.currentTarget ? holds.get(e.currentTarget) : undefined;
    if (e.currentTarget) holds.delete(e.currentTarget);
    stopTimers(hold);
    if (hold?.repeated) e.preventDefault();
    else fire();
  };
}
