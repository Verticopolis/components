/**
 * The Settings dialog: sound levels, motion and pace, the passers-by and the
 * tower's bridging, shared by every game that runs the components. The game
 * hands in what to show and what each control does; every switch shows the
 * value its handler answers, so a setting that did not stick never shows as
 * set.
 *
 * - The three sliders show the live levels and call `onVolume` on every
 *   input tick; the percent beside each follows.
 * - Reduced motion shows on and greyed, relabeled "(system)", when the
 *   device asks for it: the player's switch cannot turn it off then.
 * - Steady clock shows on and greyed, with the game's own line under it,
 *   when the game always runs an even pace (`steadyClockFixed`).
 * - The passers-by switch shows only where the tower's mode draws them, and
 *   the Building section only where the tower lets the player switch
 *   bridging (both null otherwise).
 * - The Graphics section shows only where the game hands in `graphics`: the
 *   frame rate limit, and how the tower is drawn where the game can choose
 *   (a desktop shell; null otherwise). Both apply on the game's next start
 *   or the next tower it opens, so the notes say so.
 * - The footer line (`about`, the game and its version) sits above the
 *   Close row: the pinned action strip must be the dialog's last child, or
 *   scrolled content shows under it on a phone.
 *
 * Cost: nothing runs until it opens. A change re-renders the dialog's own
 * template once (lit updates only what changed).
 */
import { html, nothing, type TemplateResult } from "lit-html";
import { live } from "lit-html/directives/live.js";
import type { FrameCap, Renderer } from "./settingsPrefs";
import type { ModalShell, ModalView } from "./uiModal";

/** A sound level the dialog sets. */
export type VolumeKind = "music" | "ambience" | "sfx";

/** What the dialog shows when it opens. */
export interface SettingsState {
  readonly volumes: Readonly<Record<VolumeKind, number>>;
  readonly reducedMotion: boolean;
  /** The device asks for reduced motion, so the switch is on and greyed. */
  readonly reducedMotionForced: boolean;
  readonly steadyClock: boolean;
  /** The game always runs an even pace: the line shown under the greyed
   *  switch in place of its usual note. Null where the player picks. */
  readonly steadyClockFixed: string | null;
  /** The passers-by switch's value, or null where the mode draws none. */
  readonly passersBy: boolean | null;
  /** The tower's bridging, or null where the player cannot switch it. */
  readonly autoBridge: boolean | null;
  /** The Graphics section, or none where the game offers no choices. */
  readonly graphics?: GraphicsState | null;
}

/** What the Graphics section shows. */
export interface GraphicsState {
  /** How the tower is drawn, or null where the game cannot choose (a browser). */
  readonly renderer: Renderer | null;
  readonly frameCap: FrameCap;
}

/** What the controls do. Each switch's handler answers the live value. */
export interface SettingsHandlers {
  onVolume(kind: VolumeKind, level: number): void;
  onReducedMotion(): boolean;
  onSteadyClock(): boolean;
  onPassersBy(): boolean;
  /** Answers the tower's bridging after the switch; a rejection shows the
   *  value from before and is passed on. */
  onAutoBridge(): Promise<boolean>;
  onRenderer(renderer: Renderer): void;
  onFrameCap(cap: FrameCap): void;
  onClose(): void;
}

const RENDERERS: readonly { readonly value: Renderer; readonly label: string }[] = [
  { value: "auto", label: "Automatic (recommended)" },
  { value: "hardware", label: "Graphics card" },
  { value: "software", label: "Software (compatibility)" },
];

const FRAME_CAPS: readonly { readonly value: FrameCap; readonly label: string }[] = [
  { value: 0, label: "Off" },
  { value: 60, label: "60 per second" },
  { value: 30, label: "30 per second" },
];

