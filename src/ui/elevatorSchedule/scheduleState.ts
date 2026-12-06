import type { ElevatorScheduleUX } from "./scheduleRules";
import type {
  AssistedPreset,
  AutoTuneProposal,
  AutoTuneStatus,
  ElevatorSchedule,
  FloorRow,
  OriginRings,
  PresetProposal,
  ScheduleFacts,
  ScheduleLimits,
  SchedulePresetName,
} from "./scheduleTypes";

/**
 * The elevator Schedule dialog's parts: what the game hands it to open
 * (`ScheduleDialogCtx`, with its live stops in `ScheduleStopsPort`), what the
 * template is told about the shaft (`SchedCtx`), the dialog's working copy
 * (`SchedState`), and the presses the template hands the controller
 * (`SchedHandlers`).
 */

export interface ScheduleStopsPort {
  /** The live span rows, DESCENDING (top first). Re-read after every toggle. */
  read(): FloorRow[];
  /** Toggle one floor's stop (its own undo step). No-op refusals are silent.
   *  Settles once the game has answered; the dialog re-reads after that. */
  setServe(floor: number, serve: boolean): Promise<void>;
  /** The bulk actions folded in from the editor card (standard/service only). */
  expressStops(): Promise<void>;
  allStops(): Promise<void>;
}

/** How the game words an express's stop rule. */
export interface ExpressRuleWords {
  /** The caption over the floors grid. */
  caption: string;
  /** The tooltip on a floor the express passes. */
  passes: string;
}

export interface ScheduleDialogCtx {
  title: string;
  ux: ElevatorScheduleUX;
  isExpress: boolean;
  /** See {@link SchedCtx.expressRule}. */
  expressRule?: ExpressRuleWords;
  cars: number;
  /** The ranges the controls keep to. */
  limits: ScheduleLimits;
  bottom: number;
  top: number;
  /** The live stops port . */
  stops: ScheduleStopsPort;
  /** Per-floor boarding-origin rings, by day type; they feed the grid's
   *  hotspot markers and the Simulate origin clause. */
  origins?: OriginRings;
  /** The game's read-only Auto-tune proposal for this shaft against the
   *  dialog's working schedule (homes left out while the player has not staged
   *  by hand); `weekendView` is the day tab on screen. It owns which days are
   *  warm, whether Auto-tune is offered and what it proposes: the dialog only
   *  shows and applies the answer. */
  autoTune: (draft: ElevatorSchedule, weekendView: boolean) => AutoTuneProposal;
  /** The game's advice and staging facts for this shaft against the working
   *  schedule (homes included: they are the staging being summarized). It owns
   *  the over and short hours, the busiest hour, the staging counts and which
   *  preset to highlight; the dialog words them. */
  facts: (draft: ElevatorSchedule, weekendView: boolean) => ScheduleFacts;
  /** The rows and homes a named preset sets for this shaft. Reads the game's
   *  live stops, so it follows stop edits made inside the dialog. */
  preset: (name: SchedulePresetName) => PresetProposal;
  /** The shaft's current authored schedule (the working copy is seeded from it). */
  current?: ElevatorSchedule;
  /** The live day type, so the dialog opens on the day the player is in. */
  initialWeekend: boolean;
  /** The a11y live-region channel for the pinned announce strings. */
  announce?: (msg: string) => void;
}

export interface SchedCtx {
  title: string;
  ux: ElevatorScheduleUX;
  isExpress: boolean;
  /** The game's own words for an express whose stops follow a rule of the
   *  game's (a Classic express, say); left out, the dialog describes an
   *  express that stops at its lobbies. */
  expressRule?: ExpressRuleWords;
  cars: number;
  /** The ranges the controls keep to, from the game. */
  limits: ScheduleLimits;
  /** Whether the CURRENT DAY TAB has a warmed measured curve: drives the
   *  ghost legend and the advice fallback; the controller updates it on day switch. */
  hasMeasured: boolean;
  /** The current day's warmed curve for DISPLAY (the ghost series), or undefined
   *  while that day is unmeasured; day-scoped like {@link hasMeasured}. */
  hourly?: readonly number[];
  /** Whether EITHER day has warmed up (arms the Auto-tune button, which tunes
   *  every measured day at once). */
  canTune: boolean;
  /** Why Auto-tune is or is not offered, as the game answered. Of the
   *  reasons, only `insufficient-data` and `no-cars` get their own hint under
   *  the buttons; a tunable shaft whose current day tab is unmeasured gets the
   *  separate "no measured traffic yet" hint (see `canTune` and `hasMeasured`). */
  tuneStatus: AutoTuneStatus;
  /** The preset the game recommends for this shaft; null where the mode
   *  offers none. */
  recommended: AssistedPreset | null;
}

