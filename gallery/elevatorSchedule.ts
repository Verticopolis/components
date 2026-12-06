/**
 * A sample elevator Schedule dialog (`showElevatorScheduleDialog` from
 * `windows/elevatorSchedule/elevatorSchedule`) for the Message boxes page: a
 * Modern four-car Standard Elevator from the lobby to floor 12, with a
 * measured weekday. Every answer is made up here, the way a game's engine
 * would give it: stop toggles change only this page's list, and OK and
 * Cancel just close the dialog.
 */
import type { ModalShell } from "../lib/ui/uiModal.js";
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

/** Open the sample in `shell`. */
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
