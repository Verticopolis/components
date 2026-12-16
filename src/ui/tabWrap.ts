/**
 * Tab inside a modal window: past the window's last control Tab comes back to
 * its first, and Shift+Tab from the first goes to the last, as a dialog box on
 * the desktop works. A native modal `<dialog>` lets the focus out once per lap
 * (to the page or the browser), so a keyboard player would press Tab once
 * with nothing focused.
 *
 * Cost: one query over the dialog's controls per Tab press; nothing else runs.
 */

/** Controls Tab can reach, in document order. */
const TABBABLE = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled]):not([type=hidden])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  "[tabindex]",
].join(", ");

/** Whether Tab stops on `el`: not disabled (a disabled fieldset's controls
 *  included), not hidden (by `hidden`, `inert` or CSS), not taken out of the
 *  order, and, for a radio button, the one its group's Tab stop lands on. */
function stopsTab(el: HTMLElement, root: HTMLElement): boolean {
  if (el.tabIndex < 0 || el.closest("[hidden], [inert]")) return false;
  const set = el.closest("fieldset[disabled]");
  if (set && !set.querySelector(":scope > legend")?.contains(el)) return false;
  // CSS can hide a control (`display: none`, a closed <details>); the browser
  // skips it, so a lap must not end on it.
  if (typeof el.checkVisibility === "function" && !el.checkVisibility()) return false;
  if (el instanceof HTMLInputElement && el.type === "radio" && el.name !== "") {
    const group = [...root.querySelectorAll<HTMLInputElement>("input[type=radio]")].filter(
      (r) => r.name === el.name && r.form === el.form && !r.disabled,
    );
    const checked = group.find((r) => r.checked);
    return el === (checked ?? group[0]);
  }
  return true;
}

/** The controls Tab stops on inside `root`, in Tab order. A positive
 *  `tabindex` is not used in a window, so document order is Tab order. */
export function tabStops(root: HTMLElement): HTMLElement[] {
  return [...root.querySelectorAll<HTMLElement>(TABBABLE)].filter((el) => stopsTab(el, root));
}

/** Keep a Tab press on `e` inside `root`: from its last stop Tab goes to the
 *  first, and from its first Shift+Tab goes to the last. Any other press is
 *  left to the browser. */
export function wrapTab(root: HTMLElement, e: KeyboardEvent): void {
  if (e.key !== "Tab" || e.ctrlKey || e.altKey || e.metaKey || e.defaultPrevented) return;
  const stops = tabStops(root);
  if (stops.length === 0) return;
  const first = stops[0]!;
  const last = stops[stops.length - 1]!;
  const at = root.ownerDocument.activeElement;
  const inside = at instanceof HTMLElement && root.contains(at) && at !== root;
  const edge = e.shiftKey ? first : last;
  if (inside && at !== edge) return;
  e.preventDefault();
  (e.shiftKey ? last : first).focus();
}
