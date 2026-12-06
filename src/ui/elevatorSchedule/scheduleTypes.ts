/**
 * The shapes the elevator Schedule dialog reads and hands back. They are the
 * game's: a game passes its engine's answers straight through, so each one
 * matches the engine's own type field for field, and the dialog decides
 * nothing they carry. Nothing here imports an engine.
 */

/** A shaft's authored schedule. Every field is optional, so a sparse
 *  schedule stores only what the player set. */
export interface ElevatorSchedule {
  /** Cars running each hour, per day type; one entry per hour of the day. */
  activeCars?: { weekday?: number[]; weekend?: number[] };
  /** How many floors closer to a call an idle car must be than the assigned
   *  car before it answers. */
  waitingCarResponse?: number;
  /** Seconds a car holds at a served floor before it departs. */
  standardFloorDeparture?: number;
  /** Each car's home floor; index `i` is car `i`. */
  homeFloors?: number[];
  /** Whether the game re-tunes `activeCars` every morning. */
  autoTune?: boolean;
}

/** Per day type, per hour of the day, the boarding counts by origin floor. */
export interface OriginRings {
  weekday: ReadonlyArray<ReadonlyMap<number, number>>;
  weekend: ReadonlyArray<ReadonlyMap<number, number>>;
}

/** How an Auto-tune query ended. */
export type AutoTuneStatus =
  | "available"
  | "insufficient-data"
  | "unavailable-in-mode"
  | "no-cars"
  | "not-an-elevator"
  | "missing-shaft"
  | "invalid-draft";

/** One day type's readiness, and its measured curve (0 to 1 per hour) once warm. */
export interface AutoTuneDay {
  readonly warm: boolean;
  readonly sampledHours: number;
  readonly curve: readonly number[] | null;
}

/** The game's Auto-tune answer; `proposal` is present only for `available`. */
export interface AutoTuneProposal {
  readonly status: AutoTuneStatus;
  readonly weekday: AutoTuneDay;
  readonly weekend: AutoTuneDay;
  readonly proposal: {
    readonly weekday: readonly number[] | null;
    readonly weekend: readonly number[] | null;
    readonly homeFloors: readonly number[];
    readonly homesSeeded: boolean;
  } | null;
}

/** A named schedule intent: the three presets, and the staging-only play. */
export type SchedulePresetName = "rush" | "balanced" | "feeder" | "stage-up-tower";
/** The three presets the dialog offers as buttons. */
export type AssistedPreset = Exclude<SchedulePresetName, "stage-up-tower">;

/** The rows and homes a preset sets; the rows are null for the staging-only
 *  play and on a refusal. */
export interface PresetProposal {
  readonly status:
    "available" | "unavailable-in-mode" | "no-cars" | "not-an-elevator" | "missing-shaft" | "unknown-preset";
  readonly weekday: readonly number[] | null;
  readonly weekend: readonly number[] | null;
  readonly homeFloors: readonly number[];
}

/** The game's advice and staging facts for a draft schedule. */
export interface ScheduleFacts {
  readonly status: "available" | "not-an-elevator" | "missing-shaft" | "invalid-draft";
  /** The preset to highlight; null where the game offers none. */
  readonly recommended: AssistedPreset | null;
  readonly advice: {
    readonly status: "ready" | "insufficient-data" | "unavailable-in-mode" | "no-cars" | "refused";
    /** Hours where the authored cars are well above the measured want. */
    readonly over: readonly number[];
    /** Hours where they are well below it. */
    readonly short: readonly number[];
  };
  /** How the fleet is staged; null on a refusal. */
  readonly staging: {
    readonly measured: boolean;
    readonly peakHour: number;
    readonly activeAtPeak: number;
    readonly upTowerCars: number;
    readonly lobbyCars: number;
    readonly topLobby: number;
    readonly baseLobby: number;
  } | null;
  /** The draft's homes as the shaft would hold them; empty on a refusal. */
  readonly homeFloors: readonly number[];
}

/** One floor of the shaft's span, as the game reads it. */
export interface FloorRow {
  floor: number;
  served: boolean;
  lobby: boolean;
  /** A span endpoint. */
  endpoint?: boolean;
  /** Whether the game lets the player turn this stop on or off. */
  toggles: boolean;
}

/** The ranges the dialog's controls keep to, from the game. */
export interface ScheduleLimits {
  /** Hours in the schedule's day: the count strip's bars. */
  readonly hours: number;
  /** The highest Waiting Car Response. */
  readonly waitingCarResponseMax: number;
  /** The longest Standard Floor Departure, in seconds. */
  readonly floorDepartureMax: number;
  /** What one press of the departure stepper adds or takes, in seconds. */
  readonly floorDepartureStep: number;
  /** The departure a schedule with none set starts from, in seconds. */
  readonly floorDepartureDefault: number;
}
