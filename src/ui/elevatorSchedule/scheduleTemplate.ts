import { html, nothing, type TemplateResult } from "lit-html";
import { live } from "lit-html/directives/live.js";
import "../../styles/game/elevator-schedule.css"; // the dialog's layout
import { floorTag } from "../format";
import type { ModalView } from "../uiModal";
import { hh, isBasementFloor } from "./scheduleFormat";
import { holdClick, holdEnd, holdStart } from "./scheduleHold";
import type { SchedCtx, SchedHandlers, SchedState } from "./scheduleState";
import type { AssistedPreset, FloorRow } from "./scheduleTypes";

/**
 * The per-shaft elevator Schedule dialog: a pure function of the dialog's
 * local `state`, drawn again by the controller (`elevatorSchedule.ts`) on
 * every input. It draws Classic or Modern from the `ElevatorScheduleUX`
 * flags the game's rules give, never from a mode's name: without assistance
 * it shows the raw manual grid and no presets or advice; with it, it leads
 * with the presets, Auto-tune and the advice, with the count grid behind an
 * Advanced disclosure.
 *
 * The primary surface is the floors grid: one row per span floor, top first,
 * carrying the Serve stop toggle, the derived base marker, and one numbered
 * chip per car marking its home floor, the 1994 Elevator window's
 * floors-by-cars shape. The count strip is secondary and carries the
 * measured-demand ghost once the shaft has warmed up (in both modes: it is
 * information, never advice).
 *
 * Cost: nothing runs per frame. It draws on each press inside the dialog,
 * over the shaft's floors (a few hundred at most) times its cars.
 */

const PRESET_LABEL: Record<AssistedPreset, string> = { rush: "Rush", balanced: "Balanced", feeder: "Feeder" };

/** The live count row for the selected day. */
function row(state: SchedState): number[] {
  return (state.day === "weekend" ? state.schedule.activeCars.weekend : state.schedule.activeCars.weekday) ?? [];
}

/** Whether Auto owns the car counts, so the controls that set them lock. */
const countsLocked = (state: SchedState): boolean => state.schedule.autoTune;

/** The ascending inclusive [start, end] hour span of the selection. */
function span(state: SchedState): [number, number] {
  const a = state.selectedHour;
  const b = state.rangeEnd ?? a;
  return a <= b ? [a, b] : [b, a];
}

/** A − / + stepper pair around a value readout, with press-and-hold repeat. */
function stepper(
  value: TemplateResult | string,
  canDown: boolean,
  canUp: boolean,
  onStep: (dir: 1 | -1) => void,
  labels: [string, string],
): TemplateResult {
  return html`<span class="es-stepper">
    <button type="button" class="btn es-sq" aria-label=${labels[0]} ?disabled=${!canDown}
      @pointerdown=${holdStart(() => onStep(-1))} @pointerup=${holdEnd} @pointercancel=${holdEnd}
      @pointerleave=${holdEnd} @click=${holdClick(() => onStep(-1))}>–</button>
    <span class="es-val">${value}</span>
    <button type="button" class="btn es-sq" aria-label=${labels[1]} ?disabled=${!canUp}
      @pointerdown=${holdStart(() => onStep(1))} @pointerup=${holdEnd} @pointercancel=${holdEnd}
      @pointerleave=${holdEnd} @click=${holdClick(() => onStep(1))}>+</button>
  </span>`;
}

/** The hour axis's four labels: the day's start and each quarter after it. */
const axisTicks = (hours: number): number[] => [0, 1, 2, 3].map((q) => Math.round((q * hours) / 4));

/** The count strip, one bar per hour: each hour a bar whose fill height is its active count,
 *  the selected span outlined, the count printed on the bar, count gridlines behind,
 *  and the measured-demand ghost (a tick per hour, with the authored fill above the
 *  measured line grayed as visible over-supply) when the shaft has warmed up. Click
 *  selects, shift-click (or a second tap on touch, handled by the controller)
 *  extends the span, arrows adjust (up/down) and move (left/right); the docked
 *  stepper edits the whole span. The bars, gridlines, and hour axis share one inner
 *  scroller so the axis labels stay under the bars they describe when the strip
 *  scrolls on touch. */