/** The Graphics section for `g`. */
function graphicsTemplate(g: GraphicsState, h: SettingsHandlers): TemplateResult {
  const renderer =
    g.renderer === null
      ? nothing
      : html`
          <div class="set-row set-pick">
            <label for="set-renderer">Draw the tower with</label>
            <select
              id="set-renderer"
              aria-describedby="note-renderer"
              .value=${live(g.renderer)}
              @change=${(e: Event) => h.onRenderer((e.target as HTMLSelectElement).value as Renderer)}
            >
              ${RENDERERS.map((r) => html`<option value=${r.value} ?selected=${r.value === g.renderer}>${r.label}</option>`)}
            </select>
            <p class="set-note" id="note-renderer">
              Automatic uses the graphics card, and software when the card can't draw. Software (compatibility) turns
              hardware acceleration off: try it if the tower flickers, goes black or freezes. Applies the next time the
              game starts.
            </p>
          </div>
        `;
  return html`
    <h3>Graphics</h3>
    ${renderer}
    <div class="set-row set-pick">
      <label for="set-frame-cap">Frame rate limit</label>
      <select
        id="set-frame-cap"
        aria-describedby="note-frame-cap"
        .value=${live(String(g.frameCap))}
        @change=${(e: Event) => h.onFrameCap(Number((e.target as HTMLSelectElement).value) as FrameCap)}
      >
        ${FRAME_CAPS.map((c) => html`<option value=${c.value} ?selected=${c.value === g.frameCap}>${c.label}</option>`)}
      </select>
      <p class="set-note" id="note-frame-cap">
        A limit saves battery on laptops and handhelds. Applies the next time a tower opens.
      </p>
    </div>
  `;
}

const VOLUMES: readonly { readonly id: string; readonly kind: VolumeKind; readonly label: string }[] = [
  { id: "vol-music", kind: "music", label: "Music" },
  { id: "vol-ambience", kind: "ambience", label: "Ambience" },
  { id: "vol-sfx", kind: "sfx", label: "Effects" },
];

const percent = (v: number) => `${Math.round(v * 100)}%`;

/** The dialog's body for `state`. `about` is the footer line. */
export function settingsTemplate(
  state: SettingsState,
  h: SettingsHandlers,
  about: TemplateResult | string,
): TemplateResult {
  const fixedClock = state.steadyClockFixed !== null;
  const passersBy =
    state.passersBy === null
      ? nothing
      : html`
          <div class="set-row">
            <label class="set-switch"
              ><input
                type="checkbox"
                id="set-passers-by"
                role="switch"
                aria-describedby="note-passers-by"
                .checked=${live(state.passersBy)}
                @change=${h.onPassersBy}
              /><span>Show decorative passers-by</span></label
            >
            <p class="set-note" id="note-passers-by">
              People who stroll the corridors to make the tower feel lived in. They aren't tenants or visitors and
              don't affect the game. Off unless you turn it on; reduced motion hides them.
            </p>
          </div>
        `;
  const building =
    state.autoBridge === null
      ? nothing
      : html`
          <h3>Building</h3>
          <div class="set-row">
            <label class="set-switch"
              ><input
                type="checkbox"
                id="set-auto-bridge"
                role="switch"
                aria-describedby="note-auto-bridge"
                .checked=${live(state.autoBridge)}
                @change=${h.onAutoBridge}
              /><span>Bridge floors between rooms</span></label
            >
            <p class="set-note" id="note-auto-bridge">
              When on, dropping a room or floor near existing structure fills the walkway between them. Turn off and
              floors still appear under each room, just never across the gap, so separate sections stay disconnected.
            </p>
          </div>
        `;
  return html`
    <h3>Sound</h3>
    <p style="color:var(--muted)">
      Levels apply right away and are remembered on this device. The sound button up top mutes everything.
    </p>
    ${VOLUMES.map(
      (v) => html`
        <div class="vol-row">
          <label for=${v.id}>${v.label}</label
          ><input
            id=${v.id}
            type="range"
            min="0"
            max="100"
            step="1"
            .value=${live(String(Math.round(state.volumes[v.kind] * 100)))}
            @input=${(e: Event) => h.onVolume(v.kind, Number((e.target as HTMLInputElement).value) / 100)}
          /><span class="vol-val" data-vol-val=${v.id} aria-hidden="true">${percent(state.volumes[v.kind])}</span>
        </div>
      `,
    )}
    <h3>Motion and pace</h3>
    <div class="set-row">
      <label class="set-switch"
        ><input
          type="checkbox"
          id="set-reduce-motion"
          role="switch"
          aria-describedby="note-reduce-motion"
          .checked=${live(state.reducedMotionForced || state.reducedMotion)}
          ?disabled=${state.reducedMotionForced}
          @change=${h.onReducedMotion}
        /><span>${state.reducedMotionForced ? "Reduced motion (system)" : "Reduced motion"}</span></label
      >
      <p class="set-note" id="note-reduce-motion">
        Calms ambient motion: weather, birds, and other background animation. If your device asks for reduced motion,
        this stays on.
      </p>
    </div>
    <div class="set-row">
      <label class="set-switch"
        ><input
          type="checkbox"
          id="set-steady-clock"
          role="switch"
          aria-describedby="note-steady-clock"
          .checked=${live(fixedClock || state.steadyClock)}
          ?disabled=${fixedClock}
          @change=${h.onSteadyClock}
        /><span>Steady clock</span></label
      >
      <p class="set-note" id="note-steady-clock">
        ${
          state.steadyClockFixed ??
          "As in 1994, the clock normally runs slow through the lunch rush and fast overnight (a full day takes the same real time either way). Turn on for an even pace all day."
        }
      </p>
    </div>
    ${passersBy} ${building} ${state.graphics ? graphicsTemplate(state.graphics, h) : nothing}
    <p class="set-version">${about}</p>
    <div class="modal-actions modal-footer">
      <button class="btn primary" data-act="close" autofocus @click=${h.onClose}>Close</button>
    </div>
  `;
}

