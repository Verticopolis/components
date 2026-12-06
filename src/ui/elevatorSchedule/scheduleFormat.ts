import { floorTag } from "../format";
import type { SchedState } from "./scheduleState";
import type { AutoTuneProposal } from "./scheduleTypes";

/**
 * The words the elevator Schedule dialog builds from the game's answers,
 * DOM-free so the controller, the template and the tests share one copy.
 */

/** `8` to `08:00`. */
export const hh = (h: number): string => `${String(h).padStart(2, "0")}:00`;

/** True below the ground lobby (floor 1): B1 is floor 0. */
export const isBasementFloor = (floor: number): boolean => floor < 1;

/** Compress an ascending hour list into ranges ("07:00–10:00, 13:00"), so a
 *  long advice stretch reads as one span. */
export function fmtHours(hs: readonly number[]): string {
  const parts: string[] = [];
  for (let i = 0; i < hs.length;) {
    let j = i;
    while (j + 1 < hs.length && hs[j + 1] === hs[j] + 1) j++;
    parts.push(j > i ? `${hh(hs[i])}–${hh(hs[j])}` : hh(hs[i]));
    i = j + 1;
  }
  return parts.join(", ");
}

/** The Simulate line's origin clause, once origins have measured boardings.
 *  A contiguous band reads as a range, scattered floors list out, and one
 *  floor names itself. */
export function originClause(fs: readonly number[]): string {
  if (fs.length === 0) return "";
  const asc = [...fs].sort((a, b) => a - b);
  if (asc.length === 1) return ` Most riders board at Floor ${floorTag(asc[0])}.`;
  const contiguous = asc.every((f, i) => i === 0 || f === asc[i - 1] + 1);
  if (contiguous) return ` Most riders board on floors ${floorTag(asc[0])}–${floorTag(asc[asc.length - 1])}.`;
  return ` Most riders board on floors ${asc.map(floorTag).join(", ")}.`;
}

/** Copy `res`'s rows, and its staging when `takeHomes`, into `schedule`. A
 *  day the game left untuned keeps its own working row. The Auto-tune button
 *  and the Auto check box take the staging only when the player has set
 *  none. Answers the day types that were tuned, or `null` when the game
 *  proposed nothing. */
export function fillFromProposal(
  schedule: Pick<SchedState["schedule"], "activeCars" | "homeFloors">,
  res: AutoTuneProposal,
  fullRow: () => number[],
  takeHomes = true,
): string[] | null {
  const p = res.proposal;
  if (res.status !== "available" || !p) return null;
  schedule.activeCars = {
    weekday: p.weekday ? [...p.weekday] : [...(schedule.activeCars.weekday ?? fullRow())],
    weekend: p.weekend ? [...p.weekend] : [...(schedule.activeCars.weekend ?? fullRow())],
  };
  if (takeHomes) schedule.homeFloors = [...p.homeFloors];
  return [res.weekday.warm ? "weekday" : null, res.weekend.warm ? "weekend" : null].filter(
    (d): d is string => d !== null,
  );
}

/** What a fill announces: the days actually tuned, since on a cold Weekend
 *  tab a blanket "auto-tuned" would claim a change the row never shows. */
export function tunedAnnouncement(days: readonly string[]): string {
  return `Auto-tuned the ${days.join(" and ")} ${days.length > 1 ? "schedules" : "schedule"} and staging to measured demand.`;
}

/** What the Auto check box announces when it changes. */
export function autoAnnouncement(on: boolean): string {
  return on
    ? "Auto on. The car counts re-tune every morning from measured traffic."
    : "Auto off. The car counts stay as you set them.";
}