function stripTemplate(ctx: SchedCtx, state: SchedState, h: SchedHandlers): TemplateResult {
  const r = row(state);
  const [a, b] = span(state);
  const n = r[state.selectedHour] ?? ctx.cars;
  const spanLabel = a === b ? `Hour ${hh(a)}` : `Hours ${hh(a)}–${hh(b)}`;
  const locked = countsLocked(state);
  const demandAt = (hr: number): number | undefined =>
    ctx.hourly ? Math.max(0, Math.min(1, ctx.hourly[hr] ?? 0)) : undefined;
  return html`
    <div class="es-strip-wrap">
      <div class="es-strip-head"><span class="es-heading">Cars on shift by hour</span>
        <span class="es-fleet">${n} on shift at ${hh(state.selectedHour)}, ${ctx.cars} installed</span></div>
      <div class="es-strip">
        <div class="es-strip-inner">
          <div class="es-strip-bars" role="group" aria-label="Cars on shift by hour, ${state.day}">
            ${Array.from(
              { length: Math.max(0, ctx.cars - 1) },
              (_, i) => html`<span
              class="es-gridline" style="bottom:${((i + 1) / ctx.cars) * 100}%"></span>`,
            )}
            ${r.map((v, hr) => {
              const d = demandAt(hr);
              const fillPct = ctx.cars > 0 ? (v / ctx.cars) * 100 : 0;
              const demandPct = d !== undefined ? d * 100 : undefined;
              return html`
              <button type="button" class="es-bar${hr >= a && hr <= b ? " sel" : ""}" role="slider"
                aria-label="${state.day} ${hh(hr)}, ${v} of ${ctx.cars} cars"
                aria-valuemin="0" aria-valuemax=${ctx.cars} aria-valuenow=${v}
                @click=${(e: MouseEvent) => h.onSelectHour(hr, !!e.shiftKey)}
                aria-readonly=${locked ? "true" : nothing}
                @keydown=${(e: KeyboardEvent) => {
                  const adjusts = e.key === "ArrowUp" || e.key === "ArrowDown";
                  if ((adjusts && !locked) || e.key === "ArrowLeft" || e.key === "ArrowRight") {
                    e.preventDefault();
                    h.onBarKey(hr, e.key);
                  }
                }}>
                <span class="es-bar-fill" style="height:${fillPct}%"></span>
                ${
                  demandPct !== undefined && fillPct > demandPct
                    ? html`<span class="es-bar-over" style="bottom:${demandPct}%;height:${fillPct - demandPct}%"></span>`
                    : nothing
                }
                ${
                  demandPct !== undefined
                    ? html`<span class="es-bar-demand" style="bottom:${demandPct}%"></span>`
                    : nothing
                }
                <span class="es-bar-n">${v}</span>
              </button>`;
            })}
          </div>
          <div class="es-strip-axis" aria-hidden="true">
            ${axisTicks(ctx.limits.hours).map((hr) => html`<span class="es-axis-tick" style="left:${(hr / ctx.limits.hours) * 100}%">${hr}</span>`)}
          </div>
        </div>
      </div>
      ${
        ctx.hourly
          ? html`<p class="es-hint es-legend">Dashes mark measured demand; the pale bar top is spare capacity.</p>`
          : nothing
      }
      <p class="es-hint es-touch-hint">Tap an hour, then set its cars with − and +. A second tap spans hours.</p>
      <div class="es-row es-strip-step">
        <span>${spanLabel}</span>
        ${stepper(html`${n} car${n === 1 ? "" : "s"}`, !locked && n > 0, !locked && n < ctx.cars, h.onHourStep, ["fewer cars", "more cars"])}
      </div>
    </div>`;
}

/** The two response steppers with their live legibility sentences. */
function steppersTemplate(ctx: SchedCtx, state: SchedState, h: SchedHandlers): TemplateResult {
  const wcr = state.schedule.waitingCarResponse;
  const sfd = state.schedule.standardFloorDeparture;
  return html`
    <div class="es-row es-spread">
      <span>Waiting Car Response</span>
      ${stepper(html`${wcr}`, wcr > 0, wcr < ctx.limits.waitingCarResponseMax, h.onWcrStep, ["lower", "raise"])}
    </div>
    <p class="es-hint">${wcr === 0 ? "Idle cars answer the nearest call." : "Higher holds idle cars in place longer."}</p>
    <div class="es-row es-spread">
      <span>Standard Floor Departure</span>
      ${stepper(html`${sfd} sec`, sfd > 0, sfd < ctx.limits.floorDepartureMax, h.onSfdStep, ["lower", "raise"])}
    </div>
    <p class="es-hint">Longer holds a car at each stop; fewer trips, steadier loading.</p>`;
}

/** The express caption: its fixed policy, naming the basements when the span
 *  reaches them (an express stops at every basement floor it passes), and
 *  offering the toggle only when a basement row has one. A Classic express
 *  states the original's rule instead. */
function expressCaption(ctx: SchedCtx, floors: readonly FloorRow[]): string {
  if (ctx.classicExpress)
    return "Stops at the ground floor, every 15th floor and every basement; any of those stops can be turned off";
  if (!floors.some((f) => isBasementFloor(f.floor))) return "Serves all lobbies and sky lobbies";
  return floors.some((f) => isBasementFloor(f.floor) && f.toggles)
    ? "Stops at every lobby and basement floor; a basement stop can be turned off"
    : "Stops at every lobby and basement floor";
}