/** The dialog as a view for {@link ModalShell}. */
export function settingsView(state: SettingsState, h: SettingsHandlers, about: TemplateResult | string): ModalView {
  return { title: "Settings", body: settingsTemplate(state, h, about) };
}

/** Options for {@link openSettingsDialog}. */
export interface SettingsDialogOptions {
  /** The footer line: the game's name and version. */
  readonly about: TemplateResult | string;
  /** Whether another dialog may take the shell's place while this one is
   *  open (`ModalOpts.displaceable`). True unless given. */
  readonly displaceable?: boolean;
}

/** The game's side of the dialog: the live values and what each control does. */
export interface SettingsControls {
  setVolume(kind: VolumeKind, level: number): void;
  toggleReducedMotion(): boolean;
  toggleSteadyClock(): boolean;
  togglePassersBy(): boolean;
  toggleAutoBridge(): Promise<boolean>;
  /** Keep the renderer choice and answer the one kept (only called where the
   *  state's `graphics.renderer` is set). */
  setRenderer?(renderer: Renderer): Renderer;
  /** Keep the frame rate limit and answer the one kept (only called where the
   *  state has `graphics`). */
  setFrameCap?(cap: FrameCap): FrameCap;
}

/**
 * Opens the dialog in `shell` with `state`, and keeps it showing what the
 * game answers: every change re-renders it with the live value. Close (and
 * the shell's own ways out) close it. Returns the dialog's element.
 */
export function openSettingsDialog(
  shell: ModalShell,
  state: SettingsState,
  controls: SettingsControls,
  opts: SettingsDialogOptions,
): HTMLElement {
  let now = state;
  const draw = (next: SettingsState) => {
    now = next;
    shell.render(settingsView(now, handlers, opts.about));
  };
  const handlers: SettingsHandlers = {
    onVolume: (kind, level) => {
      controls.setVolume(kind, level);
      draw({ ...now, volumes: { ...now.volumes, [kind]: level } });
    },
    onReducedMotion: () => {
      const on = controls.toggleReducedMotion();
      draw({ ...now, reducedMotion: on });
      return on;
    },
    onSteadyClock: () => {
      const on = controls.toggleSteadyClock();
      draw({ ...now, steadyClock: on });
      return on;
    },
    onPassersBy: () => {
      const on = controls.togglePassersBy();
      draw({ ...now, passersBy: on });
      return on;
    },
    onAutoBridge: async () => {
      const before = now.autoBridge;
      try {
        const on = await controls.toggleAutoBridge();
        draw({ ...now, autoBridge: on });
        return on;
      } catch (e) {
        draw({ ...now, autoBridge: before });
        throw e;
      }
    },
    onRenderer: (renderer) => {
      const g = now.graphics;
      if (!g || !controls.setRenderer) return;
      draw({ ...now, graphics: { ...g, renderer: controls.setRenderer(renderer) } });
    },
    onFrameCap: (cap) => {
      const g = now.graphics;
      if (!g || !controls.setFrameCap) return;
      draw({ ...now, graphics: { ...g, frameCap: controls.setFrameCap(cap) } });
    },
    onClose: () => shell.close(),
  };
  return shell.open(settingsView(now, handlers, opts.about), { displaceable: opts.displaceable ?? true });
}
