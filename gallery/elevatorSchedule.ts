/**
 * Sample elevator Schedule dialogs (`showElevatorScheduleDialog` from
 * `windows/elevatorSchedule/elevatorSchedule`) for the Elevator schedule
 * page: a Modern four-car Standard Elevator from the lobby to floor 12, with
 * a measured weekday, and a Classic two-car express from B1 to floor 15 that
 * words its stops in the game's own words. Every answer is made up here, the
 * way a game's engine would give it: stop toggles change only this page's
 * list, and OK and Cancel just close the dialog.
 */
import { html, type TemplateResult } from "lit-html";
import { ref } from "lit-html/directives/ref.js";
import { ModalShell } from "../lib/ui/uiModal.js";
import { showElevatorScheduleDialog } from "../lib/ui/elevatorSchedule/elevatorSchedule.js";
import { scheduleDialogUX } from "../lib/ui/elevatorSchedule/scheduleRules.js";
import type {
  AutoTuneProposal,
  FloorRow,
  ScheduleFacts,
  ScheduleLimits,
} from "../lib/ui/elevatorSchedule/scheduleTypes.js";

const LIMITS: ScheduleLimits = {
  hours: 24,
  waitingCarResponseMax: 30,
  floorDepartureMax: 60,
  floorDepartureStep: 2,
  floorDepartureDefault: 48,
};
const CARS = 4;
const TOP = 12;
const LOBBIES = [1];

/** A weekday measured from 07:00 to 19:00, busiest at 08:00 and 17:00. */
function demandAt(h: number): number {
  if (h === 8 || h === 17) return 1;
  return h >= 7 && h <= 19 ? 0.5 : 0.1;
}
const CURVE = Array.from({ length: LIMITS.hours }, (_, h) => demandAt(h));

const TUNE: AutoTuneProposal = {
  status: "available",
  weekday: { warm: true, sampledHours: LIMITS.hours, curve: CURVE },
  weekend: { warm: false, sampledHours: 0, curve: null },
  proposal: {
    weekday: CURVE.map((v) => Math.max(1, Math.round(v * CARS))),
    weekend: null,
    homeFloors: [1, 1, 6, 12],
    homesSeeded: true,
  },
};

const FACTS: ScheduleFacts = {
  status: "available",
  recommended: "rush",
  advice: { status: "ready", over: [1, 2, 3], short: [] },
  staging: {
    measured: true,
    peakHour: 8,
    activeAtPeak: CARS,
    upTowerCars: 0,
    lobbyCars: CARS,
    topLobby: 1,
    baseLobby: 1,
  },
  homeFloors: [],
};

/** Open the Modern sample in `shell`. */
export function openElevatorSchedule(shell: ModalShell): void {
  const served = new Set(Array.from({ length: TOP }, (_, i) => i + 1));
  served.delete(7);
  const rows = (): FloorRow[] =>
    Array.from({ length: TOP }, (_, i) => TOP - i).map((floor) => ({
      floor,
      served: served.has(floor),
      lobby: LOBBIES.includes(floor),
      endpoint: floor === 1 || floor === TOP,
      toggles: floor !== 1 && floor !== TOP,
    }));
  const every = (): void => {
    for (let f = 1; f <= TOP; f++) served.add(f);
  };
  showElevatorScheduleDialog(
    shell,
    {
      title: "Schedule: Standard Elevator (floors 1-12)",
      ux: scheduleDialogUX({ scheduleAssist: true }),
      isExpress: false,
      cars: CARS,
      limits: LIMITS,
      bottom: 1,
      top: TOP,
      stops: {
        read: rows,
        setServe: async (floor, serve) => {
          if (serve) served.add(floor);
          else served.delete(floor);
        },
        expressStops: async () => {
          served.clear();
          for (const f of [1, TOP, ...LOBBIES]) served.add(f);
        },
        allStops: async () => every(),
      },
      autoTune: () => TUNE,
      facts: () => FACTS,
      preset: () => ({
        status: "available",
        weekday: TUNE.proposal!.weekday,
        weekend: null,
        homeFloors: [1, 1, 6, 12],
      }),
      initialWeekend: false,
    },
    { apply: async () => {} },
  );
}

/** The Classic express sample: B1 to floor 15, stopping at B1, the lobby and
 *  floor 15. A Classic express can turn off any floor it may stop at, its
 *  two ends included, so each of those rows toggles. Classic has no presets,
 *  Auto-tune or advice, so the dialog leaves them out, and the stop rule's
 *  words are the game's. */
export function openClassicExpressSchedule(shell: ModalShell): void {
  const top = 15;
  const stopsAt = [0, 1, top];
  const served = new Set(stopsAt);
  const rows = (): FloorRow[] =>
    Array.from({ length: top + 1 }, (_, i) => top - i).map((floor) => ({
      floor,
      served: served.has(floor),
      lobby: floor === 1 || floor === top,
      endpoint: floor === 0 || floor === top,
      toggles: stopsAt.includes(floor),
    }));
  showElevatorScheduleDialog(
    shell,
    {
      title: "Schedule: Express Elevator (floors B1-15)",
      ux: scheduleDialogUX({ scheduleAssist: false }),
      isExpress: true,
      expressRule: {
        caption: "Stops at the ground floor, every 15th floor and every basement; any of those stops can be turned off",
        passes: "An express stops only at the ground floor, every 15th floor and the basements",
      },
      cars: 2,
      limits: LIMITS,
      bottom: 0,
      top,
      stops: {
        read: rows,
        setServe: async (floor, serve) => {
          if (serve) served.add(floor);
          else served.delete(floor);
        },
        expressStops: async () => {},
        allStops: async () => {},
      },
      autoTune: () => ({ status: "unavailable-in-mode", weekday: TUNE.weekend, weekend: TUNE.weekend, proposal: null }),
      facts: () => ({
        status: "available",
        recommended: null,
        advice: { status: "unavailable-in-mode", over: [], short: [] },
        staging: null,
        homeFloors: [],
      }),
      preset: () => ({ status: "unavailable-in-mode", weekday: null, weekend: null, homeFloors: [] }),
      initialWeekend: false,
    },
    { apply: async () => {} },
  );
}

/** The page's demo: a button for each sample, and the modal they open in. */
export function elevatorScheduleDemo(): TemplateResult {
  let shell: ModalShell | null = null;
  const made = (el?: Element) => {
    if (el instanceof HTMLDialogElement && !shell)
      shell = new ModalShell(el, { gameStopped: () => false, toast: () => undefined });
  };
  return html`<div class="g-row">
      <button type="button" class="btn" @click=${() => shell && openElevatorSchedule(shell)}>A Modern elevator…</button>
      <button type="button" class="btn" @click=${() => shell && openClassicExpressSchedule(shell)}>
        A Classic express…
      </button>
    </div>
    <dialog id="modal" ${ref(made)}></dialog>`;
}