/** One row's Serve cell. A floor the game lets the player toggle gets a
 *  checkbox. A fixed stop (a shaft end, or a Modern express's served lobby)
 *  shows the always-on check, and a floor an express passes shows nothing. */
function serveCellTemplate(ctx: SchedCtx, f: FloorRow, h: SchedHandlers): TemplateResult {
  if (f.toggles) {
    return html`<span class="es-cell-serve"><input type="checkbox" aria-label="Serve floor ${floorTag(f.floor)}"
      .checked=${live(f.served)} @change=${(e: Event) => h.onServe(f.floor, (e.target as HTMLInputElement).checked)} /></span>`;
  }
  if (f.served && f.endpoint) {
    return html`<span class="es-cell-serve es-always" title="The top and bottom stay connected: endpoints always stop">✓</span>`;
  }
  if (f.served && f.lobby) {
    return html`<span class="es-cell-serve es-always" title="An express always stops at its lobbies">✓</span>`;
  }
  const passes = ctx.classicExpress
    ? "An express stops only at the ground floor, every 15th floor and the basements"
    : "An express stops only at lobbies above ground";
  return html`<span class="es-cell-serve" title="${passes}"></span>`;
}

/** The floors grid: the dialog's primary surface, one row
 *  per span floor descending, with the folded-in Serve stop toggle, the derived base
 *  marker, and one numbered chip per car (pressed on its home row; pressing a hollow
 *  chip moves that car here). An express reads its policy as a caption and
 *  toggles only the stops it may skip: a basement floor, or a lobby a legacy
 *  save skipped (so it can come back). Its served lobbies show the always-on
 *  check, and the floors it passes above ground show no control (a caption
 *  reads as a fact, a grayed control reads as a bug). */
function floorsTemplate(ctx: SchedCtx, state: SchedState, h: SchedHandlers): TemplateResult {
  const homes = state.schedule.homeFloors;
  const baseLabel = state.base === 1 ? "Home all cars at the lobby" : `Home all cars at Floor ${floorTag(state.base)}`;
  return html`
    <div class="es-floors">
      <div class="es-row es-heading-row"><span class="es-heading">Serviced floors and home cars</span></div>
      ${ctx.isExpress ? html`<p class="es-hint">${expressCaption(ctx, state.floors)}</p>` : nothing}
      <div class="es-row es-quick">
        ${
          ctx.isExpress
            ? nothing
            : html`<button type="button" class="btn" @click=${h.onExpressStops}>Express (lobbies)</button>
              <button type="button" class="btn" @click=${h.onAllStops}>All stops</button>`
        }
        <button type="button" class="btn" @click=${h.onHomeAllBase}>${baseLabel}</button>
        <button type="button" class="btn" @click=${h.onStageUpTower}>Stage upper half up-tower</button>
      </div>
      <div class="es-grid" role="group" aria-label="Serviced floors and per-car home floors">
        <div class="es-grid-head es-grid-row" aria-hidden="true">
          <span class="es-cell-floor">Floor</span>
          <span class="es-cell-serve">Serve</span>
          <span class="es-cell-cars">Home car(s)</span>
        </div>
        ${state.floors.map((f) => {
          const isBase = f.floor === state.base;
          const serveCell = serveCellTemplate(ctx, f, h);
          return html`
          <div class="es-grid-row${f.served ? "" : " es-skipped"}">
            <span class="es-cell-floor">${isBase ? html`<span class="es-base" title="Base floor: unhomed cars wait here">◎</span>` : nothing}${floorTag(f.floor)}${f.lobby ? html`<span class="es-lobby-mark" title="Lobby floor">L</span>` : nothing}${state.originFloors.includes(f.floor) ? html`<span class="es-origin" role="img" aria-label="Demand hotspot: many riders board here at the busiest ${state.day} hour" title="Demand hotspot: many riders board here at the busiest ${state.day} hour">▲</span>` : nothing}</span>
            ${serveCell}
            <span class="es-cell-cars">
              ${
                f.served
                  ? Array.from({ length: ctx.cars }, (_, car) => {
                      const here = homes[car] === f.floor;
                      return html`<button type="button" class="es-chip${here ? " on" : ""}"
                      aria-label="Home car ${car + 1} at floor ${floorTag(f.floor)}" aria-pressed=${here}
                      @click=${() => h.onHomeSet(car, f.floor)}>${car + 1}</button>`;
                    })
                  : nothing
              }
            </span>
          </div>`;
        })}
      </div>
    </div>`;
}

/** The hint under the presets row: what Auto is doing while it is on,
 *  otherwise why the one-time Auto-tune is or is not offered. */