export interface SchedState {
  day: "weekday" | "weekend";
  /** The hour the strip stepper is editing (0 to `limits.hours` - 1), the anchor of any span. */
  selectedHour: number;
  /** Span end (inclusive; shift-click, or second tap on touch), or null. */
  rangeEnd: number | null;
  /** Modern only: the raw count grid is folded behind Advanced until opened. */
  advancedOpen: boolean;
  /** Dirty-cancel arm: the pinned action strip carries an unsaved-changes
   *  warning and the Cancel button reads "Discard changes?" until re-pressed.
   *  The warning is the load-bearing half. Esc routes to the same handler and
   *  preventDefaults the close, so a player who dismissed with the keyboard is
   *  looking at the dialog rather than at a button, and a renamed control
   *  they could not see told them nothing. */
  cancelArmed: boolean;
  /** Whether the working copy holds unsaved edits. Drives the strip's warning,
   *  which must persist for as long as the work is at risk. `cancelArmed` is a
   *  different question (is a discard queued?) and is cleared by any edit, so
   *  keying the warning off it made the warning vanish mid-edit while the
   *  changes were still unsaved. */
  dirty: boolean;
  /** Live span floors, DESCENDING (top first, like the tower), refreshed from the
   *  game after every Serve toggle. */
  floors: FloorRow[];
  /** The derived base floor (lowest served lobby, else the shaft bottom): the
   *  unhomed-car fallback, marked in the grid. */
  base: number;
  /** The live working copy (fully populated: both day rows one entry per hour, homeFloors
   *  length cars, both tunables set). */
  schedule: Required<
    Pick<ElevatorSchedule, "activeCars" | "homeFloors" | "waitingCarResponse" | "standardFloorDeparture" | "autoTune">
  >;
  /** Derived, computed by the controller: the advice sentence ("" when none) and the
   *  Simulate staging readout. */
  adviceMsg: string;
  simMsg: string;
  /** Measured demand-hotspot floors for the visible day's busiest hour:
   *  marked in the grid; empty when origins are cold. */
  originFloors: number[];
}

export interface SchedHandlers {
  onDay: (day: "weekday" | "weekend") => void;
  onSelectHour: (h: number, extend: boolean) => void;
  onBarKey: (h: number, key: string) => void;
  onHourStep: (dir: 1 | -1) => void;
  onWcrStep: (dir: 1 | -1) => void;
  onSfdStep: (dir: 1 | -1) => void;
  /** Serve toggle for one floor (the folded-in stops model; applies live). */
  onServe: (floor: number, serve: boolean) => void;
  /** The folded-in bulk stop actions (standard/service only). */
  onExpressStops: () => void;
  onAllStops: () => void;
  /** Home car `car` at `floor` (a chip press in the grid). */
  onHomeSet: (car: number, floor: number) => void;
  onHomeAllBase: () => void;
  onStageUpTower: () => void;
  onPreset: (preset: AssistedPreset) => void;
  /** Run the whole fleet every hour of both day types (the bulk fix for editing one slot at a time). */
  onAllCars: () => void;
  onAutoTune: () => void;
  /** The Auto checkbox (Modern): the game re-tunes the car counts every
   *  morning while it is on, so the count controls lock. */
  onAutoToggle: () => void;
  onToggleAdvanced: () => void;
  onOk: () => void;
  onCancel: () => void;
}