function tuneHint(ctx: SchedCtx, state: SchedState): string {
  if (!ctx.ux.autoTune) return "";
  if (ctx.tuneStatus === "no-cars") return "This shaft has no cars to tune.";
  if (countsLocked(state)) {
    return ctx.canTune
      ? "Auto re-tunes the car counts every morning from measured traffic. Uncheck Auto to set them by hand."
      : "Auto starts once this shaft has measured a day of traffic.";
  }
  if (ctx.tuneStatus === "insufficient-data") return "Auto-tune needs a day or two of measured traffic first.";
  if (ctx.canTune && !ctx.hasMeasured)
    return `No measured ${state.day} traffic yet; Auto-tune adjusts only measured days.`;
  return "";
}

/** Modern's presets row: the presets, the one-time Auto-tune button, and the
 *  Auto checkbox. While Auto is on the presets lock and the button hides,
 *  since the game sets the counts each morning. */
function presetsTemplate(ctx: SchedCtx, state: SchedState, h: SchedHandlers): TemplateResult {
  const locked = countsLocked(state);
  const hint = tuneHint(ctx, state);
  return html`
    <div class="es-row es-presets">
      ${(["rush", "balanced", "feeder"] as AssistedPreset[]).map(
        (p) => html`
        <button type="button" class="btn${p === ctx.recommended ? " es-rec" : ""}" ?disabled=${locked} @click=${() => h.onPreset(p)}
          title=${p === ctx.recommended ? "Recommended for this shaft" : ""}>${PRESET_LABEL[p]}</button>`,
      )}
      ${
        ctx.ux.autoTune && !locked
          ? html`<button type="button" class="btn es-autotune" ?disabled=${!ctx.canTune} @click=${h.onAutoTune}>Auto-tune</button>`
          : nothing
      }
      ${
        ctx.ux.autoTune
          ? html`<label class="es-auto" title="Re-tune the car counts every morning from measured traffic"><input type="checkbox"
            .checked=${live(state.schedule.autoTune)} @change=${h.onAutoToggle} /> Auto</label>`
          : nothing
      }
    </div>
    ${hint ? html`<p class="es-hint">${hint}</p>` : nothing}`;
}

export function elevatorScheduleTemplate(ctx: SchedCtx, state: SchedState, h: SchedHandlers): ModalView {
  const strip = stripTemplate(ctx, state, h);
  return {
    title: ctx.title,
    body: html`
      <div class="es-body">
        <div class="es-row es-day">
          <span class="es-daypair" role="group" aria-label="Day type">
            <button type="button" class="btn${state.day === "weekday" ? " es-on" : ""}" aria-pressed=${state.day === "weekday"} @click=${() => h.onDay("weekday")}>Weekday</button>
            <button type="button" class="btn${state.day === "weekend" ? " es-on" : ""}" aria-pressed=${state.day === "weekend"} @click=${() => h.onDay("weekend")}>Weekend</button>
          </span>
          <button type="button" class="btn es-allcars" ?disabled=${countsLocked(state)} @click=${h.onAllCars}
            aria-label="All ${ctx.cars} car${ctx.cars === 1 ? "" : "s"}, all hours, both day types"
            title="Sets every hour of both Weekday and Weekend to the full fleet">All ${ctx.cars} car${ctx.cars === 1 ? "" : "s"}, all hours</button>
        </div>

        ${ctx.ux.presets ? presetsTemplate(ctx, state, h) : nothing}

        <!-- Positioning-first: the floors grid (staging + the folded-in stops) leads. -->
        ${floorsTemplate(ctx, state, h)}

        ${steppersTemplate(ctx, state, h)}

        <!-- The count grid: primary in Classic (rawGridDefault), behind Advanced in Modern. -->
        ${
          ctx.ux.rawGridDefault
            ? strip
            : html`<details class="es-adv" ?open=${state.advancedOpen}>
              <summary @click=${(e: Event) => {
                e.preventDefault();
                h.onToggleAdvanced();
              }}>Cars on shift by hour (Advanced)</summary>
              ${state.advancedOpen ? strip : nothing}
            </details>`
        }

        ${ctx.ux.advice && state.adviceMsg ? html`<p class="es-advice" aria-live="polite">${state.adviceMsg}</p>` : nothing}
        <div class="es-sim" aria-live="polite">${state.simMsg}</div>
      </div>
      <div class="modal-actions modal-footer">
        ${
          state.dirty
            ? html`<span class="modal-warn" role=${state.cancelArmed ? "alert" : "status"}>${
                state.cancelArmed
                  ? "You have unsaved changes. Press again to discard them."
                  : "You have unsaved changes."
              }</span>`
            : nothing
        }
        <button class="btn primary" data-act="apply" @click=${h.onOk}>OK</button>
        <button class="btn" data-act="close" @click=${h.onCancel}>${state.cancelArmed ? "Discard changes?" : "Cancel"}</button>
      </div>`,
  };
}
