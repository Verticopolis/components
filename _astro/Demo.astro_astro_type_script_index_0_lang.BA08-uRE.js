const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["_astro/ToneAudioEngine.Duct6edA.js","_astro/rolldown-runtime.pP25SEvz.js"])))=>i.map(i=>d[i]);
import{C as e,E as t,S as n,T as r,_ as i,a,b as o,c as s,d as c,f as l,g as u,h as d,l as f,m as p,o as m,p as h,r as g,s as _,u as v,v as y,w as b,x,y as S}from"./palette.DGfvcR2-.js";import{a as C,i as w,l as T,n as E,o as D,s as O,t as k}from"./icons.DP79BUfy.js";import{f as A,p as j}from"./overviewMapInput.DmshDoDc.js";import{t as M}from"./menuBar.BI50erid.js";import{n as N,r as P,t as F}from"./directive.BSZPiF1A.js";import{i as I,r as L}from"./directive-helpers.CEcIXpaj.js";import{a as ee,c as te,d as ne,l as re,s as ie,t as ae,u as oe}from"./deskTaskbar.K5C6KYnW.js";import{t as R}from"./format.DQimwFvB.js";import{t as se}from"./preload-helper.DygEbaNj.js";import{a as ce,c as le,i as ue,r as de,s as fe,t as pe}from"./schemeKey.CWRjHFw-.js";import{t as me}from"./class-map.BBN9sn2d.js";import{r as he,t as ge}from"./deskControlPanel.BuQMops0.js";var _e=F(class extends N{constructor(){super(...arguments),this.key=w}render(e,t){return this.key=e,t}update(e,[t,n]){return t!==this.key&&(L(e),this.key=t),n}}),ve=class{constructor(){this.displaceable=!1,this.leash=null,this.pendingNotice=null,this.onDisplaced=null}opening(e,t){if(e){this.breakLeash(`displaced`);let e=this.onDisplaced;this.onDisplaced=null,e?.()}this.displaceable=t.displaceable===!0,this.onDisplaced=t.onDisplaced??null}closed(e){if(this.displaceable=!1,this.onDisplaced=null,this.pendingNotice=null,!e)return;let t=this.leash;this.leash=null,t?.onResolve()}ownsPendingWork(e){return e&&!this.displaceable}wait(e,t){this.breakLeash(`superseded`),this.leash={onResolve:e,onBroken:t}}towerSwapped(){this.breakLeash(`tower-swapped`)}deferNotice(e,t=`bad`){this.pendingNotice={text:e,kind:t}}takeNotice(){let e=this.pendingNotice;return this.pendingNotice=null,e}breakLeash(e){let t=this.leash;this.leash=null,t?.onBroken(e)}},ye=`a[href], button:not([disabled]), input:not([disabled]):not([type=hidden]), select:not([disabled]), textarea:not([disabled]), [tabindex]`;function be(e,t){if(e.tabIndex<0||e.closest(`[hidden], [inert]`))return!1;let n=e.closest(`fieldset[disabled]`);if(n&&!n.querySelector(`:scope > legend`)?.contains(e)||typeof e.checkVisibility==`function`&&!e.checkVisibility())return!1;if(e instanceof HTMLInputElement&&e.type===`radio`&&e.name!==``){let n=[...t.querySelectorAll(`input[type=radio]`)].filter(t=>t.name===e.name&&t.form===e.form&&!t.disabled);return e===(n.find(e=>e.checked)??n[0])}return!0}function xe(e){return[...e.querySelectorAll(ye)].filter(t=>be(t,e))}function Se(e,t){if(t.key!==`Tab`||t.ctrlKey||t.altKey||t.metaKey||t.defaultPrevented)return;let n=xe(e);if(n.length===0)return;let r=n[0],i=n[n.length-1],a=e.ownerDocument.activeElement,o=a instanceof HTMLElement&&e.contains(a)&&a!==e,s=t.shiftKey?r:i;o&&a!==s||(t.preventDefault(),(t.shiftKey?i:r).focus())}var Ce=`verticopolis-modal-title`;function we(e){let t=e.pointerType;return t===`touch`||t===`pen`}function Te(e,t){let n=t===`bad`;return O`<p class=${n?`modal-notice`:`modal-notice modal-notice-calm`} role=${n?`alert`:`status`}>${e}</p>`}function Ee(e,t,n,r){let i=n?O`<button type="button" class="modal-x btn xs" aria-label="Close" tabindex="-1" @click=${r}>✕</button>`:w,a=t?_e(t.serial,Te(t.text,t.kind)):w;return O`<div class="modal-box win win-closable"><h2 class="win-title"><span id=${Ce}>${e.title}</span>${i}</h2>${a}${e.body}</div>`}var z=class{constructor(e,t){this.dialog=e,this.deps=t,this.precedence=new ve,this.view=null,this.notice=null,this.serial=0,this.closeShown=!1,this.touched=!1,this.openedAt=-1/0,this.clock=()=>this.deps.now?this.deps.now():performance.now(),this.cancel=()=>{this.dialog.dispatchEvent(new Event(`cancel`,{cancelable:!0}))},e.addEventListener(`keydown`,t=>Se(e,t));let n=()=>{this.touched=!0};e.addEventListener(`input`,n),e.addEventListener(`change`,n),e.addEventListener(`click`,e=>{we(e)&&this.clock()-this.openedAt<400&&(e.preventDefault(),e.stopPropagation())},{capture:!0})}open(e,t={}){let n=this.dialog,r=n.open;this.view=null,this.notice=null,this.closeShown=!1,this.touched=!1,C(w,n),this.precedence.opening(r,t);let i=this.precedence.takeNotice();return i&&(this.notice={...i,serial:++this.serial}),this.view=e,this.draw(),this.openedAt=this.clock(),n.setAttribute(`aria-labelledby`,Ce),!n.open&&!this.deps.gameStopped()&&n.showModal(),this.closeShown=!0,this.draw(),n.onclick=e=>{e.target===n&&!this.touched&&this.close()},n.oncancel=()=>this.close(),n.querySelector(`:scope > .modal-box`)}render(e){this.view&&(this.view=e,this.draw())}close(){let e=this.dialog,t=e.open;t&&e.close(),this.view=null,this.notice=null,C(w,e),e.removeAttribute(`aria-labelledby`),this.precedence.closed(t)}say(e,t=!0,n=`bad`){this.dialog.open?this.view?(t||!this.notice)&&(this.notice={text:e,kind:n,serial:++this.serial},this.draw()):t&&this.precedence.deferNotice(e,n):this.deps.toast(e,n)}draw(){this.view&&C(Ee(this.view,this.notice,this.closeShown,this.cancel),this.dialog)}},B=e=>`${String(e).padStart(2,`0`)}:00`,De=e=>e<1;function Oe(e){let t=[];for(let n=0;n<e.length;){let r=n;for(;r+1<e.length&&e[r+1]===e[r]+1;)r++;t.push(r>n?`${B(e[n])}–${B(e[r])}`:B(e[n])),n=r+1}return t.join(`, `)}function ke(e){if(e.length===0)return``;let t=[...e].sort((e,t)=>e-t);return t.length===1?` Most riders board at Floor ${R(t[0])}.`:t.every((e,n)=>n===0||e===t[n-1]+1)?` Most riders board on floors ${R(t[0])}–${R(t[t.length-1])}.`:` Most riders board on floors ${t.map(R).join(`, `)}.`}function Ae(e,t,n,r=!0){let i=t.proposal;return t.status!==`available`||!i?null:(e.activeCars={weekday:i.weekday?[...i.weekday]:[...e.activeCars.weekday??n()],weekend:i.weekend?[...i.weekend]:[...e.activeCars.weekend??n()]},r&&(e.homeFloors=[...i.homeFloors]),[t.weekday.warm?`weekday`:null,t.weekend.warm?`weekend`:null].filter(e=>e!==null))}function je(e){return`Auto-tuned the ${e.join(` and `)} ${e.length>1?`schedules`:`schedule`} and staging to measured demand.`}function Me(e){return e?`Auto on. The car counts re-tune every morning from measured traffic.`:`Auto off. The car counts stay as you set them.`}function Ne(e){let t=e.scheduleAssist;return{presets:t,autoTune:t,advice:t,rawGridDefault:!t}}var Pe=.15;function Fe(e){if(!e||e.size===0)return[];let t=0;for(let n of e.values())t+=n;return t<=0?[]:[...e.entries()].filter(([,e])=>e/t>=Pe).sort((e,t)=>t[1]-e[1]||e[0]-t[0]).slice(0,3).map(([e])=>e)}var V=F(class extends N{constructor(e){if(super(e),e.type!==P.PROPERTY&&e.type!==P.ATTRIBUTE&&e.type!==P.BOOLEAN_ATTRIBUTE)throw Error("The `live` directive is not allowed on child or event bindings");if(!I(e))throw Error("`live` bindings can only contain a single expression")}render(e){return e}update(e,[t]){if(t===D||t===w)return t;let n=e.element,r=e.name;if(e.type===P.PROPERTY){if(t===n[r])return D}else if(e.type===P.BOOLEAN_ATTRIBUTE){if(!!t===n.hasAttribute(r))return D}else if(e.type===P.ATTRIBUTE&&n.getAttribute(r)===t+``)return D;return L(e),t}}),H=new WeakMap;function Ie(e){e&&(clearTimeout(e.start),e.repeat!==void 0&&clearInterval(e.repeat),e.repeat=void 0)}function Le(e){return t=>{if(t.button!==0||!t.currentTarget)return;let n=t.currentTarget;Ie(H.get(n));let r={repeated:!1,repeat:void 0,start:setTimeout(()=>{r.repeat=setInterval(()=>{if(n.disabled||!n.isConnected)return Ie(r);r.repeated=!0,e()},150)},400)};H.set(n,r)}}function Re(e){let t=e.currentTarget;if(!t)return;let n=H.get(t);n&&(Ie(n),setTimeout(()=>{H.get(t)===n&&H.delete(t)},0))}function ze(e){return t=>{let n=t.currentTarget?H.get(t.currentTarget):void 0;t.currentTarget&&H.delete(t.currentTarget),Ie(n),n?.repeated?t.preventDefault():e()}}var Be={rush:`Rush`,balanced:`Balanced`,feeder:`Feeder`};function Ve(e){return(e.day===`weekend`?e.schedule.activeCars.weekend:e.schedule.activeCars.weekday)??[]}var He=e=>e.schedule.autoTune;function Ue(e){let t=e.selectedHour,n=e.rangeEnd??t;return t<=n?[t,n]:[n,t]}function We(e,t,n,r,i){return O`<span class="es-stepper">
    <button type="button" class="btn es-sq" aria-label=${i[0]} ?disabled=${!t}
      @pointerdown=${Le(()=>r(-1))} @pointerup=${Re} @pointercancel=${Re}
      @pointerleave=${Re} @click=${ze(()=>r(-1))}>–</button>
    <span class="es-val">${e}</span>
    <button type="button" class="btn es-sq" aria-label=${i[1]} ?disabled=${!n}
      @pointerdown=${Le(()=>r(1))} @pointerup=${Re} @pointercancel=${Re}
      @pointerleave=${Re} @click=${ze(()=>r(1))}>+</button>
  </span>`}var Ge=e=>[0,1,2,3].map(t=>Math.round(t*e/4));function Ke(e,t,n){let r=Ve(t),[i,a]=Ue(t),o=r[t.selectedHour]??e.cars,s=i===a?`Hour ${B(i)}`:`Hours ${B(i)}–${B(a)}`,c=He(t),l=t=>e.hourly?Math.max(0,Math.min(1,e.hourly[t]??0)):void 0;return O`
    <div class="es-strip-wrap">
      <div class="es-strip-head"><span class="es-heading">Cars on shift by hour</span>
        <span class="es-fleet">${o} on shift at ${B(t.selectedHour)}, ${e.cars} installed</span></div>
      <div class="es-strip">
        <div class="es-strip-inner">
          <div class="es-strip-bars" role="group" aria-label="Cars on shift by hour, ${t.day}">
            ${Array.from({length:Math.max(0,e.cars-1)},(t,n)=>O`<span
              class="es-gridline" style="bottom:${(n+1)/e.cars*100}%"></span>`)}
            ${r.map((r,o)=>{let s=l(o),u=e.cars>0?r/e.cars*100:0,d=s===void 0?void 0:s*100;return O`
              <button type="button" class="es-bar${o>=i&&o<=a?` sel`:``}" role="slider"
                aria-label="${t.day} ${B(o)}, ${r} of ${e.cars} cars"
                aria-valuemin="0" aria-valuemax=${e.cars} aria-valuenow=${r}
                @click=${e=>n.onSelectHour(o,!!e.shiftKey)}
                aria-readonly=${c?`true`:w}
                @keydown=${e=>{(e.key!==`ArrowUp`&&e.key!==`ArrowDown`||c)&&e.key!==`ArrowLeft`&&e.key!==`ArrowRight`||(e.preventDefault(),n.onBarKey(o,e.key))}}>
                <span class="es-bar-fill" style="height:${u}%"></span>
                ${d!==void 0&&u>d?O`<span class="es-bar-over" style="bottom:${d}%;height:${u-d}%"></span>`:w}
                ${d===void 0?w:O`<span class="es-bar-demand" style="bottom:${d}%"></span>`}
                <span class="es-bar-n">${r}</span>
              </button>`})}
          </div>
          <div class="es-strip-axis" aria-hidden="true">
            ${Ge(e.limits.hours).map(t=>O`<span class="es-axis-tick" style="left:${t/e.limits.hours*100}%">${t}</span>`)}
          </div>
        </div>
      </div>
      ${e.hourly?O`<p class="es-hint es-legend">Dashes mark measured demand; the pale bar top is spare capacity.</p>`:w}
      <p class="es-hint es-touch-hint">Tap an hour, then set its cars with − and +. A second tap spans hours.</p>
      <div class="es-row es-strip-step">
        <span>${s}</span>
        ${We(O`${o} car${o===1?``:`s`}`,!c&&o>0,!c&&o<e.cars,n.onHourStep,[`fewer cars`,`more cars`])}
      </div>
    </div>`}function qe(e,t,n){let r=t.schedule.waitingCarResponse,i=t.schedule.standardFloorDeparture;return O`
    <div class="es-row es-spread">
      <span>Waiting Car Response</span>
      ${We(O`${r}`,r>0,r<e.limits.waitingCarResponseMax,n.onWcrStep,[`lower`,`raise`])}
    </div>
    <p class="es-hint">${r===0?`Idle cars answer the nearest call.`:`Higher holds idle cars in place longer.`}</p>
    <div class="es-row es-spread">
      <span>Standard Floor Departure</span>
      ${We(O`${i} sec`,i>0,i<e.limits.floorDepartureMax,n.onSfdStep,[`lower`,`raise`])}
    </div>
    <p class="es-hint">Longer holds a car at each stop; fewer trips, steadier loading.</p>`}function Je(e,t){return e.expressRule?e.expressRule.caption:t.some(e=>De(e.floor))?t.some(e=>De(e.floor)&&e.toggles)?`Stops at every lobby and basement floor; a basement stop can be turned off`:`Stops at every lobby and basement floor`:`Serves all lobbies and sky lobbies`}function Ye(e,t,n){if(t.toggles)return O`<span class="es-cell-serve"><input type="checkbox" aria-label="Serve floor ${R(t.floor)}"
      .checked=${V(t.served)} @change=${e=>n.onServe(t.floor,e.target.checked)} /></span>`;if(t.served&&t.endpoint)return O`<span class="es-cell-serve es-always" title="The top and bottom stay connected: endpoints always stop">✓</span>`;if(t.served&&t.lobby)return O`<span class="es-cell-serve es-always" title="An express always stops at its lobbies">✓</span>`;let r=e.expressRule?.passes??`An express stops only at lobbies above ground`;return O`<span class="es-cell-serve" title="${r}"></span>`}function Xe(e,t,n){let r=t.schedule.homeFloors,i=t.base===1?`Home all cars at the lobby`:`Home all cars at Floor ${R(t.base)}`;return O`
    <div class="es-floors">
      <div class="es-row es-heading-row"><span class="es-heading">Serviced floors and home cars</span></div>
      ${e.isExpress?O`<p class="es-hint">${Je(e,t.floors)}</p>`:w}
      <div class="es-row es-quick">
        ${e.isExpress?w:O`<button type="button" class="btn" @click=${n.onExpressStops}>Express (lobbies)</button>
              <button type="button" class="btn" @click=${n.onAllStops}>All stops</button>`}
        <button type="button" class="btn" @click=${n.onHomeAllBase}>${i}</button>
        <button type="button" class="btn" @click=${n.onStageUpTower}>Stage upper half up-tower</button>
      </div>
      <div class="es-grid" role="group" aria-label="Serviced floors and per-car home floors">
        <div class="es-grid-head es-grid-row" aria-hidden="true">
          <span class="es-cell-floor">Floor</span>
          <span class="es-cell-serve">Serve</span>
          <span class="es-cell-cars">Home car(s)</span>
        </div>
        ${t.floors.map(i=>{let a=i.floor===t.base,o=Ye(e,i,n);return O`
          <div class="es-grid-row${i.served?``:` es-skipped`}">
            <span class="es-cell-floor">${a?O`<span class="es-base" title="Base floor: unhomed cars wait here">◎</span>`:w}${R(i.floor)}${i.lobby?O`<span class="es-lobby-mark" title="Lobby floor">L</span>`:w}${t.originFloors.includes(i.floor)?O`<span class="es-origin" role="img" aria-label="Demand hotspot: many riders board here at the busiest ${t.day} hour" title="Demand hotspot: many riders board here at the busiest ${t.day} hour">▲</span>`:w}</span>
            ${o}
            <span class="es-cell-cars">
              ${i.served?Array.from({length:e.cars},(e,t)=>{let a=r[t]===i.floor;return O`<button type="button" class="es-chip${a?` on`:``}"
                      aria-label="Home car ${t+1} at floor ${R(i.floor)}" aria-pressed=${a}
                      @click=${()=>n.onHomeSet(t,i.floor)}>${t+1}</button>`}):w}
            </span>
          </div>`})}
      </div>
    </div>`}function Ze(e,t){return e.ux.autoTune?e.tuneStatus===`no-cars`?`This shaft has no cars to tune.`:He(t)?e.canTune?`Auto re-tunes the car counts every morning from measured traffic. Uncheck Auto to set them by hand.`:`Auto starts once this shaft has measured a day of traffic.`:e.tuneStatus===`insufficient-data`?`Auto-tune needs a day or two of measured traffic first.`:e.canTune&&!e.hasMeasured?`No measured ${t.day} traffic yet; Auto-tune adjusts only measured days.`:``:``}function Qe(e,t,n){let r=He(t),i=Ze(e,t);return O`
    <div class="es-row es-presets">
      ${[`rush`,`balanced`,`feeder`].map(t=>O`
        <button type="button" class="btn${t===e.recommended?` es-rec`:``}" ?disabled=${r} @click=${()=>n.onPreset(t)}
          title=${t===e.recommended?`Recommended for this shaft`:``}>${Be[t]}</button>`)}
      ${e.ux.autoTune&&!r?O`<button type="button" class="btn es-autotune" ?disabled=${!e.canTune} @click=${n.onAutoTune}>Auto-tune</button>`:w}
      ${e.ux.autoTune?O`<label class="es-auto" title="Re-tune the car counts every morning from measured traffic"><input type="checkbox"
            .checked=${V(t.schedule.autoTune)} @change=${n.onAutoToggle} /> Auto</label>`:w}
    </div>
    ${i?O`<p class="es-hint">${i}</p>`:w}`}function $e(e,t,n){let r=Ke(e,t,n);return{title:e.title,body:O`
      <div class="es-body">
        <div class="es-row es-day">
          <span class="es-daypair" role="group" aria-label="Day type">
            <button type="button" class="btn${t.day===`weekday`?` es-on`:``}" aria-pressed=${t.day===`weekday`} @click=${()=>n.onDay(`weekday`)}>Weekday</button>
            <button type="button" class="btn${t.day===`weekend`?` es-on`:``}" aria-pressed=${t.day===`weekend`} @click=${()=>n.onDay(`weekend`)}>Weekend</button>
          </span>
          <button type="button" class="btn es-allcars" ?disabled=${He(t)} @click=${n.onAllCars}
            aria-label="All ${e.cars} car${e.cars===1?``:`s`}, all hours, both day types"
            title="Sets every hour of both Weekday and Weekend to the full fleet">All ${e.cars} car${e.cars===1?``:`s`}, all hours</button>
        </div>

        ${e.ux.presets?Qe(e,t,n):w}

        <!-- Positioning-first: the floors grid (staging + the folded-in stops) leads. -->
        ${Xe(e,t,n)}

        ${qe(e,t,n)}

        <!-- The count grid: primary in Classic (rawGridDefault), behind Advanced in Modern. -->
        ${e.ux.rawGridDefault?r:O`<details class="es-adv" ?open=${t.advancedOpen}>
              <summary @click=${e=>{e.preventDefault(),n.onToggleAdvanced()}}>Cars on shift by hour (Advanced)</summary>
              ${t.advancedOpen?r:w}
            </details>`}

        ${e.ux.advice&&t.adviceMsg?O`<p class="es-advice" aria-live="polite">${t.adviceMsg}</p>`:w}
        <div class="es-sim" aria-live="polite">${t.simMsg}</div>
      </div>
      <div class="modal-actions modal-footer">
        ${t.dirty?O`<span class="modal-warn" role=${t.cancelArmed?`alert`:`status`}>${t.cancelArmed?`You have unsaved changes. Press again to discard them.`:`You have unsaved changes.`}</span>`:w}
        <button class="btn" data-act="close" @click=${n.onCancel}>${t.cancelArmed?`Discard changes?`:`Cancel`}</button>
        <button class="btn primary" data-act="apply" @click=${n.onOk}>OK</button>
      </div>`}}var et={rush:`Rush`,balanced:`Balanced`,feeder:`Feeder`};function tt(e,t,n){let r=t.autoTune({},t.initialWeekend),i=()=>r.weekday.warm,a=()=>r.weekend.warm,o=()=>t.stops.read(),s=e=>e.filter(e=>e.served).map(e=>e.floor).sort((e,t)=>e-t),c=e=>{if(t.origins&&v())return(h.day===`weekend`?t.origins.weekend:t.origins.weekday)[(e%t.limits.hours+t.limits.hours)%t.limits.hours]},l=o(),u=t.facts({homeFloors:t.current?.homeFloors?[...t.current.homeFloors]:void 0},t.initialWeekend),d=u.staging?.baseLobby??t.bottom,f=()=>Array(t.limits.hours).fill(t.cars),p=e=>{let n=f();if(e)for(let r=0;r<t.limits.hours;r++)Number.isFinite(e[r])&&(n[r]=Math.max(0,Math.min(t.cars,Math.floor(e[r]))));return n},m=e=>{let n=t.current?.homeFloors?.[e];return n!==void 0&&Number.isFinite(n)?n:d},h={day:t.initialWeekend?`weekend`:`weekday`,selectedHour:Math.min(t.initialWeekend?12:17,t.limits.hours-1),rangeEnd:null,advancedOpen:!1,cancelArmed:!1,dirty:!1,floors:l,base:d,schedule:{activeCars:{weekday:p(t.current?.activeCars?.weekday),weekend:p(t.current?.activeCars?.weekend)},homeFloors:u.homeFloors.length===t.cars?[...u.homeFloors]:Array.from({length:t.cars},(e,t)=>m(t)),waitingCarResponse:t.current?.waitingCarResponse??0,standardFloorDeparture:t.current?.standardFloorDeparture??t.limits.floorDepartureDefault,autoTune:t.ux.autoTune&&!!t.current?.autoTune},adviceMsg:``,simMsg:``,originFloors:[]},g=!!t.current?.homeFloors&&t.current.homeFloors.length>0,_=!1,v=()=>h.day===`weekend`?a():i(),y=()=>(h.day===`weekend`?r.weekend:r.weekday).curve??void 0,b={title:t.title,ux:t.ux,isExpress:t.isExpress,expressRule:t.expressRule,cars:t.cars,limits:t.limits,hasMeasured:v(),hourly:y(),canTune:r.status===`available`,tuneStatus:r.status,recommended:null},x=e=>t.announce?.(e),S=()=>({...h.schedule,homeFloors:g?h.schedule.homeFloors:void 0}),C=!1,w=()=>JSON.stringify(h.schedule),T=``,E=()=>{let e=h.day===`weekend`;r=t.autoTune(S(),e),b.hasMeasured=v(),b.hourly=y(),b.canTune=r.status===`available`,b.tuneStatus=r.status;let n=t.facts(h.schedule,e);b.recommended=n.recommended;let i=t.ux.advice&&n.advice.status===`ready`?n.advice:null,a=i!==null&&(i.over.length>0||i.short.length>0);if(C=a,!i)h.adviceMsg=``;else if(!a)h.adviceMsg=`Measured demand and your schedule line up.`;else{let e=[];i.over.length&&e.push(`over-staffed ${Oe(i.over)}`),i.short.length&&e.push(`short at ${Oe(i.short)}`),h.adviceMsg=`This shaft is ${e.join(` and `)} on ${h.day}s.`}let o=n.staging;if(o&&(h.base=o.baseLobby),n.homeFloors.length===t.cars&&(h.schedule.homeFloors=[...n.homeFloors]),!o){h.simMsg=``,h.originFloors=[],T=w();return}let l=o.baseLobby===1?`at the lobby`:`at Floor ${R(o.baseLobby)} (the base)`,u=o.measured?`Busiest ${h.day} hour ${B(o.peakHour)}`:`No measured ${h.day} peak yet; at the ${B(o.peakHour)} down-rush`,d=new Set(s(h.floors)),f=c(o.peakHour),p=f&&new Map([...f].filter(([e])=>d.has(e)));h.originFloors=Fe(p||void 0),h.simMsg=`${u}: ${o.upTowerCars} staged up-tower, ${o.lobbyCars} ${l}, ${o.activeAtPeak} of ${t.cars} cars on shift.`+ke(h.originFloors),T=w()};function D(){L.isConnected&&e.render($e(b,h,I))}let O=()=>{!t.ux.rawGridDefault&&t.ux.advice&&!h.advancedOpen&&C&&(h.advancedOpen=!0)},k=()=>{w()!==T&&(h.dirty=!0),h.cancelArmed=!1,E(),O(),D()},A=()=>{h.floors=o(),h.cancelArmed=!1,E(),O(),D()},j=()=>h.day===`weekend`?h.schedule.activeCars.weekend:h.schedule.activeCars.weekday,M=()=>{let e=h.selectedHour,t=h.rangeEnd??e;return e<=t?[e,t]:[t,e]},N=e=>{L.querySelectorAll(`.es-bar`)[e]?.focus()},P=typeof matchMedia==`function`&&matchMedia(`(pointer: coarse)`).matches,F=!1,I={onDay:e=>{h.day=e,h.rangeEnd=null,F=!1,h.cancelArmed=!1,E(),D()},onSelectHour:(e,t)=>{let n=P&&F&&h.rangeEnd===null&&e!==h.selectedHour;t||n?h.rangeEnd=e:(h.selectedHour=e,h.rangeEnd=null,F=!0),D()},onBarKey:(e,n)=>{if(n===`ArrowUp`||n===`ArrowDown`){h.selectedHour=e,h.rangeEnd=null;let r=j(),i=n===`ArrowUp`?1:-1;r[e]=Math.max(0,Math.min(t.cars,(r[e]??t.cars)+i)),k(),N(e)}else if(n===`ArrowLeft`||n===`ArrowRight`){let r=Math.max(0,Math.min(t.limits.hours-1,e+(n===`ArrowRight`?1:-1)));h.selectedHour=r,h.rangeEnd=null,D(),N(r)}},onHourStep:e=>{let n=j(),[r,i]=M();for(let a=r;a<=i;a++)n[a]=Math.max(0,Math.min(t.cars,(n[a]??t.cars)+e));k()},onWcrStep:e=>{let n=Math.max(0,Math.min(t.limits.waitingCarResponseMax,h.schedule.waitingCarResponse+e));h.schedule.waitingCarResponse=n,x(n===0?`Waiting Car Response: 0. Idle cars answer the nearest call.`:`Waiting Car Response set to ${n}. Higher holds idle cars in place longer.`),k()},onSfdStep:e=>{let n=Math.max(0,Math.min(t.limits.floorDepartureMax,h.schedule.standardFloorDeparture+e*t.limits.floorDepartureStep));h.schedule.standardFloorDeparture=n,x(`Standard Floor Departure: ${n} seconds.`),k()},onServe:async(e,n)=>{if(await t.stops.setServe(e,n),!L.isConnected)return;A();let r=h.floors.find(t=>t.floor===e)?.served,i=R(e);x(r===n?n?`Floor ${i} served.`:`Floor ${i} skipped.`:`Floor ${i} must stay a stop.`)},onExpressStops:async()=>{await t.stops.expressStops(),L.isConnected&&(x(`Stops set to lobbies only.`),A())},onAllStops:async()=>{await t.stops.allStops(),L.isConnected&&(x(`Stopping at every floor.`),A())},onHomeSet:(e,t)=>{h.schedule.homeFloors[e]!==t&&(h.schedule.homeFloors[e]=t,g=!0,k())},onHomeAllBase:()=>{h.schedule.homeFloors=h.schedule.homeFloors.map(()=>h.base),g=!0,k()},onStageUpTower:()=>{let e=t.preset(`stage-up-tower`);e.status===`available`&&(h.schedule.homeFloors=[...e.homeFloors],g=!0,k())},onAllCars:()=>{h.schedule.activeCars={weekday:f(),weekend:f()},x(`All ${t.cars} cars now run every hour, both day types.`),k()},onPreset:e=>{let n=t.preset(e);n.status===`available`&&(h.schedule.activeCars={weekday:n.weekday?[...n.weekday]:f(),weekend:n.weekend?[...n.weekend]:f()},g||(h.schedule.homeFloors=[...n.homeFloors]),x(`Applied the ${et[e]??`Feeder`} schedule.`),k())},onAutoTune:()=>{let e=t.autoTune(S(),h.day===`weekend`),n=Ae(h.schedule,e,f);n?(x(je(n)),k()):e.status===`insufficient-data`&&x(`Auto-tune needs a day or two of measured traffic first.`)},onAutoToggle:()=>{h.schedule.autoTune=!h.schedule.autoTune,h.schedule.autoTune&&Ae(h.schedule,t.autoTune(S(),h.day===`weekend`),f,!g),x(Me(h.schedule.autoTune)),k()},onToggleAdvanced:()=>{h.advancedOpen=!h.advancedOpen,D()},onOk:()=>{_||(_=!0,n.apply({activeCars:{weekday:[...h.schedule.activeCars.weekday],weekend:[...h.schedule.activeCars.weekend]},waitingCarResponse:h.schedule.waitingCarResponse,standardFloorDeparture:h.schedule.standardFloorDeparture,homeFloors:[...h.schedule.homeFloors],autoTune:h.schedule.autoTune}).finally(()=>L.isConnected&&e.close()))},onCancel:()=>{h.dirty&&!h.cancelArmed?(h.cancelArmed=!0,D()):e.close()}};E(),O();let L=e.open($e(b,h,I)),ee=e.dialog;ee.oncancel=e=>{h.dirty&&!h.cancelArmed&&e.preventDefault(),I.onCancel()},ee.onclick=e=>{e.target===ee&&I.onCancel()}}var nt={hours:24,waitingCarResponseMax:30,floorDepartureMax:60,floorDepartureStep:2,floorDepartureDefault:48},rt=4,U=12,it=[1];function at(e){return e===8||e===17?1:e>=7&&e<=19?.5:.1}var ot=Array.from({length:nt.hours},(e,t)=>at(t)),st={status:`available`,weekday:{warm:!0,sampledHours:nt.hours,curve:ot},weekend:{warm:!1,sampledHours:0,curve:null},proposal:{weekday:ot.map(e=>Math.max(1,Math.round(e*rt))),weekend:null,homeFloors:[1,1,6,12],homesSeeded:!0}},ct={status:`available`,recommended:`rush`,advice:{status:`ready`,over:[1,2,3],short:[]},staging:{measured:!0,peakHour:8,activeAtPeak:rt,upTowerCars:0,lobbyCars:rt,topLobby:1,baseLobby:1},homeFloors:[]};function lt(e){let t=new Set(Array.from({length:U},(e,t)=>t+1));t.delete(7);let n=()=>Array.from({length:U},(e,t)=>U-t).map(e=>({floor:e,served:t.has(e),lobby:it.includes(e),endpoint:e===1||e===U,toggles:e!==1&&e!==U})),r=()=>{for(let e=1;e<=U;e++)t.add(e)};tt(e,{title:`Schedule: Standard Elevator (floors 1-12)`,ux:Ne({scheduleAssist:!0}),isExpress:!1,cars:rt,limits:nt,bottom:1,top:U,stops:{read:n,setServe:async(e,n)=>{n?t.add(e):t.delete(e)},expressStops:async()=>{t.clear();for(let e of[1,U,...it])t.add(e)},allStops:async()=>r()},autoTune:()=>st,facts:()=>ct,preset:()=>({status:`available`,weekday:st.proposal.weekday,weekend:null,homeFloors:[1,1,6,12]}),initialWeekend:!1},{apply:async()=>{}})}function ut(e){let t=[0,1,15],n=new Set(t);tt(e,{title:`Schedule: Express Elevator (floors B1-15)`,ux:Ne({scheduleAssist:!1}),isExpress:!0,expressRule:{caption:`Stops at the ground floor, every 15th floor and every basement; any of those stops can be turned off`,passes:`An express stops only at the ground floor, every 15th floor and the basements`},cars:2,limits:nt,bottom:0,top:15,stops:{read:()=>Array.from({length:16},(e,t)=>15-t).map(e=>({floor:e,served:n.has(e),lobby:e===1||e===15,endpoint:e===0||e===15,toggles:t.includes(e)})),setServe:async(e,t)=>{t?n.add(e):n.delete(e)},expressStops:async()=>{},allStops:async()=>{}},autoTune:()=>({status:`unavailable-in-mode`,weekday:st.weekend,weekend:st.weekend,proposal:null}),facts:()=>({status:`available`,recommended:null,advice:{status:`unavailable-in-mode`,over:[],short:[]},staging:null,homeFloors:[]}),preset:()=>({status:`unavailable-in-mode`,weekday:null,weekend:null,homeFloors:[]}),initialWeekend:!1},{apply:async()=>{}})}function dt(){let e=null;return O`<div class="g-row">
      <button type="button" class="btn" @click=${()=>e&&lt(e)}>A Modern elevator…</button>
      <button type="button" class="btn" @click=${()=>e&&ut(e)}>
        A Classic express…
      </button>
    </div>
    <dialog id="modal" ${j(t=>{t instanceof HTMLDialogElement&&!e&&(e=new z(t,{gameStopped:()=>!1,toast:()=>void 0}))})}></dialog>`}var ft=class{constructor(e=()=>se(()=>import(`./ToneAudioEngine.Duct6edA.js`),__vite__mapDeps([0,1]))){this.loadEngine=e,this.muted=!1,this.musicVolume=1,this.ambienceVolume=1,this.sfxVolume=1,this.musicDucked=!1,this.away=!1,this.program=`game`,this.style=`original`,this.started=!1,this.impl=null,this.loading=!1,this.generation=0,this.lastFocus=null,this.handover=null,this.pendingCue=null}start(){if(this.impl){this.impl.start(),this.started=this.impl.started;return}if(this.loading)return;let e=globalThis;if(e.AudioContext===void 0&&e.webkitAudioContext===void 0)return;this.loading=!0;let t=++this.generation;this.loadEngine().then(({ToneAudioEngine:e})=>{if(t!==this.generation)return;this.loading=!1;let n=new e;this.impl=n,n.setMuted(this.muted),n.setVolumes(this.heardMusic(),this.ambienceVolume,this.sfxVolume),n.setProgram(this.program),n.setStyle(this.style),this.handover&&n.continueMusic(this.handover.seconds,this.handover.asOf),this.handover=null,n.setAway(this.away),n.start(),this.started=n.started,this.lastFocus&&n.update(this.lastFocus);let r=this.takePendingCue();r&&n.sfx(r)}).catch(()=>{t===this.generation&&(this.loading=!1,this.pendingCue=null)})}setMuted(e){this.muted=e,this.impl?.setMuted(e)}setAway(e){this.away=e,this.impl?.setAway(e)}setProgram(e){this.program=e,this.impl?.setProgram(e)}setStyle(e){this.style=e,this.impl?.setStyle(e)}get musicTime(){return this.impl?.musicTime??null}continueMusic(e,t){Number.isFinite(e)&&Number.isFinite(t)&&(this.impl?this.impl.continueMusic(e,t):this.handover={seconds:e,asOf:t})}setVolumes(e,t,n){this.musicVolume=gt(e,this.musicVolume),this.ambienceVolume=gt(t,this.ambienceVolume),this.sfxVolume=gt(n,this.sfxVolume),this.impl?.setVolumes(this.heardMusic(),this.ambienceVolume,this.sfxVolume)}setMusicDucked(e){e!==this.musicDucked&&(this.musicDucked=e,this.impl?.setVolumes(this.heardMusic(),this.ambienceVolume,this.sfxVolume))}heardMusic(){return this.musicDucked?this.musicVolume*ht:this.musicVolume}update(e){this.lastFocus=e,this.impl?.update(e)}sfx(e){this.impl?this.impl.sfx(e):this.loading&&(this.pendingCue={name:e,at:mt()})}takePendingCue(){let e=this.pendingCue;return this.pendingCue=null,e&&mt()-e.at<=pt?e.name:null}dispose(){this.generation++,this.loading=!1,this.pendingCue=null,this.handover=null,this.impl?.dispose(),this.impl=null,this.started=!1}},pt=1e3,mt=()=>performance.now(),ht=.5;function gt(e,t){return Number.isFinite(e)?Math.max(0,Math.min(1,e)):t}function _t(e,t){let{win:n,doc:r}=e,i=()=>r.visibilityState!==`visible`||!r.hasFocus(),a=i();t(a);let o=()=>{let e=i();e!==a&&(a=e,t(a))};return n.addEventListener(`blur`,o),n.addEventListener(`focus`,o),r.addEventListener(`visibilitychange`,o),()=>{n.removeEventListener(`blur`,o),n.removeEventListener(`focus`,o),r.removeEventListener(`visibilitychange`,o)}}var vt=[{name:`click`,label:`Click`},{name:`build`,label:`Build`},{name:`sell`,label:`Sell`},{name:`money`,label:`Money`},{name:`promote`,label:`Promotion`},{name:`notify`,label:`Notice`},{name:`error`,label:`Error`},{name:`tick`,label:`Countdown tick`}],yt=[{program:`splash`,style:`original`,label:`Title music`},{program:`game`,style:`original`,label:`Tower music`},{program:`splash`,style:`lobby`,label:`Title music, lobby`},{program:`game`,style:`lobby`,label:`Tower music, lobby`}],bt=[{label:`Lobby`,focus:{dominant:`lobby`}},{label:`Offices`,focus:{dominant:`office`,hour:11}},{label:`Condos`,focus:{dominant:`condo`,hour:18}},{label:`Hotel`,focus:{dominant:`hotelDouble`,hour:21,night:!0}},{label:`Restaurants`,focus:{dominant:`restaurant`,hour:19}},{label:`Shops`,focus:{dominant:`shop`,hour:15}},{label:`Cinema`,focus:{dominant:`cinema`,hour:20}},{label:`Metro`,focus:{dominant:`metro`,centerFloor:-9}},{label:`Street`,focus:{dominant:`outside`,centerFloor:1}},{label:`Street in the rain`,focus:{dominant:`outside`,centerFloor:1,weather:`rain`}},{label:`Whole tower`,focus:{dominant:`office`,zoom:.1}}],xt={centerFloor:5,dominant:`lobby`,night:!1,zoom:2,weather:`clear`,hour:12,crowd:.7},St=250,Ct=e=>O`<button type="button" class="btn" aria-pressed=${e.pressed===void 0?w:String(e.pressed)} @click=${e.onPress}>${e.label}</button>`,wt=(e,t)=>O`<div class="g-sound-row"><h3>${e}</h3><div class="g-row" role="group" aria-label=${e}>${t.map(Ct)}</div></div>`;function Tt(e){let t=new ft;_t({win:window,doc:document},e=>t.setAway(e));let n=0,r=0,i=xt,a=null,o=null,s=null,c=()=>{t.start(),t.setVolumes(n,r,1)},l=vt.map(({name:e,label:n})=>({label:n,onPress:()=>{c(),t.sfx(e)}})),u=yt.map(({program:e,style:r,label:i})=>({label:i,onPress:()=>{n=1,t.setProgram(e),t.setStyle(r),c(),o=i,m()}})),d={label:`Stop music`,onPress:()=>{n=0,c(),o=null,m()}},f=bt.map(({label:e,focus:n})=>({label:e,onPress:()=>{r=1,i={...xt,...n},c(),t.update(i),a??=setInterval(()=>t.update(i),St),s=e,m()}})),p={label:`Stop ambience`,onPress:()=>{r=0,c(),a!==null&&clearInterval(a),a=null,s=null,m()}};function m(){let t=u.map(e=>({...e,pressed:e.label===o})),n=f.map(e=>({...e,pressed:e.label===s}));C(O`<div>${[wt(`Effects`,l),wt(`Music`,[...t,d]),wt(`Places`,[...n,p])]}</div>`,e)}m()}var Et=`https://help.verticopolis.com/`;function Dt(e){return Et+e}var Ot=e=>O`<a class="g-manual" href=${Dt(e)}>In the manual</a>`,kt={office:`rooms/offices/`,condo:`rooms/homes/#condominiums`,rentalStudio:`rooms/homes/#studios-and-apartments-modern`,rentalApartment:`rooms/homes/#studios-and-apartments-modern`,hotelSingle:`rooms/hotels/#the-three-rooms`,hotelDouble:`rooms/hotels/#the-three-rooms`,hotelSuite:`rooms/hotels/#the-three-rooms`,housekeeping:`rooms/hotels/#housekeeping`,fastFood:`rooms/food-and-shops/#fast-food`,restaurant:`rooms/food-and-shops/#restaurants`,foodHall:`rooms/food-and-shops/#food-hall-modern`,shop:`rooms/food-and-shops/#retail-shops`,boutiqueBay:`rooms/food-and-shops/#boutique-bay-modern`,clinic:`rooms/food-and-shops/#clinic-modern`,cinema:`rooms/venues/#cinema`,partyHall:`rooms/venues/#party-hall`,amusements:`rooms/venues/#amusements`,fitnessClub:`rooms/venues/#fitness-club`,nightclub:`rooms/venues/#nightclub`,spa:`rooms/venues/#spa`,skyBar:`rooms/venues/#sky-bar`,aquaticCenter:`rooms/venues/#aquatic-center`,daycare:`rooms/venues/#daycare`,parkingRamp:`rooms/services/#parking`,parking:`rooms/services/#parking`,security:`rooms/services/#security`,medical:`rooms/services/#medical-center`,recycling:`rooms/services/#recycling-center`,metro:`rooms/services/#metro-station`,weddingHall:`rooms/wedding-hall/`},At=3,W=26,jt=8,Mt=33,Nt=`#2A2E38`,Pt=`#3A3E48`;function Ft(e,t,n){return m(e*At,120,t,e=>{e.scale(At,At),n(e)},`${e*At}px`)}function G(e,t,n,r){let i=n.length>0&&r.length>0?jt:0,a=(n.length+r.length)*W+i,o=Ft(a,`${e}: ${t}`,e=>{e.fillStyle=Pt,e.fillRect(0,34,a,1),e.fillStyle=Nt,e.fillRect(0,35,a,5),n.forEach((t,n)=>b(e,n*W+7,Mt,t.look,t.o)),r.forEach((t,r)=>b(e,(n.length+r)*W+i+7,Mt,t.look,t.o))});return _(o,e,t)}function It(t,n=`walk`){return[Array.from({length:e.lit},(e,r)=>({look:t,o:{lit:!0,frame:r,pose:n}})),Array.from({length:e.flat},(e,i)=>({look:t,o:{lit:!1,frame:r(!1,i),pose:n}}))]}function Lt(e,t){return[[{look:e,o:{...t,lit:!0}}],[{look:e,o:{...t,lit:!1}}]]}var Rt={short:`short hair`,crop:`cropped hair`,long:`long hair`,bob:`a bob`,bun:`a bun`,curly:`curly hair`,bald:`bald`,cap:`a cap`,guardCap:`a guard's cap`,beanie:`a beanie`,hardhat:`a hard hat`,fedora:`a fedora`,bowler:`a bowler`,cloche:`a cloche`,newsboy:`a newsboy cap`},zt={none:`empty hands`,briefcase:`a briefcase`,bag:`a handbag`,suitcase:`a suitcase`,coffee:`a coffee`,cart:`a cart`,flashlight:`a flashlight`,vacuum:`a vacuum`,sack:`a sack`,newspaper:`a newspaper`},Bt={suit:`suit`,blouse:`blouse`,tee:`T-shirt`,sweater:`sweater`,uniform:`uniform`};function Vt(e){return`${Bt[e.topKind]+(e.skirt?` and skirt`:``)}, ${Rt[e.hairStyle]}, ${zt[e.carry]}`}function Ht(e,t,n,r){let i=r?O` ${Ot(r)}`:w;return O`<section class="g-people-section"><h3>${e}</h3><p>${t}${i}</p><div class="g-people">${n}</div></section>`}function Ut(){return Ht(`Tenants and visitors`,`The civilian cast walking: four lit frames, then the two flat ones.`,S.map((e,t)=>G(`Visitor ${t+1}`,Vt(e),...It(e))),`tower/people/#who-is-in-your-tower`)}function Wt(){let e=o.housekeeperCleaning-o.housekeeper;return Ht(`Housekeeping crew`,`One uniform on six different people, with the cart and the vacuum.`,Array.from({length:e},(e,t)=>{let n=x[o.housekeeper+t],r=x[o.housekeeperCleaning+t],i=[{look:n,o:{lit:!0,frame:0,pose:`push`}},{look:n,o:{lit:!0,frame:2,pose:`push`}},{look:r,o:{lit:!0,frame:0,pose:`push`}},{look:r,o:{lit:!0,frame:1,pose:`push`}},{look:n,o:{lit:!0,pose:`bend`}}],a=[{look:n,o:{lit:!1,frame:0,pose:`push`}},{look:r,o:{lit:!1,frame:0,pose:`push`}}];return G(`Housekeeper ${t+1}`,`${Vt(n)}: pushing the cart, vacuuming, making a bed`,i,a)}),`rooms/hotels/#housekeeping`)}function Gt(){let e=n.security,t=n.maintenance,r=n.thief,[i,a]=It(r,`run`);return Ht(`Staff and the thief`,`The guard, the maintenance crew and the thief.`,[G(`Security guard`,`${Vt(e)}, walking`,...It(e)),G(`Security guard on the stairs`,`climbing during a search`,...It(e,`climb`)),G(`Maintenance`,`${Vt(t)}, walking`,...It(t)),G(`Thief`,`${Vt(r)}, running`,i,a),G(`Thief, caught`,`hands up, the sack dropped`,...Lt(r,{pose:`caught`,empty:!0}))],`tower/events/#thieves`)}var Kt=[{pose:`walk`,title:`Walk`,caption:`arms swing with the stride`},{pose:`stand`,title:`Stand`,caption:`arms at the sides`},{pose:`watch`,title:`Watch`,caption:`checks the time while waiting`},{pose:`hips`,title:`Hips`,caption:`hands on hips, impatient`},{pose:`armsUp`,title:`Arms up`,caption:`both arms thrown up, fed up`},{pose:`climb`,title:`Climb`,caption:`on the emergency stairs`},{pose:`push`,title:`Push`,caption:`pushing a cart or a vacuum`},{pose:`bend`,title:`Bend`,caption:`leaning over a bed`},{pose:`run`,title:`Run`,caption:`a longer stride`},{pose:`caught`,title:`Caught`,caption:`hands up`}];function qt(){let e=S[2];return Ht(`Poses`,`Every pose, lit and flat, on one visitor with nothing in hand.`,Kt.map(t=>G(t.title,t.caption,...Lt(e,{pose:t.pose,frame:0,empty:!0}))),`tower/people/#what-the-people-are-doing`)}var Jt=[{mood:`content`,pose:`stand`,title:`Content`,caption:`their own clothes`},{mood:`impatient`,pose:`hips`,title:`Impatient`,caption:`an orange top, hands on hips`},{mood:`fedUp`,pose:`armsUp`,title:`Fed up`,caption:`a red top, arms thrown up`}];function Yt(){return Ht(`Moods`,`How a wait shows: the top takes the mood's color.`,Jt.map(e=>{let t=S.slice(0,3).map(t=>({look:t,o:{lit:!0,pose:e.pose,mood:e.mood}})),n=S.slice(0,3).map(t=>({look:t,o:{lit:!1,pose:e.pose,mood:e.mood}}));return G(e.title,e.caption,t,n)}),`tower/people/#when-people-wait-too-long`)}function Xt(){let e=[[`Seated`,`at a table or a desk`,(e,t,n)=>d(e,t,27,n)],[`Standing`,`at a counter`,(e,t,n)=>u(e,t,Mt,n)],[`Walking`,`across a room`,(e,t,n)=>i(e,t,Mt,n)],[`Tradesperson`,`hard hat and stripe`,(e,t,n)=>p(e,t,Mt,n)]].map(([e,t,n])=>_(Ft(130,`${e}: ${t}`,t=>{t.fillStyle=Nt,t.fillRect(0,35,130,5);for(let r=0;r<5;r++)e===`Seated`&&(t.fillStyle=`#6E4A30`,t.fillRect(r*W+4,27,14,2),t.fillRect(r*W+5,29,1,6),t.fillRect(r*W+16,29,1,6)),n(t,r*W+7,r)}),e,t)),t=Ft(130,`Asleep: a guest in bed at night`,e=>{for(let t=0;t<3;t++){let n=t*42+3;e.fillStyle=`#5A4030`,e.fillRect(n,29,38,6),e.fillStyle=`#E8E4DA`,e.fillRect(n+1,26,8,3),y(e,n+2,23,30,[`#5A6E8C`,`#8C4A5A`,`#4A7A5A`][t],t)}});return e.push(_(t,`Asleep`,`a guest in bed at night`)),Ht(`In rooms`,`The builds the rooms draw their guests in, and a sleeper.`,e)}var Zt=()=>O`<div class="g-people-page">${[Ut(),Wt(),Gt(),qt(),Yt(),Xt()]}</div>`,Qt=`desk-win-help`,$t=(e,t)=>O`<div class="desk-help-bar" role="group" aria-label="Help"><button type="button" class="btn" @click=${e.contents}>Contents</button><button type="button" class="btn" ?disabled=${!t.back} @click=${e.back}>Back</button><button type="button" class="btn" ?disabled=${!t.forward} @click=${e.forward}>Forward</button><button type="button" class="btn" @click=${e.openInBrowser}>Open in Browser</button></div>`;function en(e,t,n,r,i=ee){let a=ie(e,Qt,t,n.close,i),o=A(e,O`<div class="desk-help-menu"></div>`).elements[0];a.body.append(o);let s=new M(o,r.model,{altKeys:!1,onOpen:r.onOpen}),c=A(e,$t(n,{back:!1,forward:!1}));a.body.append(...c.elements);let l=A(e,O`<iframe class="desk-help-page" title="Player's Manual" referrerpolicy="strict-origin-when-cross-origin"></iframe>`).elements[0];return a.body.append(l),{...a,page:l,menus:s,setNav:e=>c.update($t(n,e)),dispose:()=>s.dispose()}}var tn=28,nn=new Date(2026,10,15,9,15),rn=`${`/`.replace(/\/?$/,`/`)}favicon.png`,an={tools:{x:8,y:8,w:132,h:250},info:{x:148,y:8,w:352,h:0},tower:{x:148,y:62,w:352,h:300},bulletin:{x:508,y:8,w:204,h:0},help:{x:180,y:24,w:480,h:360}},on=[`tower`,`info`,`tools`,`bulletin`,`help`],sn=[`tower`,`info`,`tools`,`bulletin`],cn={contents:{title:`Contents`,text:`Pick a topic to read about it.`},elevators:{title:`Elevators`,text:`If a tower has a heart, it is the elevators. Every worker, resident and guest above the lobby rides one.`},offices:{title:`Offices`,text:`Offices rent by the quarter and fill with workers who come and go on weekdays.`}},ln=(e,t,n)=>({label:`Player's Manual menu`,menus:[{id:`g-hw-file`,label:`File`,mnemonic:0,items:[{label:`Open in Browser`},{label:`Print Topic…`},{kind:`separator`},{label:`Exit`,onPick:n}]},{id:`g-hw-edit`,label:`Edit`,mnemonic:0,items:[{label:`Find…`},{label:`Copy Link to This Page`}]},{id:`g-hw-options`,label:`Options`,mnemonic:0,items:[`Light`,`Dark`,`Match My Device`].map(n=>({label:n,radio:!0,checked:n===e,onPick:()=>t(n)}))},{id:`g-hw-help`,label:`Help`,mnemonic:0,items:[{label:`What's New`},{label:`Report a Problem…`},{kind:`separator`},{label:`Sponsor Verticopolis`}]}]}),un=(e,t)=>O`<style>
      body { font: 14px/1.5 system-ui, sans-serif; margin: 16px; color: #111; background: #fff; }
      h1 { font-size: 20px; margin: 0 0 8px; }
    </style>
    <h1>${cn[e].title}</h1>
    <p>${cn[e].text}</p>
    <ul>
      ${Object.keys(cn).filter(t=>t!==e).map(e=>O`<li><a href="#" @click=${n=>(n.preventDefault(),t(e))}>${cn[e].title}</a></li>`)}
    </ul>`;function dn(e){let t=f(e),n=t.find(e=>e.title===`Halls of two heights`)??t[0],{w:r,h:i}=l(n),a=m(r,i,n.title,t=>c({ctx:t,lit:!0,anim:0,hour:19,parkingUse:.7,recycleFill:.66},n,e));return O`<div class="g-desk-stage">${a}</div>`}var fn=O`<div class="g-desk-info">
  <span><b>Funds</b> $2,450,000</span><span><b>Population</b> 1,204</span><span><b>Time</b> 9:15 AM</span>
</div>`,pn=O`<div class="g-desk-tools">
  ${[`Lobby`,`Floor`,`Office`,`Condo`,`Hotel room`,`Stairs`,`Elevator`].map(e=>O`<button type="button" class="btn">${e}</button>`)}
</div>`,mn=e=>O`<section id="g-desk-bulletin" class="win win-closable g-desk-bulletin" aria-labelledby="g-desk-bulletin-title">
    <div class="win-title">
      <span class="desk-title-text" id="g-desk-bulletin-title">Bulletin</span
      ><button type="button" class="btn xs" aria-label="Close Bulletin" @click=${e}>×</button>
    </div>
    <div class="well g-desk-news">
      <div>8:00 AM: the lobby opened.</div>
      <div>9:15 AM: an office tenant moved in.</div>
    </div>
  </section>`;function hn(e,t){document.body.classList.add(`desk`);let n=e.ownerDocument,r={},i=e=>()=>void(r[e].hidden=!1),o=e=>()=>void(r[e].hidden=!0),s={tower:()=>k.show(`tower`),bulletin:()=>k.show(`bulletin`),help:()=>k.show(`help`),arrange:()=>{for(let e of sn)k.show(e);k.arrange(),k.bringUp(`tower`)}},c=null,l=()=>c??=k.windowMenu(),u=!0,d=new ae(n,{items:[{id:`tower`,label:`Sample Tower`},{id:`bulletin`,label:`Bulletin`},{id:`help`,label:`Player's Manual`},null,{id:`arrange`,label:`Arrange Windows`}],icon:rn,now:()=>nn,task:e=>k.taskPressed(e),start:e=>s[e]?.(),sound:()=>d.setSound(u=!u),windowMenu:{state:e=>l().state(e),run:(e,t)=>l().run(e,t)}}),f=e=>{let t=k.titleBarOf(e.target);t&&(e.preventDefault(),d.openWindowMenu(t,e.clientX,e.clientY))},p=ie(n,`g-desk-tools`,`Tools`,void 0,rn);C(pn,p.body);let m=ie(n,`g-desk-info`,`Info`,void 0,rn);C(fn,m.body);let h=ie(n,`g-desk-tower`,`Sample Tower`,{label:`Close Sample Tower`,onClick:o(`tower`)},rn),g;C(O`<div class="g-desk-menu" ${j(e=>e&&(g=e))}></div>${dn(t)}`,h.body),new M(g,gn(e=>k.show(e)),{altKeys:!1});let _=[`contents`],v=0,y=()=>{let e=_[v];T.setTitle(e===`contents`?`Player's Manual`:`${cn[e].title} - Player's Manual`),T.setNav({back:v>0,forward:v<_.length-1});let t=T.page.contentDocument?.body;t&&C(un(e,b),t)},b=e=>{_=[..._.slice(0,v+1),e],v=_.length-1,y()},x=e=>{v=Math.min(_.length-1,Math.max(0,v+e)),y()},S=`Match My Device`,w=e=>{S=e,T.menus.render(ln(S,w,o(`help`)))},T=en(n,`Player's Manual`,{contents:()=>b(`contents`),back:()=>x(-1),forward:()=>x(1),openInBrowser:()=>void 0,close:{label:`Close the Player's Manual`,onClick:o(`help`)}},{model:ln(S,w,o(`help`))},rn);T.root.hidden=!0;let E=A(n,mn(o(`bulletin`))).elements[0];Object.assign(r,{tools:p.root,info:m.root,tower:h.root,bulletin:E,help:T.root});let D;C(O`<div class="g-desk-scroll">
      <div class="g-desk" style=${`width: 720px; height: 460px;`}>
        <div
          class="desk-area"
          style=${`bottom: ${tn}px;`}
          @contextmenu=${f}
          ${j(e=>e&&(D=e))}
        >
          ${[p.root,m.root,h.root,E,T.root]}
        </div>
        ${d.root}
      </div>
    </div>`,e),d.start();let k=new a({desk:D,order:on,places:()=>an,chrome:e=>e===`tower`?g:null,refreshed:e=>d.render(e)}),N=(e,t,n={})=>({id:e,el:r[e],label:()=>t,icon:rn,layer:`tool`,limits:null,canMax:!1,isOpen:()=>!r[e].hidden,...n});k.add(N(`tools`,`Tools`,{limits:re,heightOnly:!0})),p.root.style.width=`${an.tools.w}px`,k.add(N(`info`,`Info`)),m.root.style.width=`${an.info.w}px`,k.add(N(`tower`,`Sample Tower`,{layer:`app`,limits:oe,canMax:!0,open:i(`tower`),close:o(`tower`)})),k.add(N(`bulletin`,`Bulletin`,{open:i(`bulletin`),close:o(`bulletin`)})),k.add(N(`help`,`Player's Manual`,{limits:te,canMax:!0,open:i(`help`),close:o(`help`)})),y(),k.start()}function gn(e){return{label:`Sample Tower menu`,menus:[{id:`g-desk-window`,label:`Window`,mnemonic:0,items:[{label:`Tools`,onPick:()=>e(`tools`)},{label:`Info`,onPick:()=>e(`info`)},{label:`Bulletin`,onPick:()=>e(`bulletin`)}]},{id:`g-desk-help`,label:`Help`,mnemonic:0,items:[{label:`Player's Manual`,shortcut:`F1`,onPick:()=>e(`help`)}]}]}}var _n=[{label:`1024 × 600, the smallest desk`,w:1024,h:572},{label:`1366 × 768`,w:1366,h:740},{label:`1920 × 1080`,w:1920,h:1052}],vn=[{id:`tower`,label:`Tower`},{id:`tools`,label:`Tools`},{id:`info`,label:`Info`},{id:`map`,label:`Map`},{id:`bulletin`,label:`Bulletin`}];function yn(e,t){return e===`info`?{...t,h:64}:e===`map`?{...t,w:300,h:310}:e===`bulletin`?{...t,w:300,h:222}:t}function bn(e){let t=ne(e.w,e.h),n=Math.round(e.w/48),r=vn.map(({id:e,label:r})=>{let i=yn(e,t[e]);return T`<g class=${`g-layout-${e}`}>
      <rect x=${i.x} y=${i.y} width=${i.w} height=${i.h}></rect>
      <text x=${i.x+n/2} y=${i.y+n*1.3}>${r}</text>
      <text class="g-layout-size" x=${i.x+n/2} y=${i.y+n*2.4}>${`${i.w} × ${i.h} at ${i.x}, ${i.y}`}</text>
    </g>`});return O`<figure class="g-layout">
    <svg viewBox=${`0 0 ${e.w} ${e.h}`} style=${`--g-layout-text: ${n}px`} role="img" aria-label=${`Where the windows open on a ${e.label} desk`}>
      <rect class="g-layout-desk" width=${e.w} height=${e.h}></rect>
      ${r}
    </svg>
    <figcaption><strong>${e.label}</strong></figcaption>
  </figure>`}var xn=()=>O`<div class="g-layouts">${_n.map(bn)}</div>`;function Sn(e,t=!1){let n=!t||e.some(e=>e.autofocus===!0);return O`<div class="modal-actions modal-footer">
    ${e.map(e=>{let t=e.primary?`btn primary`:`btn`,r=e.act??w,i=e.autofocus===!0||n===!1&&e.primary===!0;return O`<button type="button" class=${t} data-act=${r} ?autofocus=${i} @click=${e.onPress}>${e.label}</button>`})}
  </div>`}function Cn(e){let t=Array.isArray(e.text)?e.text:[e.text];return O`${t.map(e=>O`<p>${e}</p>`)}${Sn(e.buttons,!0)}`}function wn(e){return{title:e.icon?O`${E(e.icon,{size:e.iconSize??16})}${e.title}`:e.title,body:Cn(e)}}var Tn=[{button:`A message…`,view:e=>wn({title:`About Verticopolis components`,text:`The windows, menus, sprites and sounds of Verticopolis, in one package.`,buttons:[{label:`OK`,primary:!0,onPress:e}]})},{button:`A question…`,view:e=>wn({title:`Sample Tower`,text:`Save the changes to Sample Tower before closing it?`,buttons:[{label:`Save`,primary:!0,onPress:e},{label:`Don't Save`,onPress:e},{label:`Cancel`,onPress:e}]})},{button:`A warning…`,view:e=>wn({title:`Sample Tower`,icon:`warning`,text:[`Sample Tower could not be saved.`,`This browser's storage is full.`],buttons:[{label:`OK`,primary:!0,onPress:e}]})},{button:`A notice…`,view:e=>wn({title:`Open`,text:`Pick a tower file to open.`,buttons:[{label:`Close`,onPress:e}]}),notice:`That file is not a tower. Pick another one.`}];function En(){let e=null,t=t=>{t instanceof HTMLDialogElement&&!e&&(e=new z(t,{gameStopped:()=>!1,toast:()=>void 0}))},n=t=>{if(!e)return;let n=e;n.open(t.view(()=>n.close())),t.notice&&n.say(t.notice)};return O`<div class="g-row">
      ${Tn.map(e=>O`<button type="button" class="btn" @click=${()=>n(e)}>${e.button}</button>`)}
    </div>
    <dialog id="modal" ${j(t)}></dialog>`}function Dn(e){return e.focus??e.buttons?.find(e=>e.primary&&e.href===void 0)?.act}var On=e=>e.preventDefault();function kn(e,t){let n=e.primary?`btn primary`:`btn`;return e.href===void 0?O`<button type="button" class=${n} data-act=${e.act} ?disabled=${e.disabled===!0} ?autofocus=${t===e.act} @click=${e.onPress??w}>${e.label}</button>`:O`<a class=${n} data-act=${e.act} target="_blank" rel="noopener noreferrer" href=${e.href} @click=${e.onPress??w}>${e.label}</a>`}function An(e,t,n=!1,r){let i=`${e}-title`,a=t.kind===`wait`?`status`:w,o=t.buttons??[],s=t.status===void 0?w:O`<p class="crash-status" aria-live="polite">${t.status}</p>`,c=o.length?O`<div class="modal-actions">${o.map(e=>kn(e,Dn(t)))}</div>`:w;return O`<dialog
    id=${e}
    class="win crash-card"
    role=${t.kind===`alert`?`alertdialog`:w}
    aria-labelledby=${i}
    ?open=${n}
    @cancel=${On}
    @close=${r??w}
  ><h2 id=${i} class="win-title">${t.title}</h2>${t.text.map(e=>O`<p role=${a}>${e}</p>`)}${s}${c}</dialog>`}var jn=class{constructor(e,t,n){this.id=t,this.fallback=!1,this.closing=!1,this.closed=()=>{this.closing||this.show()},this.view=n,this.drawn=A(e,An(t,n,!1,this.closed)),this.dialog=this.drawn.elements[0],e.body.append(this.dialog),this.show()}update(e){this.view=e,this.draw()}button(e){return this.dialog.querySelector(`[data-act="${e}"]`)}close(){this.closing=!0,this.dialog.open&&this.dialog.close(),this.dialog.remove()}show(){try{this.dialog.showModal()}catch{this.fallback=!1,this.draw(),this.fallback=!0,this.draw()}let e=Dn(this.view);e!==void 0&&this.button(e)?.focus()}draw(){this.drawn.update(An(this.id,this.view,this.fallback,this.closed))}},Mn=`whatsnew-title`;function Nn(e,t){return O`<div class="whatsnew"><h3 class="win-title sm" id=${Mn}>${e}</h3><div
      class="well whatsnew-log"
      tabindex="0"
      role="region"
      aria-labelledby=${Mn}
    >${t}</div></div>`}var Pn=e=>O`<ul>${e.map(e=>O`<li>${e}</li>`)}</ul>`;function Fn(e){let t=e.releases??[];if(t.length>=2||t.length===1&&t[0].version!==e.version)return Nn(e.since?`What's new since ${e.since}`:`What's new`,O`${t.map(e=>O`<h4 class="whatsnew-ver">${e.version}</h4>${Pn(e.notes)}`)}${e.more?O`<p class="whatsnew-more">Earlier updates are not listed here.</p>`:w}`)}function In(e){return e.notes.length===0?w:e.notes.length<=e.shortNotes?O`<div class="whatsnew"><h3 class="win-title sm">What's new</h3>${Pn(e.notes)}</div>`:Nn(`What's new`,Pn(e.notes))}function Ln(e){return O`<p class="whatsnew-all"><a href=${e} target="_blank" rel="noopener noreferrer" data-act="release-notes">All release notes<span class="visually-hidden"> (opens in a new tab)</span></a></p>`}function Rn(e,t){let n=Fn(e)??In(e),r=n!==w&&e.allNotesHref?Ln(e.allNotesHref):w,i=e.kind?O`<p class="update-kind"><strong>${e.kind}</strong></p>`:w;return{title:e.title,body:O`
      ${i} ${e.text.map(e=>O`<p>${e}</p>`)} ${n} ${r}
      ${(e.buildLines??[]).map(e=>O`<p class="build-id">${e}</p>`)}
      <div class="modal-actions modal-footer">
        <button type="button" class="btn" data-act="later" autofocus @click=${()=>t.later()}>${e.laterLabel??`Later`}</button>
        <button type="button" class="btn primary" data-act="update" @click=${()=>t.update()}>${e.updateLabel??`Update now`}</button>
      </div>
    `}}var zn=`g-crash-card`,Bn=`g-wait-card`,Vn=3e3;function Hn(){if(document.getElementById(zn))return;let e=null,t=(t,r=!1)=>({title:`The program stopped`,kind:`alert`,text:[`The graphics driver reset while the program was running.`,`Your tower was saved. Nothing is lost.`,`A report helps fix this. Nothing is sent anywhere until you attach it to a bug report yourself.`],status:t,buttons:[{label:`Download report`,act:`download`,disabled:r,onPress:n},{label:O`Report a bug<span class="visually-hidden"> (opens in a new tab)</span>`,act:`report`,href:`https://github.com/gumlark/verticopolis-components/issues/new`},{label:`Close`,act:`reload`,primary:!0,onPress:()=>e?.close()}],focus:`reload`});function n(){e?.update(t(`Packing the report…`,!0)),setTimeout(()=>e?.update(t(`The report is ready. Check your downloads.`)),800)}e=new jn(document,zn,t(``))}function Un(){if(document.getElementById(Bn))return;let e=new jn(document,Bn,{title:`Recovering graphics`,kind:`wait`,text:[`The device reset the graphics. They are restarting, which takes a few seconds. Your tower is safe.`]});setTimeout(()=>e.close(),Vn)}var Wn=[`Saves are faster on a large tower.`,`The map remembers where it was.`,`A new cinema look.`],Gn=[{button:`An update…`,view:{title:`Update available`,kind:`Game update`,text:[`A newer version is ready. Update now saves your tower and reloads onto it.`,`Or keep playing: it applies next time you reopen.`],version:`2.1.0`,notes:Wn,shortNotes:3,allNotesHref:`https://github.com/gumlark/verticopolis-components/releases`,buildLines:[`Build 2.1.0 · 1a2b3c4`]}},{button:`An update after several versions…`,view:{title:`Update available`,text:[`A newer version is ready. Update now saves your tower and reloads onto it.`,`Or keep playing: it applies next time you reopen.`],version:`2.1.0`,notes:Wn,releases:[{version:`2.1.0`,notes:Wn},{version:`2.0.2`,notes:[`Fixes a stuck elevator car.`]},{version:`2.0.1`,notes:[`Fixes the Tools window on a short phone.`,`Clearer funds color.`]}],since:`2.0.0`,more:!0,shortNotes:3,buildLines:[`Build 2.1.0 · 1a2b3c4`]}}];function Kn(){let e=null,t=t=>{t instanceof HTMLDialogElement&&!e&&(e=new z(t,{gameStopped:()=>!1,toast:()=>void 0}))},n=t=>{let n=e;n&&n.open(Rn(t,{later:()=>n.close(),update:()=>n.close()}))};return O`<div class="g-row">
      <button type="button" class="btn" @click=${Hn}>A crash card…</button>
      <button type="button" class="btn" @click=${Un}>A wait card…</button>
      ${Gn.map(e=>O`<button type="button" class="btn" @click=${()=>n(e.view)}>${e.button}</button>`)}
    </div>
    <dialog id="modal" ${j(t)}></dialog>`}function qn(e,t,n=`Changes the windows, menus and buttons only.`){return O`
    <fieldset class="appearance-group">
      <legend>Scheme</legend>
      <div class="appearance-samples" role="radiogroup" aria-label="Scheme">
        ${de.map(n=>O`
            <label class="appearance-choice" data-scheme-choice=${n}>
              <input
                type="radio"
                name="appearance-scheme"
                value=${n}
                .checked=${e===n}
                @change=${()=>t.onPick(n)}
              />
              <span class="appearance-sample" data-sample=${n} aria-hidden="true">
                <span class="appearance-sample-title">Tower</span>
                <span class="appearance-sample-body"><span class="appearance-sample-btn">OK</span></span>
              </span>
              <span class="appearance-name">${ue[n]}</span>
            </label>
          `)}
      </div>
    </fieldset>
    <p class="appearance-note">${n}</p>
    <div class="modal-actions modal-footer">
      <button type="button" class="btn" data-appearance="cancel" @click=${t.onCancel}>Cancel</button>
      <button type="button" class="btn primary" data-appearance="ok" @click=${t.onOk}>OK</button>
    </div>
  `}function Jn(e,t,n){return{title:`Appearance`,body:qn(e,t,n)}}function Yn(e,t,n,r={}){let i=t,a=e.open(Jn(t,{onPick:e=>{i=e},onOk:()=>{e.close(),n(i)},onCancel:()=>e.close()},r.note),{displaceable:r.displaceable??!0});return a.querySelector(`input[value="${t}"]`)?.focus(),a}function Xn(){let e=null;return O`<div class="g-row">
      <button type="button" class="btn" @click=${()=>{if(!e)return;let t=document.documentElement;Yn(e,le(t),e=>{ce(e,t),fe(pe,e)})}}>Appearance…</button>
    </div>
    <dialog id="modal" ${j(t=>{t instanceof HTMLDialogElement&&!e&&(e=new z(t,{gameStopped:()=>!1,toast:()=>void 0}))})}></dialog>`}var Zn=`local`;function Qn(){return Zn}function $n(e){Zn=e}function er(){return typeof matchMedia==`function`&&matchMedia(`(pointer: coarse)`).matches?`device`:`computer`}function tr(e){let t=()=>e.find(`.fd-look-item:not([aria-disabled="true"])`),n=e=>{let n=t();n[(e+n.length)%n.length]?.focus()},r=()=>{e.set({look:!0,menu:null}),n(0)};return{toggleLook(t){t.stopPropagation(),e.state().look?e.set({look:!1}):r()},lookKey(i){let a=t().indexOf(document.activeElement),o={ArrowDown:1,ArrowUp:-1}[i.key]??0;e.state().look?o===0?i.key===`Home`||i.key===`End`?(i.preventDefault(),n(i.key===`Home`?0:-1)):i.key===`Tab`&&e.set({look:!1}):(i.preventDefault(),n(a<0?0:a+o)):(o!==0||i.key===`F4`)&&(i.preventDefault(),r())},choose(t){e.remember(t),e.set({place:t,look:!1,selected:null,line:null}),t===`linked`&&e.linked?.refresh().catch(()=>{}),e.focusList()},link(){let t=e.linked;t&&(e.set({look:!1}),e.run(async()=>{let n=await t.link();return n===`linked`?(e.remember(`linked`),e.set({place:`linked`,selected:null}),null):n===`cancel`?null:n}))},unlink(){let t=e.linked,n=t?.state()?.name;t&&n&&(e.set({look:!1}),e.run(async()=>await t.unlink()||(e.remember(`local`),e.set({place:`local`,selected:null}),{text:`Unlinked "${n}". Its files are still there.`,kind:`info`})))},toggleMirror(){let t=e.linked;t?.state()&&(e.set({look:!1}),e.run(()=>t.setMirror(!t.mirror())))}}}var nr=e=>e.target instanceof Element&&e.target.closest(`input, textarea`)!==null;function rr(e,t=()=>{},n=Date.now){let r=null,i=null,a=0,o=0,s=!1,c=null,l=()=>{r!==null&&clearTimeout(r),r=null},u=()=>{l(),i=null,s=!1,c=null},d=()=>s&&c!==null&&n()-c<800;function f(e){e.pointerId===i&&(l(),i=null,s&&(c=n()))}function p(e){e.pointerId===i&&r!==null&&Math.abs(e.clientX-a)+Math.abs(e.clientY-o)>10&&l()}return{down(n,c){c.pointerType!==`mouse`&&c.isPrimary&&!nr(c)&&(i=c.pointerId,a=c.clientX,o=c.clientY,r=setTimeout(()=>{r=null,s=!0,e(n,a,o),t(`hold`)},500))},contextMenu(n,r){if(nr(r))return;r.preventDefault();let a=i!==null;s&&(a||d())||(a&&(l(),s=!0),e(n,r.clientX,r.clientY),t(a?`hold`:`pointer`))},key:()=>t(`key`),watch:{capture:!0,handleEvent(e){e.type===`pointerdown`?u():e.type===`pointermove`?p(e):e.type===`pointerup`||e.type===`pointercancel`?f(e):e.type===`click`&&e.detail>0&&d()&&(s=!1,c=null,e.preventDefault(),e.stopPropagation())}}}}function ir(e,t){return t?{count:e.count+1,bytes:e.bytes+(t.size??0)}:e}function ar(e,t,n,r,i){let a=t.filter(e=>r===`all`||e.kind===r).map(e=>({id:e.id,name:e.name,kind:e.kind,size:e.size,modified:e.modified})),o=e=>{let t=n.findIndex(t=>t.id===e);return t<0?n.length:t},s={name:(e,t)=>e.name.localeCompare(t.name,void 0,{sensitivity:`base`,numeric:!0}),type:(e,t)=>o(e.kind)-o(t.kind),size:(e,t)=>(e.size??0)-(t.size??0),modified:(e,t)=>(e.modified??0)-(t.modified??0)};return a.sort((e,t)=>(i.down?-1:1)*s[i.key](e,t)||s.name(e,t)),e&&r===`all`?[e,...a]:a}var K=`#000`,or=`#fff`,sr=`#808080`,cr=T`
  <path d="M3.5 1.5h6l3 3v10h-9z" fill=${or} stroke=${K} />
  <path d="M9.5 1.5v3h3" fill=${sr} stroke=${K} />`,lr=T`
    <rect x="6" y="6" width="4" height="8" fill="#000080" />
    <rect x="7" y="7" width="1" height="1" fill="#ffd400" /><rect x="8" y="9" width="1" height="1" fill="#ffd400" />
    <rect x="7" y="11" width="1" height="1" fill="#ffd400" />`,ur=T`
    <rect x="5" y="12" width="6" height="2" fill=${sr} />
    <rect x="6" y="6" width="4" height="6" fill="#008080" />
    <rect x="7" y="7" width="2" height="1" fill=${or} /><rect x="7" y="9" width="2" height="1" fill=${or} />`,dr=T`
    <rect x="5" y="7" width="6" height="6" fill="#008000" />
    <rect x="7" y="8" width="1" height="3" fill=${or} /><rect x="8" y="10" width="2" height="1" fill=${or} />`;function fr(e){return T`<svg class="fd-icon" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" shape-rendering="crispEdges">${cr}${e}</svg>`}function pr(){return T`<svg class="fd-icon" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" shape-rendering="crispEdges">
    <path d="M1.5 3.5h5l1 2h7v8h-13z" fill="#ffd400" stroke=${K} />
    <path d="M2 6h12" stroke="#fff4a0" />
  </svg>`}function mr(){return T`<svg class="fd-ask-icon" viewBox="0 0 32 32" width="32" height="32" aria-hidden="true" shape-rendering="crispEdges">
    <path d="M16 2.5 30.5 29.5h-29z" fill="#ffd400" stroke=${K} stroke-linejoin="miter" />
    <path d="M3.5 28.5h26" stroke=${sr} />
    <rect x="14" y="10" width="4" height="11" fill=${K} />
    <rect x="14" y="23" width="4" height="4" fill=${K} />
  </svg>`}function hr(){return T`<svg class="fd-icon" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" shape-rendering="crispEdges">
    <path d="M1.5 3.5h5l1 2h7v8h-13z" fill="#ffd400" stroke=${K} />
    <path d="M2 6h12" stroke="#fff4a0" />
    <rect x="8.5" y="9.5" width="7" height="5" fill="#c0c0c0" stroke=${K} />
    <rect x="10" y="12" width="2" height="1" fill="#008000" />
  </svg>`}function gr(){return T`<svg class="fd-icon" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" shape-rendering="crispEdges">
    <path d="M1.5 3.5h5l1 2h7v8h-13z" fill=${or} stroke=${K} />
    <path d="M10 8v5M7.5 10.5h5" stroke="#000080" stroke-width="2" />
  </svg>`}function _r(e,t){return t===`linked`&&e.linked?O`${hr()}<span class="fd-look-name">${e.linked.name}</span><span class="fd-look-sub">on this ${e.where}</span>`:O`${pr()}<span class="fd-look-name">${e.words.home}</span><span class="fd-look-sub">${e.words.homeWhere}</span>`}function vr(e,t){let n=e.mode===`open`,r=(t,n,r={},i=!0)=>O`<button type="button" role="menuitem" class=${me({"fd-look-item":!0,...r})} aria-disabled=${i?`false`:`true`}
      ?disabled=${e.busy&&i} @click=${e=>{e.stopPropagation(),i&&n()}}>${t}</button>`;return O`<div class="fd-where">
    <span class="fd-where-label" id="fd-look-label">${n?`Look in:`:`Save in:`}</span>
    <button type="button" class="fd-look field" aria-haspopup="menu" aria-expanded=${e.lookOpen?`true`:`false`}
      aria-labelledby="fd-look-label fd-look-now" @click=${t.toggleLook} @keydown=${t.lookKey}>
      <span class="fd-look-now" id="fd-look-now">${_r(e,e.place)}</span><span class="fd-look-arrow" aria-hidden="true">▼</span>
    </button>
    <span class="fd-usage">${e.usage}</span>
    ${e.lookOpen?O`<div class="fd-look-pop well" role="menu" aria-label=${n?`Look in`:`Save in`} @keydown=${t.lookKey}>
          ${r(_r(e,`local`),()=>t.choose(`local`),{selected:e.place===`local`})}
          ${e.linked?r(_r(e,`linked`),()=>t.choose(`linked`),{selected:e.place===`linked`}):w}
          <div class="fd-look-sep" role="separator"></div>
          ${e.canLink?O`${r(O`${gr()}<span>${e.linked?`Link a different folder…`:`Link a folder on this ${e.where}…`}</span>`,t.link)}
              ${e.linked?yr(e.words.mirror,e.linked.mirror,e.busy,t.toggleMirror):w}
              ${e.linked?r(O`<span class="fd-icon-pad"></span><span>Unlink "${e.linked.name}"</span><span class="fd-look-sub">its files stay</span>`,t.unlink):w}`:r(O`<span class="fd-icon-pad"></span><span>This browser can't link a folder</span>`,()=>{},{quiet:!0},!1)}
        </div>`:w}
  </div>`}function yr(e,t,n,r){return O`<button type="button" role="menuitemcheckbox" class="fd-look-item fd-mirror" aria-checked=${t?`true`:`false`} ?disabled=${n}
    @click=${e=>{e.stopPropagation(),r()}}><span class="fd-icon-pad fd-check" aria-hidden="true">${t?`✓`:``}</span><span>${e}</span></button>`}function br(e,t){return O`<div class="fd-allow">
    ${hr()}
    <p>Your browser needs your OK to open <b>${e.linked?.name??`the folder`}</b> again.</p>
    <button type="button" class="btn primary" ?disabled=${e.busy} @click=${t}>Allow access…</button>
  </div>`}var xr=(e,t)=>e.kinds.find(e=>e.id===t),Sr=(e,t)=>xr(e,t)?.label??t,Cr=[{key:`name`,label:`Name`},{key:`type`,label:`Type`},{key:`size`,label:`Size`},{key:`modified`,label:`Modified`}];function wr(e){if(e>=1048576)return`${(e/1048576).toFixed(1)} MB`;let t=e/1024;return`${t<10?t.toFixed(1):Math.round(t)} KB`}function Tr(e){return new Date(e).toLocaleString(void 0,{month:`numeric`,day:`numeric`,hour:`numeric`,minute:`2-digit`})}function Er(e,t){let n=e.count===1?`1 ${t.one}`:`${e.count} ${t.many}`;return e.count===0?`No ${t.many} yet`:`${n}, ${wr(e.bytes)}`}var Dr=e=>e.place===`linked`&&e.linked?e.linked.name:e.words.home,Or=e=>`fd-row-${e.replace(/[^A-Za-z0-9-]/g,e=>`_${e.codePointAt(0).toString(16)}_`)}`;function kr(e){return e.place===`linked`?e.linked?.allowed?Er(e.usage,e.words):`Needs your OK`:e.loading?`Opening ${e.words.home}…`:Er(e.usage,e.words)}var Ar=e=>e.place===`linked`&&!e.linked?.allowed;function jr(e,t){let n=e.mode===`open`,r=e.rows.find(t=>t.id===e.selected)??null,i=!!r&&!r.pinned,a=e.words;return O`
    <div class=${me({fd:!0,"fd-dropping":e.dropping})} @pointerdown=${t.press.watch} @pointermove=${t.press.watch}
      @pointerup=${t.press.watch} @pointercancel=${t.press.watch} @click=${t.press.watch} @keydown=${t.windowKey}
      @dragenter=${t.drag.enter} @dragover=${t.drag.over} @dragleave=${t.drag.leave} @drop=${t.drag.drop}>
      ${vr({...e,usage:kr(e)},t.places)}
      <div class="fd-list well" @click=${t.closeMenu}>
        <div class="fd-head" role="presentation">
          ${Cr.map(n=>O`<button type="button" class="fd-col fd-col-${n.key}" @click=${()=>t.sort(n.key)}
              aria-label="Sort by ${n.label}">${n.label}${Pr(e,n.key)}</button>`)}
        </div>
        <div class="fd-rows" role="listbox" tabindex="0" aria-label=${Dr(e)}
          aria-activedescendant=${r?Or(r.id):w} @keydown=${t.listKey}>
          ${Mr(e,t)}
        </div>
        ${e.dropping?O`<div class="fd-drop-note">Drop ${a.one} files here to add them to ${a.home}</div>`:w}
      </div>
      ${e.menu?Br(e,t):w}
      ${e.kept&&n?Nr(a.kept,t):w}
      <div class="fd-fields">
        <label class="fd-label" for="fd-name">File name:</label>
        <input id="fd-name" class="field fd-name" type="text" maxlength=${e.nameMax} autocomplete="off" spellcheck="false" placeholder="File name"
          .value=${V(e.name)} @input=${e=>t.name(e.target.value)}
          @keydown=${e=>{e.key===`Enter`&&(e.preventDefault(),t.primary())}} />
        <button type="button" class="btn fd-cancel" @click=${t.cancel}>Cancel</button>
        <label class="fd-label" for="fd-type">${n?`Files of type:`:`Save as type:`}</label>
        ${n?O`<select id="fd-type" class="field fd-type" .value=${e.filter}
              @change=${e=>t.filter(e.target.value)}>
              <option value="all" ?selected=${e.filter===`all`}>${a.all}</option>
              ${e.kinds.map(t=>t.filter?O`<option value=${t.id} ?selected=${e.filter===t.id}>${t.filter}</option>`:w)}
            </select>`:O`<select id="fd-type" class="field fd-type"><option>${xr(e,e.saveKind)?.filter??Sr(e,e.saveKind)}</option></select>`}
        <button type="button" class="btn primary fd-primary" ?disabled=${e.busy||e.loading||Ar(e)} @click=${t.primary}>${n?`Open`:`Save`}</button>
      </div>
      ${e.line?O`<p class=${`fd-line fd-line-${e.line.kind}`} role="alert">${e.line.text}</p>`:w}
      ${Rr(n,i,e,t)}
      ${e.ask?zr(e.ask,a,t):w}
      <input class="fd-folder-input" type="file" multiple webkitdirectory hidden tabindex="-1"
        @change=${e=>{let n=e.target;t.folderPicked(Array.from(n.files??[])),n.value=``}} />
    </div>`}function Mr(e,t){return Ar(e)?br({...e,usage:``},t.allow):e.rows.length===0?O`<div class="fd-empty">${Fr(e)}</div>`:e.rows.map(n=>Ir(n,e,t))}function Nr(e,t){return O`<p class="fd-kept">
    ${e}
    <button type="button" class="btn" @click=${t.downloadKept}>Download it</button>
  </p>`}function Pr(e,t){return e.sort.key===t?e.sort.down?` ▼`:` ▲`:``}function Fr(e){let t=e.words.many;return e.place===`linked`?e.filter===`all`?e.mode===`open`?`No ${t} in this folder yet.`:`No ${t} in this folder yet. Save one here.`:`No ${t} of this type in this folder.`:e.loading?`Opening ${e.words.home}…`:e.filter===`all`?e.mode===`open`?`No ${t} yet. Add one from a file, or drop it here.`:`No ${t} yet.`:`No ${t} of this type.`}function Ir(e,t,n){let r=e.id===t.selected,i=e.pinned?e.name:`${e.name}, ${Sr(t,e.kind)}`,a=xr(t,e.kind)?.mark;return O`<div id=${Or(e.id)} role="option" aria-selected=${r?`true`:`false`} aria-label=${i}
    class=${me({"fd-row":!0,[`fd-row-${e.kind}`]:!0,"fd-row-pinned":!!e.pinned,selected:r})}
    draggable="false"
    @click=${()=>n.select(e.id)} @dblclick=${()=>n.activate(e.id)}
    @pointerdown=${t=>n.press.down(e.id,t)}
    @contextmenu=${t=>n.press.contextMenu(e.id,t)}>
    ${a?fr(a):w}
    ${t.renaming===e.id?Lr(e,t.nameMax,n):O`<span class="fd-cell fd-name-cell">${e.name}</span>`}
    <span class="fd-cell fd-type-cell">${Sr(t,e.kind)}</span>
    <span class="fd-cell fd-size-cell">${e.size===void 0?``:wr(e.size)}</span>
    <span class="fd-cell fd-when-cell">${e.modified===void 0?``:Tr(e.modified)}</span>
  </div>`}function Lr(e,t,n){return O`<input class="field fd-rename" type="text" maxlength=${t} aria-label="New name for ${e.name}" .value=${e.name}
    @click=${e=>e.stopPropagation()}
    @dblclick=${e=>e.stopPropagation()}
    @keydown=${e=>{e.stopPropagation(),e.key===`Enter`?n.renameDone(e.target.value):e.key===`Escape`&&(e.preventDefault(),n.renameDone(null))}}
    @blur=${e=>n.renameDone(e.target.value)} />`}function Rr(e,t,n,r){let i=n.place===`local`;return O`<div class="fd-tools">
    ${i?O`<button type="button" class="btn" ?disabled=${!t||n.busy} @click=${r.rename}>Rename</button>`:w}
    <button type="button" class="btn" ?disabled=${!t||n.busy} @click=${r.duplicate}>Duplicate</button>
    ${i?O`<button type="button" class="btn" ?disabled=${!t||n.busy} @click=${r.remove}>Delete</button>`:w}
    <button type="button" class="btn fd-computer" @click=${r.fromComputer}>
      <span class="fd-on-desktop">${e?`From a file on your computer…`:`To a file on your computer…`}</span>
      <span class="fd-on-phone">${e?`From your device…`:`To your device…`}</span>
    </button>
    ${e&&n.canPickFolder?O`<button type="button" class="btn fd-from-folder" ?disabled=${n.busy} @click=${r.fromFolder}>From a folder…</button>`:w}
  </div>`}function zr(e,t,n){let r=e.kind===`replace`,[i,a,o]=r?[`Save As`,`"${e.name}" already exists.`,e.alt?`Keep both by saving this ${t.one} as "${e.alt}", or replace it?`:`Do you want to replace it?`]:[`Confirm File Delete`,`Are you sure you want to delete "${e.name}"?`,`It can't be undone.`],s=(e,t)=>O`<button type="button" class="btn" data-fd-ask=${e} @click=${()=>n.answer(e)}>${t}</button>`;return O`<div class="fd-ask-layer" @click=${e=>e.stopPropagation()}>
    <div class="win fd-ask" role="alertdialog" aria-modal="true" aria-labelledby="fd-ask-title" aria-describedby="fd-ask-text">
      <div class="win-title" id="fd-ask-title">${i}</div>
      <div class="fd-ask-body">
        ${mr()}
        <p id="fd-ask-text">${a}<br />${o}</p>
      </div>
      <div class="fd-ask-buttons">
        ${r&&e.alt?O`${s(`no`,`Cancel`)}${s(`alt`,`Keep Both`)}${s(`yes`,`Replace`)}`:O`${s(`no`,`Cancel`)}${s(`yes`,r?`Replace`:`Delete`)}`}
      </div>
    </div>
  </div>`}function Br(e,t){let n=e.menu,r=e.rows.find(e=>e.id===n.id),i=!!r&&!r.pinned,a=e.place===`local`,o=(e,n,r=!0)=>O`<button type="button" role="menuitem" class="mb-item" aria-disabled=${r?`false`:`true`}
      @click=${()=>{t.closeMenu(),r&&n()}}>${e}</button>`;return O`<div class="mb-pop fd-menu" role="menu" aria-label="File" style="left:${n.x}px;top:${n.y}px">
    ${o(e.mode===`open`?`Open`:`Save`,()=>t.activate(n.id))}
    ${i&&a?o(`Rename`,t.rename):w}
    ${i&&a?o(`Copy`,t.copy):w}
    ${a?o(`Paste`,t.paste,e.canPaste):w}
    ${i?o(`Duplicate`,t.duplicate):w}
    ${i&&a?o(`Delete`,t.remove):w}
    ${r?.kind===e.saveKind&&i&&a&&e.canVersions?o(`Previous versions…`,t.versions):w}
  </div>`}var Vr=null,Hr=e=>!!e.dataTransfer&&Array.from(e.dataTransfer.types).includes(`Files`);function Ur(e,t,n){let r=t.mode===`open`,i=t.words,a=r?`Open`:`Save As`,o={selected:n?.selected??null,name:n?.name??t.initialName,filter:n?.filter??`all`,sort:n?.sort??{key:`modified`,down:!0},line:null,ask:null,renaming:null,menu:null,busy:!1,dropping:!1,place:n?.place??t.startIn??Qn(),look:!1},s=t.linked??null,c=()=>o.place===`linked`&&!!s?.state(),l=()=>c()?s.files():t.files(),u=()=>!c()||s.state()?.access===`granted`,d=()=>c()?`"${s.state().name}"`:i.home,f=(e,t)=>e.toLocaleLowerCase()===t.toLocaleLowerCase(),p=null,m=()=>!!p?.isConnected,h=[],g=e=>h.find(t=>t.id===e)??null,_=e=>{let t=g(e);return t&&!t.pinned?t:null},v=e=>p?.querySelector(e)??null;function y(){let e=c(),n=r&&!e?t.pinned():null;h=ar(n,l(),t.kinds,o.filter,o.sort),o.selected!==null&&!g(o.selected)&&(o.selected=null);let a=s?.state()??null;return jr({...o,mode:t.mode,words:i,kinds:t.kinds,saveKind:t.saveKind,nameMax:t.nameMax,rows:h,usage:e?s.usage():ir(t.usage(),n),loading:!e&&t.loading(),canPaste:Vr!==null,canVersions:!!t.versions,kept:t.downloadKept!==null,place:e?`linked`:`local`,linked:a?{name:a.name,allowed:a.access===`granted`,mirror:s.mirror()}:null,canLink:!!s?.canLink,canPickFolder:!!t.canPickFolder,where:er(),lookOpen:o.look},R)}function b(){m()?e.render({title:a,body:y()}):C()}let x=()=>{},S=()=>{},C=()=>{x(),S()};function w(e){Object.assign(o,e),b()}async function T(e){w({busy:!0,line:null,menu:null});let t;try{t=await e()}catch(e){t={text:e instanceof Error?e.message:String(e),kind:`bad`}}return m()&&w({busy:!1,line:t}),t}function E(e){let t=g(e);t&&(w({selected:e,name:t.name,menu:null,line:null}),v(`#${Or(e)}`)?.scrollIntoView?.({block:`nearest`}))}function D(n){let i=g(n);i&&(r?(e.close(),c()?s.open(i):t.open(i)):i.pinned||(w({selected:n,name:i.name}),O()))}function O(){if(o.busy||o.ask||!c()&&t.loading()||!u())return;let e=t.cleanName(o.name);if(!e){w({line:{text:`Type a name for the ${i.one}.`,kind:`bad`}});return}let n=h.find(t=>f(t.name,e));if(r){n?D(n.id):w({line:{text:`There's no ${i.one} named "${e}" in ${d()}.`,kind:`bad`}});return}let a=l().filter(e=>!c()||e.kind===t.saveKind);a.some(t=>f(t.name,e))?A({kind:`replace`,name:e,alt:t.freeName(e,a)}):k(e,!1)}async function k(n,r){await T(()=>c()?s.save(n,r):t.save(n,r))===null&&m()&&e.close()}function A(e){w({ask:e,menu:null}),v(e.alt?`[data-fd-ask="alt"]`:`[data-fd-ask="no"]`)?.focus(),t.asked?.(e.kind)}function j(e){let n=o.ask;if(w({ask:null}),e===`no`||!n)ne(n);else if(n.kind===`replace`)e===`alt`&&n.alt?k(n.alt,!1):k(n.name,!0);else{let e=_(o.selected);e&&T(()=>t.remove(e.id))}}function M(){let e=_(o.selected);if(!e||o.busy||c())return;w({renaming:e.id,menu:null,line:null});let t=v(`.fd-rename`);t?.focus(),t?.select()}function N(e){let n=o.renaming;if(n===null)return;w({renaming:null}),te();let r=g(n);e!==null&&r&&t.cleanName(e)!==r.name&&T(()=>t.rename(n,e)).then(n=>{n===null&&m()&&w({name:t.cleanName(e)})})}function P(){let e=_(o.selected);e&&!o.busy&&!c()&&A({kind:`delete`,name:e.name})}function F(){let e=_(o.selected);e&&!c()&&(Vr=e.id,w({line:{text:`Copied "${e.name}". Paste makes a copy of it here.`,kind:`info`},menu:null}))}function I(){let e=Vr;e===null||o.busy||c()||(t.files().some(t=>t.id===e)?T(()=>t.duplicate(e)):(Vr=null,w({line:{text:`The ${i.one} you copied has been deleted.`,kind:`bad`}})))}function L(){let e=_(o.selected);e&&!o.busy&&T(()=>c()?s.duplicate(e.id):t.duplicate(e.id))}function ee(){let n=_(o.selected);if(n?.kind!==t.saveKind||c()||!t.versions)return;let{selected:r,name:i,filter:a,sort:s,place:l}=o,u=v(`.fd-rows`)?.scrollTop??0;t.versions(n.id,()=>Ur(e,t,{selected:r,name:i,filter:a,sort:s,place:l,scroll:u}))}function te(){v(`.fd-rows`)?.focus()}function ne(e){e?.kind===`replace`?v(`#fd-name`)?.focus():te()}function re(e){let t=h.findIndex(e=>e.id===o.selected),n=t=>{e.preventDefault();let n=h[Math.max(0,Math.min(h.length-1,t))];n&&E(n.id)},r=e.ctrlKey||e.metaKey;if(e.key===`ArrowDown`)n(t+1);else if(e.key===`ArrowUp`)n(t<0?0:t-1);else if(e.key===`Home`)n(0);else if(e.key===`End`)n(h.length-1);else if(e.key===`Enter`&&o.selected)e.preventDefault(),D(o.selected);else if(e.key===`F2`)e.preventDefault(),M();else if(e.key===`Delete`)e.preventDefault(),P();else if(r&&e.key.toLowerCase()===`c`)e.preventDefault(),F();else if(r&&e.key.toLowerCase()===`v`)e.preventDefault(),I();else if((e.key===`ContextMenu`||e.shiftKey&&e.key===`F10`)&&o.selected){e.preventDefault();let t=v(`#${Or(o.selected)}`)?.getBoundingClientRect();ae(o.selected,t?t.left+24:0,t?t.bottom:0),R.press.key()}}function ie(e){if(e.key===`Tab`&&o.ask){e.preventDefault();let t=[...p?.querySelectorAll(`.fd-ask .btn`)??[]];t[(t.indexOf(document.activeElement)+(e.shiftKey?t.length-1:1))%t.length]?.focus();return}if(e.key!==`Escape`||!(o.menu||o.ask||o.look))return;e.preventDefault(),e.stopPropagation();let t=o.ask,n=o.look&&!t;w({menu:null,ask:null,look:!1}),n?v(`.fd-look`)?.focus():ne(t)}function ae(e,t,n){let r=(v(`.fd`)??p)?.getBoundingClientRect();if(!r)return;w({selected:e,name:g(e)?.name??o.name,menu:{id:e,x:t-r.left,y:n-r.top}});let i=v(`.fd-menu`);if(i){let a=(e,t,n)=>Math.max(0,Math.min(e,n-t)),s={id:e,x:a(t-r.left,i.offsetWidth,r.width),y:a(n-r.top,i.offsetHeight,r.height)};(s.x!==o.menu?.x||s.y!==o.menu?.y)&&w({menu:s})}v(`.fd-menu .mb-item`)?.focus()}function oe(e,n){T(()=>t.add(e,n)).then(()=>w({place:`local`}))}let R={select:E,activate:D,name:e=>{let t=g(o.selected);w({name:e,selected:t&&t.name===e?t.id:null,line:null})},filter:e=>w({filter:e}),sort:e=>w({sort:{key:e,down:o.sort.key===e?!o.sort.down:e===`modified`}}),primary:O,cancel:()=>e.close(),rename:M,renameDone:N,copy:F,paste:I,duplicate:L,remove:P,versions:ee,answer:j,openMenu:ae,press:rr(ae,e=>t.menuOpened?.(e)),closeMenu:()=>{(o.menu||o.look)&&w({menu:null,look:!1})},listKey:re,windowKey:ie,drag:{enter:e=>{Hr(e)&&(e.preventDefault(),o.dropping||w({dropping:!0}))},over:e=>{Hr(e)&&(e.preventDefault(),e.dataTransfer&&(e.dataTransfer.dropEffect=`copy`))},leave:e=>{let t=e.relatedTarget;o.dropping&&!(t instanceof Node&&e.currentTarget.contains(t))&&w({dropping:!1})},drop:e=>{if(!Hr(e))return;e.preventDefault(),e.stopPropagation(),w({dropping:!1});let t=Array.from(e.dataTransfer?.files??[]);t.length>0&&oe(t,`drop`)}},fromComputer:()=>{e.close(),t.fromComputer()},downloadKept:()=>{e.close(),t.downloadKept?.()},fromFolder:()=>v(`.fd-folder-input`)?.click(),folderPicked:e=>{if(!m())return;let n=e.filter(e=>t.folderFile(e.name));n.length===0?w({line:{text:i.noneInFolder,kind:`bad`}}):oe(n,`folder`)},allow:()=>void T(()=>s.allow()),places:tr({state:()=>o,set:w,linked:s,run:T,find:e=>[...p?.querySelectorAll(e)??[]],focusList:te,remember:$n})};if(p=e.open({title:a,body:y()},{displaceable:r}),x=t.onChange(b),S=s?.onChange(b)??(()=>{}),c()&&s.refresh().catch(()=>{}),n){let e=v(`.fd-rows`);e&&(e.scrollTop=n.scroll),te()}else if(r)te();else{let e=v(`#fd-name`);e?.focus(),e?.select()}}function Wr(e,t=Date.now()){let n=new Date(e),r=n.toLocaleTimeString(void 0,{hour:`numeric`,minute:`2-digit`}),i=new Date(t),a=(e,t)=>e.toDateString()===t.toDateString();return a(n,i)?`Today, ${r}`:(i.setDate(i.getDate()-1),a(n,i)?`Yesterday, ${r}`:`${n.toLocaleDateString(void 0,{month:`short`,day:`numeric`})}, ${r}`)}var Gr=`Previous Versions`;function Kr(e,t){let n={selected:t.versions[0]?.key??null,busy:!1,line:null},r=()=>t.versions.find(e=>e.key===n.selected)??null,i=()=>{n.busy||(t.back?t.back():e.close())};async function a(e){if(!e||n.busy)return;n.busy=!0,l();let r=await t.open(e);n.busy=!1,r&&(n.line=r,l())}let o={select:e=>{n.selected=e,l()},open:a,cancel:i,picked:r},s=()=>qr(t,n,o),c=e.open({title:Gr,body:s()});function l(){c.isConnected&&e.render({title:Gr,body:s()})}let u=e.dialog;u.oncancel=t=>{if(!t.cancelable)return e.close();t.preventDefault(),i()},u.onclick=e=>{e.target===u&&i()},c.querySelector(`.pv-row.selected`)?.focus()}function qr(e,t,n){let r=e.versions.map(r=>O`<button type="button" role="option" aria-selected=${r.key===t.selected?`true`:`false`}
      class=${me({"fd-row":!0,"pv-row":!0,selected:r.key===t.selected})}
      @click=${()=>n.select(r.key)} @dblclick=${()=>n.open(r)}>
      ${fr(e.mark)}
      <span class="fd-cell">${Wr(r.at)}</span>
      <span class="fd-cell pv-how">${r.how}</span>
      <span class="fd-cell fd-size-cell">${wr(r.size)}</span>
    </button>`);return O`<div class="pv">
    <p class="pv-intro">${e.intro}</p>
    <div class="fd-list well">
      <div class="fd-rows pv-rows" role="listbox" aria-label="Previous versions of ${e.name}">
        ${r.length>0?r:O`<div class="fd-empty">${e.empty}</div>`}
      </div>
    </div>
    ${t.line?O`<p class=${`fd-line fd-line-${t.line.kind}`} role="alert">${t.line.text}</p>`:w}
    <div class="pv-buttons">
      <button type="button" class="btn" @click=${n.cancel}>Cancel</button>
      <button type="button" class="btn primary" ?disabled=${!n.picked()||t.busy} @click=${()=>n.open(n.picked())}>Open</button>
    </div>
  </div>`}var Jr={one:`tower`,many:`towers`,home:`My Towers`,homeWhere:`in this browser`,all:`All towers`,noneInFolder:`There are no tower files (.vctower or .TDT) in that folder.`,mirror:`Keep a copy of my towers here too`,kept:`An autosave this version couldn't read is kept.`},Yr=[{id:`auto`,label:`Auto-save`,mark:dr},{id:`tower`,label:`Tower`,filter:`Tower (*.vctower)`,mark:lr},{id:`tdt`,label:`SimTower 1994`,filter:`SimTower 1994 (*.TDT)`,mark:ur}],Xr=60,q=new Date(2026,10,20,15,30).getTime(),J=36e5,Zr=()=>[{id:`1`,name:`Harbor Point`,kind:`tower`,size:49152,modified:q-2*J},{id:`2`,name:`Skyline Plaza`,kind:`tower`,size:217088,modified:q-26*J},{id:`3`,name:`Garden Court`,kind:`tower`,size:9216,modified:q-72*J},{id:`4`,name:`OLDTOWER`,kind:`tdt`,size:31744,modified:q-900*J}],Qr=e=>e.replace(/[/\\:*?"<>|]/g,``).replace(/\s+/g,` `).trim().slice(0,Xr),$r=(e,t)=>e.toLocaleLowerCase()===t.toLocaleLowerCase();function ei(){let e=null,t=Zr(),n=10,r=new Set,i=()=>r.forEach(e=>e()),a=t=>{t instanceof HTMLDialogElement&&!e&&(e=new z(t,{gameStopped:()=>!1,toast:()=>void 0}))},o=(e,t)=>{for(let n=1;;n++){let r=n===1?e:`${e} (${n})`;if(!t.some(e=>$r(e.name,r)))return r}},s=(e,r=`tower`)=>(t=[...t.filter(t=>!$r(t.name,e)),{id:String(n++),name:e,kind:r,size:40960,modified:q}],i(),null),c=e=>[{key:`a`,at:q-J,size:48128,how:`Saved by you`},{key:`b`,at:q-3*J,size:46080,how:`Autosaved`},{key:`c`,at:q-30*J,size:40960,how:e===`Harbor Point`?`Original`:`Autosaved`}],l=(n,r)=>{let i=t.find(e=>e.id===n);e&&i&&Kr(e,{name:i.name,versions:c(i.name),mark:lr,intro:`Earlier versions of "${i.name}". Open one to make it a new tower file beside this one; the tower itself doesn't change.`,empty:`No earlier versions yet.`,open:async n=>(s(o(`${i.name} (${n.how})`,t)),e?.close(),null),back:r})},u=e=>({mode:e,words:Jr,kinds:Yr,saveKind:`tower`,nameMax:Xr,cleanName:Qr,freeName:o,folderFile:e=>/\.(vctower|tdt)$/i.test(e),initialName:e===`saveAs`?`Harbor Point`:``,pinned:()=>e===`open`?{id:`auto`,name:`Auto-save (Harbor Point)`,kind:`auto`,pinned:!0,size:48128,modified:q}:null,files:()=>t,usage:()=>({count:t.length,bytes:t.reduce((e,t)=>e+t.size,0)}),loading:()=>!1,onChange:e=>(r.add(e),()=>r.delete(e)),open:()=>void 0,save:async e=>s(e),rename:async(e,n)=>{let r=Qr(n);return t.some(t=>t.id!==e&&$r(t.name,r))?{text:`There's already a tower named "${r}".`,kind:`bad`}:(t=t.map(t=>t.id===e?{...t,name:r}:t),i(),null)},duplicate:async e=>{let n=t.find(t=>t.id===e);return n?s(o(`Copy of ${n.name}`,t),n.kind):null},remove:async e=>(t=t.filter(t=>t.id!==e),i(),null),versions:l,add:async()=>({text:`This sample folder keeps no files.`,kind:`info`}),fromComputer:()=>void 0,downloadKept:null}),d=t=>{e&&Ur(e,u(t))},f=()=>({canLink:!0,state:()=>({name:`Towers`,access:`prompt`}),files:()=>[],usage:()=>({count:0,bytes:0}),onChange:()=>()=>{},refresh:async()=>{},link:async()=>`cancel`,allow:async()=>({text:`This sample folder can't be opened.`,kind:`info`}),unlink:async()=>null,mirror:()=>!1,setMirror:async()=>null,open:()=>void 0,save:async()=>null,duplicate:async()=>null});return O`<div class="g-row">
      <button type="button" class="btn" @click=${()=>d(`open`)}>Open…</button>
      <button type="button" class="btn" @click=${()=>d(`saveAs`)}>Save As…</button>
      <button type="button" class="btn" @click=${()=>l(`1`)}>Previous Versions…</button>
      <button type="button" class="btn" @click=${()=>{e&&Ur(e,{...u(`open`),linked:f(),startIn:`linked`})}}>Open a linked folder…</button>
      <button type="button" class="btn" @click=${()=>{t=Zr(),i()}}>Put the sample folder back</button>
    </div>
    <dialog id="modal" ${j(a)}></dialog>`}var ti=[`Bronze`,`Silver`,`Gold`],ni=[`bronze`,`silver`,`gold`],ri=`M3 1h3v1H3zM4 2h3v1H4zM5 3h3v1H5zM6 4h2v2H6zM10 1h3v1h-3zM9 2h3v1H9zM8 3h3v1H8zM8 4h2v2H8z`,ii=`M6 7h4v1H6zM4 8h8v6H4zM6 14h4v1H6z`,ai=`M5 8h2v1H5zM5 9h1v1H5z`,oi=`M6 6h4v1H6zM4 7h2v1H4zM10 7h2v1h-2zM3 8h1v6H3zM12 8h1v6h-1zM4 14h2v1H4zM10 14h2v1h-2zM6 15h4v1H6z`;function si(e,t,n){return O`<span class=${t?`scn-medal won ${ni[e]}`:`scn-medal`} title=${n??w}
    >${T`<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" focusable="false" shape-rendering="crispEdges"><path class="scn-medal-ribbon" d=${ri}></path><path class="scn-medal-face" d=${ii}></path><path class="scn-medal-glint" d=${ai}></path><path class="scn-medal-rim" d=${oi}></path></svg>`}</span
  >`}function ci(e){return e.locked===null?e.best===0?`Not won yet`:`Best result: ${ti[e.best-1]}`:`Locked`}function li(e){let t=e.best===0?`Not won yet`:ti[e.best-1];return O`<span class="scn-medals" role="img" aria-label=${ci(e)}
    ><span class="scn-medal-row" aria-hidden="true"
      >${ti.map((t,n)=>si(n,e.best>n,t))}</span
    ><span class="scn-medal-word" aria-hidden="true">${t}</span></span
  >`}function ui(e,t,n){return O`<td class=${e.earned?`earned`:w} colspan=${t>1?t:w}>
    <span class="scn-tick" aria-hidden="true">${e.earned?`✓`:``}</span>${e.text}${e.earned?O`<span class="scn-hidden"> (reached)</span>`:w}${n}
  </td>`}function di(e){return O`<table class="scn-goals">
    <thead>
      <tr>
        <th scope="col"><span class="scn-hidden">Goal</span></th>
        ${ti.map((e,t)=>O`<th scope="col">
              ${si(t,!0)}${e}
            </th>`)}
      </tr>
    </thead>
    <tbody>
      ${e.map(e=>O`<tr>
            <th scope="row">${e.label}</th>
            ${e.needed&&e.marks[0]?ui(e.marks[0],3,O` <span class="scn-needed">Needed for every medal</span>`):ti.map((t,n)=>{let r=e.marks[n];return r?ui(r,1,w):O`<td></td>`})}
          </tr>`)}
    </tbody>
  </table>`}function fi(e){return O`<div class="scn-details">
    <h3 class="scn-h">${e.title}</h3>
    <dl class="scn-facts">
      ${e.facts.map(e=>O`<dt>${e.label}</dt><dd>${e.value}</dd>`)}
      <dt>Result</dt>
      <dd>${e.locked===null?li(e):`Locked`}</dd>
    </dl>
    ${e.locked===null?O`<fieldset class="scn-group">
            <legend>Situation</legend>
            <p>${e.brief}</p>
          </fieldset>
          <fieldset class="scn-group">
            <legend>Goals</legend>
            ${di(e.goals)}
          </fieldset>`:O`<p class="scn-lock">${e.locked}</p>`}
  </div>`}function pi(e,t,n){let r=e.locked!==null;return O`<li class=${r?`scn-row locked`:`scn-row`}>
    <span class="scn-num" aria-hidden="true">${t}</span>
    <div class="scn-main">
      <div class="scn-head">
        <b class="scn-title">${e.title}</b>
        <span class="scn-meta">${e.facts.map(e=>e.value).join(` · `)}</span>
      </div>
      <p class="scn-brief">${r?e.locked:e.brief}</p>
    </div>
    <div class="scn-side">
      ${r?O`<span class="scn-locked">Locked</span>`:O`${li(e)}<button
              type="button"
              class="btn primary"
              aria-label=${`Play ${e.title}`}
              @click=${()=>n.play(e.id)}
            >
              Play
            </button>`}
    </div>
  </li>`}function mi(e,t){return O`<ol class="scn-rows well">
    ${e.map((e,n)=>pi(e,n+1,t))}
  </ol>`}function hi(e,t){return O`<section class="win scn-launch" aria-labelledby="scn-launch-title">
    <div class="win-title">
      ${e.icon?E(e.icon,{size:16}):w}<span id="scn-launch-title">${e.title}</span>
    </div>
    <div class="scn-launch-body">
      <h2 class="scn-launch-h">${e.heading}</h2>
      ${mi(e.entries,t)}
      ${e.foot?O`<div class="scn-foot">${e.foot}</div>`:w}
    </div>
  </section>`}var gi=e=>`scn-opt-${e}`;function _i(e){if(e.lead?.some(t=>t.id===e.picked))return!0;let t=e.entries.find(t=>t.id===e.picked);return t!==void 0&&t.locked===null}function vi(e){return[...(e.lead??[]).map(e=>e.id),...e.entries.map(e=>e.id)]}function yi(e,t){let n=vi(e);if(n.length===0)return null;let r=n.indexOf(e.picked);switch(t){case`ArrowDown`:return r<0?n[0]:n[Math.min(n.length-1,r+1)];case`ArrowUp`:return r<0?n[0]:n[Math.max(0,r-1)];case`Home`:return n[0];case`End`:return n[n.length-1];default:return null}}var bi=e=>e?.scrollIntoView?.({block:`nearest`}),xi=()=>{};function Si(e,t,n,r,i,a){return O`<li
    id=${gi(e)}
    class=${r?`scn-option selected`:`scn-option`}
    role="option"
    aria-selected=${r?`true`:`false`}
    ${j(r?bi:xi)}
    @click=${()=>a.pick(e)}
    @dblclick=${()=>{a.pick(e),i&&a.play()}}
  >
    <span class="scn-option-name">${t}</span>${n}
  </li>`}function Ci(e,t){let n=_i(e),r=e.lead??[],i=r.find(t=>t.id===e.picked),a=e.entries.find(t=>t.id===e.picked),o=w;i?o=O`<div class="scn-details"><h3 class="scn-h">${i.title}</h3>${i.details}</div>`:a&&(o=fi(a));let s=r=>{if(r.key===`Enter`){r.preventDefault(),n&&t.play();return}let i=yi(e,r.key);i!==null&&(r.preventDefault(),i!==e.picked&&t.pick(i))},c=vi(e).includes(e.picked)?gi(e.picked):w;return{title:O`${E(e.icon??`folder`,{size:16})}${e.title??`New Scenario`}`,body:O`<div class="scn-dialog">
        <ul
          class="scn-listbox well"
          role="listbox"
          aria-label="Scenarios"
          tabindex="0"
          aria-activedescendant=${c}
          @keydown=${s}
        >
          ${r.map(n=>Si(n.id,n.title,O`<span class="scn-note">${n.note}</span>`,n.id===e.picked,!0,t))}
          ${e.entries.map(n=>Si(n.id,n.title,n.locked===null?li(n):O`<span class="scn-note">Locked</span>`,n.id===e.picked,n.locked===null,t))}
        </ul>
        <div class="scn-pane">${o}</div>
      </div>
      <div class="modal-actions modal-footer">
        <button type="button" class="btn" data-act="cancel" @click=${t.cancel}>Cancel</button>
        <button type="button" class="btn primary" data-act="play" ?disabled=${!n} @click=${t.play}>
          Play
        </button>
      </div>`}}var wi=.1,Y={sky:`#0b1030`,skyLow:`#141a44`,ground:`#06081a`,star:`#e6dcc0`,faintStar:`#3a4266`,moon:`#f3eacb`,darkRoom:`#1b2238`,slab:`#2a3150`,shaft:`#262b40`,car:`#c0c0c0`,carDoor:`#9a9a9a`,carInside:`#2a2f45`,amber:`#ffc94a`},X={office:`#bfe0ff`,home:`#ffc94a`,hotel:`#ff9a6a`,shop:`#7cff6a`,lobby:`#e6dcc0`},Ti=[X.office,X.home,X.hotel,X.home,X.office,X.shop];function Z(e,t,n){return t+Math.floor(e()*(n-t+1))}function Q(e,t){return t[Math.floor(e()*t.length)]??t[0]}var Ei=3;function Di(e,t,n,r=window){let i=e.getContext(`2d`);if(!i)return()=>{};if(i.imageSmoothingEnabled=!1,n){for(let e=0;e<Ei;e+=1/30)t.step(1/30);return t.draw(i),()=>{}}t.draw(i);let a=-1,o=0,s=0,c=n=>{if(!e.isConnected)return;s=r.requestAnimationFrame(c);let l=a<0?0:(n-a)/1e3;a=n,o+=l,o<1/30||(t.step(Math.min(wi,o)),o=0,t.draw(i))};return s=r.requestAnimationFrame(c),()=>r.cancelAnimationFrame(s)}function Oi(e,t){e.width=Math.max(1,Math.ceil(t.innerWidth/4)),e.height=Math.max(1,Math.ceil(t.innerHeight/4))}function ki(e,t=document){let n=t.defaultView??window,r=()=>n.performance.now(),i=r(),a=t.activeElement instanceof HTMLElement?t.activeElement:null,o=A(t,O`<div id="screensaver" role="dialog" aria-modal="true" aria-label="Screen saver" tabindex="-1">
      <canvas aria-hidden="true"></canvas>
      <p class="screensaver-hint" role="status">${e.hint??`Screen saver. Press any key or move the mouse to go back.`}</p>
    </div>`).elements[0],s=o.querySelector(`canvas`);t.body.appendChild(o),o.focus({preventScroll:!0});let c=()=>{},l=()=>{c(),Oi(s,n),c=Di(s,e.makeScene(s.width,s.height),e.still,n)};l();let u=!1,d=null,f={capture:!0,passive:!1},p=e=>{e.preventDefault(),e.stopImmediatePropagation()},m=()=>{if(u)return;u=!0,c();for(let e of Ai)n.removeEventListener(e,h,f);n.removeEventListener(`pointermove`,g,f),n.removeEventListener(`resize`,l),o.remove();let t=r()+600,s=e=>{r()<t&&p(e)};for(let e of ji)n.addEventListener(e,s,f);n.setTimeout(()=>{for(let e of ji)n.removeEventListener(e,s,f)},600),a?.focus({preventScroll:!0}),e.onEnd(r()-i)},h=e=>{p(e),r()-i>=400&&m()},g=e=>{let t=e;t.pointerType!==`touch`&&(d?Math.hypot(t.clientX-d.x,t.clientY-d.y)>8&&r()-i>=400&&m():d={x:t.clientX,y:t.clientY})};for(let e of Ai)n.addEventListener(e,h,f);return n.addEventListener(`pointermove`,g,f),n.addEventListener(`resize`,l),m}var Ai=[`keydown`,`pointerdown`,`mousedown`,`touchstart`,`wheel`,`click`,`contextmenu`],ji=[`click`,`keyup`,`keypress`,`pointerup`,`mouseup`,`touchend`,`contextmenu`];function Mi(e,t,n){let r=e>0?e:n.innerWidth,i=t>0?t:n.innerHeight;return{w:Math.max(1,Math.ceil(r/4)),h:Math.max(1,Math.ceil(i/4))}}function Ni(e,t,n=window){let r=()=>{},i=0,a=()=>{r();let{w:i,h:a}=Mi(e.clientWidth,e.clientHeight,n);e.width=i,e.height=a,r=Di(e,t.makeScene(i,a),t.still,n)},o=()=>{r(),n.cancelAnimationFrame(i),i=0,n.removeEventListener(`resize`,c)},s=()=>{i=0,e.isConnected?a():o()};function c(){if(!e.isConnected)return o();i===0&&(i=n.requestAnimationFrame(s))}return e.isConnected?a():i=n.requestAnimationFrame(s),n.addEventListener(`resize`,c),o}var Pi=[`night`,`stars`,`express`,`endless`,`marquee`],Fi={night:`Night Shift`,stars:`Skyline Starfield`,express:`Express Elevators`,endless:`Endless Tower`,marquee:`Bulletin Marquee`},Ii=`none`,Li=[1,3,5,10,15];function Ri(e){return{saver:`night`,waitMinutes:5,onReturn:!e}}var zi={waitCaption:`minutes`,note:`Any key, click or tap, or moving the mouse, ends it, and that input goes nowhere else.`};function Bi(e,t,n={}){let r={...zi,...n},i=e.saver===Ii;return O`
    <div class="saver-monitor" aria-hidden="true">
      <div class="saver-bezel"><canvas class="saver-screen" width=${88} height=${66}></canvas></div>
      <div class="saver-stand"></div>
    </div>
    <fieldset class="saver-group">
      <legend>Screen saver</legend>
      <div class="saver-row">
        <select
          id="saver-pick"
          aria-label="Screen saver"
          @change=${e=>t.onPick(e.target.value)}
        >
          <option value=${Ii} .selected=${i}>(None)</option>
          ${Pi.map(t=>O`<option value=${t} .selected=${e.saver===t}>${Fi[t]}</option>`)}
        </select>
        <button type="button" class="btn" data-saver="preview" ?disabled=${i} @click=${t.onPreview}>
          Preview
        </button>
      </div>
      <div class="saver-row">
        <label for="saver-wait">Wait:</label>
        <select
          id="saver-wait"
          ?disabled=${i}
          @change=${e=>t.onWait(Number(e.target.value))}
        >
          ${Li.map(t=>O`<option value=${t} .selected=${e.waitMinutes===t}>${t}</option>`)}
        </select>
        <span>${r.waitCaption}</span>
      </div>
      <label class="saver-check">
        <input
          type="checkbox"
          id="saver-return"
          ?disabled=${i}
          .checked=${e.onReturn}
          @change=${e=>t.onReturn(e.target.checked)}
        />
        Also when I come back to this tab after that long
      </label>
    </fieldset>
    <p class="saver-note">${r.note}</p>
    ${Sn([{label:`Cancel`,act:`cancel`,onPress:t.onCancel},{label:`OK`,primary:!0,act:`ok`,onPress:t.onOk}])}
  `}function Vi(e,t,n){return{title:`Screen Saver`,body:Bi(e,t,n)}}function Hi(e,t,n,r={}){let i={...t},a=()=>{},o=null,s=()=>{a(),a=()=>{};let e=o?.querySelector(`.saver-screen`);if(e){if(i.saver===`none`){let t=e.getContext(`2d`);t&&(t.fillStyle=`#000`,t.fillRect(0,0,88,66))}else a=Di(e,n.makeScene(i.saver,88,66),n.still())}},c=()=>{a(),e.close()},l={onPick:t=>{i.saver=t,e.render(Vi(i,l,r)),s()},onWait:e=>{i.waitMinutes=e},onReturn:e=>{i.onReturn=e},onPreview:()=>{if(i.saver===`none`)return;let t=i.saver;c(),n.preview(t,()=>Hi(e,i,n,r))},onOk:()=>{n.save({...i}),c()},onCancel:c};o=e.open(Vi(i,l,r),{displaceable:!0});let u=o.querySelector(`#saver-pick`),d=o.querySelector(`#saver-wait`);u&&(u.value=i.saver),d&&(d.value=String(i.waitMinutes)),s()}function Ui(e,t,n=Math.random){let r=e/2,i=t/2,a=Math.max(40,Math.floor(e*t/40)),o=e=>({x:n()*2-1,y:n()*2-1,z:e?.6+n()*.4:.05+n()*.95,color:Q(n,Ti)}),s=Array.from({length:a},()=>o(!1));return{step(n){for(let a=0;a<s.length;a++){let c=s[a];c.z-=n*.22;let l=r+c.x/c.z*r,u=i+c.y/c.z*i;(c.z<=.03||l<-4||l>e+4||u<-4||u>t+4)&&(s[a]=o(!0))}},draw(n){n.fillStyle=Y.sky,n.fillRect(0,0,e,t);for(let e of s){let t=Math.round(r+e.x/e.z*r),a=Math.round(i+e.y/e.z*i),o=Math.max(1,Math.round((1-e.z)*4));n.globalAlpha=Math.min(1,(1-e.z)*1.6),o>2?(n.fillStyle=Y.faintStar,n.fillRect(t,a,o+1,o),n.fillStyle=e.color,n.fillRect(t+1,a+1,o-1,o-2)):(n.fillStyle=e.color,n.fillRect(t,a,o+ +(o>1),o))}n.globalAlpha=1}}}var Wi=[`#ffc94a`,`#ff9a6a`,`#bfe0ff`,`#7cff6a`,`#ff6ad5`];function Gi(e,t,n=Math.random){let r=Math.max(5,Math.floor(e*t/700)),i=r=>{let i=Q(n,[1,1,2,2,3]);return{x:r?n()*(e+20):e*.3+n()*(e*.7+30),y:r?n()*(t+20)-20:-30+n()*22,scale:i,speed:5+i*4,door:0,doorDir:0,wait:1+n()*4,rider:Q(n,Wi)}},a=Array.from({length:r},()=>i(!0)).sort((e,t)=>e.scale-t.scale),o=Array.from({length:Math.floor(e*t/120)},()=>({x:Z(n,0,e-1),y:Z(n,0,t-1)}));return{step(e){for(let r=0;r<a.length;r++){let o=a[r];o.x-=o.speed*e,o.y+=o.speed*e*.55,o.doorDir===0?(o.wait-=e,o.wait<=0&&(o.doorDir=1)):(o.door+=o.doorDir*e*1.2,o.door>=1?(o.door=1,o.doorDir=-1):o.door<=0&&(o.door=0,o.doorDir=0,o.wait=2+n()*4)),(o.x<-8*o.scale||o.y>t+12*o.scale)&&(a[r]=i(!1),a[r].scale=o.scale,a[r].speed=o.speed)}},draw(n){n.fillStyle=Y.sky,n.fillRect(0,0,e,t),n.fillStyle=Y.faintStar;for(let e of o)n.fillRect(e.x,e.y,1,1);for(let e of a)Ki(n,e)}}}function Ki(e,t){let n=t.scale,r=Math.round(t.x),i=Math.round(t.y),a=5*n,o=7*n;e.fillStyle=`#0a0a0a`,e.fillRect(r-1,i-1,a+2,o+2),e.fillStyle=Y.car,e.fillRect(r,i,a,o),e.fillStyle=Y.amber,e.fillRect(r+Math.floor(a/2)-n,i+n,2*n,n);let s=r+n,c=i+2*n,l=a-2*n,u=o-3*n;e.fillStyle=Y.carInside,e.fillRect(s,c,l,u),e.fillStyle=t.rider,e.fillRect(s+Math.floor(l/2)-Math.ceil(n/2),c+n,n,n),e.fillRect(s+Math.floor(l/2)-n,c+2*n,2*n,u-2*n);let d=l/2,f=Math.round(d*t.door);e.fillStyle=Y.carDoor,e.fillRect(s,c,Math.ceil(d)-f,u),e.fillRect(s+Math.floor(d)+f,c,Math.ceil(d)-f,u)}var qi=[`#ffc94a`,`#50e0ff`,`#7cff6a`,`#ff6ad5`,`#e6dcc0`];function Ji(e,t,n,r=Math.random){let i=n.length>0?n:[`Verticopolis`],a=Math.max(7,Math.round(t*.16)),o=`bold ${a}px Tahoma, Verdana, sans-serif`,s=0,c=Math.round(e*.15),l=Z(r,a+2,Math.max(a+2,t-4)),u=-1;return{step(n){c-=n*Math.max(16,e*.22),u>=0&&c<-u-4&&(s=(s+1)%i.length,c=e,l=Z(r,a+2,Math.max(a+2,t-4)),u=-1)},draw(n){n.fillStyle=`#000`,n.fillRect(0,0,e,t),n.font=o,u<0&&(u=n.measureText(i[s]).width),n.fillStyle=qi[s%qi.length],n.fillText(i[s],Math.round(c),l)}}}function Yi(e,t,n){let r=1/0,i=-1/0,a=1/0,o=-1/0;for(let t of e.structure)r=Math.min(r,t.x),i=Math.max(i,t.x+t.width),a=Math.min(a,t.floor),o=Math.max(o,t.floor);let s=n-3,c=o-a+1,l=Math.max(1,Math.min(4,Math.floor(n*.8/c))),u=Math.min(2,t*.86/Math.max(1,i-r)),d=Math.floor((t-(i-r)*u)/2);return{ground:s,rowH:l,px:e=>d+Math.floor((e-r)*u),span:(e,t)=>Math.max(1,Math.floor((e-r+t)*u)-Math.floor((e-r)*u)),py:e=>s-(e-a+1)*l}}function Xi(e){let t=Z(e,30,60),n=[],r=[],i=0,a=Z(e,60,90);for(let o=0;o<t;o++){o>2&&e()<.12&&a-i>20&&(e()<.5?i+=Z(e,3,8):a-=Z(e,3,8)),n.push({floor:o,x:i,width:a-i});for(let t=i;t<a;){let n=Math.min(a-t,Z(e,3,9));r.push({floor:o,x:t,width:n,color:o===0?X.lobby:Q(e,Ti),lit:o===0||e()<.55}),t+=n+1}}let o=Math.floor(a/2);return{structure:n,rooms:r,shafts:[{x:o-12,width:4,bottom:0,top:t-1},{x:o+10,width:4,bottom:0,top:Math.floor(t*.6)}]}}function Zi(e,t,n,r=Math.random,i=()=>null){let a=n&&n.rooms.length>0?n:Xi(r),o=Yi(a,e,t),s=o.rowH>1?o.rowH-1:1,c=a.rooms.map(e=>({x:o.px(e.x),y:o.py(e.floor),w:o.span(e.x,e.width),h:s,color:e.color,lit:e.lit})),l=a.shafts.map(e=>{let t=o.py(e.bottom),n=o.py(e.top);return{x:o.px(e.x),w:Math.max(1,o.span(e.x,e.width)),bottom:t,top:n,pos:t,target:n+Math.floor(r()*(t-n+1)),wait:r()*2}}),u=Array.from({length:Math.floor(e*t/90)},()=>({x:Z(r,0,e-1),y:Z(r,0,Math.floor(t*.75)),phase:r()*6.28,rate:.3+r()*.6})),d=i();d&&(d.canvas.width=e,d.canvas.height=t);let f=(e,t)=>{e.fillStyle=t.lit?t.color:Y.darkRoom,e.fillRect(t.x,t.y,t.w,t.h)},p=n=>{n.clearRect(0,0,e,t),n.fillStyle=Y.slab;for(let e of a.structure)n.fillRect(o.px(e.x),o.py(e.floor),o.span(e.x,e.width),o.rowH);for(let e of c)f(n,e);n.fillStyle=Y.shaft;for(let e of l)n.fillRect(e.x,e.top,e.w,e.bottom-e.top+o.rowH)};d&&p(d);let m=Math.max(1,Math.min(60,c.length/30)),h=0,g=0,_=null;return{step(e){for(h+=e,g+=e*m;g>=1&&c.length>0;){--g;let e=c[Math.floor(r()*c.length)];e.lit=!e.lit,d&&f(d,e)}for(let t of l){if(t.wait>0){t.wait-=e;continue}let n=t.target-t.pos,i=6*o.rowH*e;Math.abs(n)<=i?(t.pos=t.target,t.wait=.6+r()*1.6,t.target=t.top+Math.floor(r()*(t.bottom-t.top+1))):t.pos+=Math.sign(n)*i}},draw(n){_||(_=n.createLinearGradient(0,0,0,t),_.addColorStop(0,Y.sky),_.addColorStop(1,Y.skyLow)),n.fillStyle=_,n.fillRect(0,0,e,t),n.fillStyle=Y.star;for(let e of u)n.globalAlpha=.45+.4*Math.sin(h*e.rate+e.phase),n.fillRect(e.x,e.y,1,1);n.globalAlpha=1;let r=Math.floor(h*1.5%(e+20)-10),i=Math.floor(t*.12);n.fillStyle=Y.moon,n.fillRect(r,i,4,4),n.fillRect(r+1,i-1,2,6),n.fillRect(r-1,i+1,6,2),n.fillStyle=Y.ground,n.fillRect(0,o.ground,e,t-o.ground),d?n.drawImage(d.canvas,0,0):p(n),n.fillStyle=Y.car;for(let e of l)n.fillRect(e.x,Math.round(e.pos),e.w,s)}}}function Qi(e,t,n=Math.random,r=()=>null){let i=t-3,a=r();a&&(a.canvas.width=e,a.canvas.height=t);let o=(e,t)=>{e.fillStyle=Y.slab,e.fillRect(t.l,t.y+3-1,t.r-t.l,1)},s=(e,t,n)=>{e.fillStyle=n.color,e.fillRect(n.x,t.y,n.w,2)},c=e=>{l.push(e),a&&o(a,e)},l=[],u=[],d=0,f=X.lobby,p=0,m=0,h=0,g=()=>{let r=Math.max(18,Math.floor((.4+n()*.3)*e)),o=Math.floor(4+n()*Math.max(1,e-r-8));l=[],a?.clearRect(0,0,e,t),c({y:i-3,l:o,r:o+r,rooms:[]});let s=Math.max(1,Math.floor(r/22));u=Array.from({length:s},(e,t)=>o+Math.floor((t+1)*r/(s+1))),d=o,f=X.lobby,p=0,m=0,h=0};g();let _=()=>l[l.length-1];return{step(e){if(p>0)p-=e,p<=0&&(m=1);else if(m>0)m-=e*.8,m<=0&&g();else for(h+=e*18;h>=1&&p<=0;){--h;let e=_();if(d>=e.r){let t=e.y-3;if(t<6){p=2.5;break}let{l:r,r:i}=e;l.length>2&&n()<.15&&i-r>12&&(n()<.5?r+=Z(n,2,4):i-=Z(n,2,4)),c({y:t,l:r,r:i,rooms:[]}),d=r,f=Q(n,Ti);continue}let t=Math.min(e.r-d,Z(n,2,6)),r={x:d,w:t,color:n()<.7?f:Q(n,Ti)};e.rooms.push(r),a&&s(a,e,r),d+=t+1}},draw(n){if(n.fillStyle=Y.sky,n.fillRect(0,0,e,t),n.fillStyle=Y.ground,n.fillRect(0,i,e,t-i),a)n.drawImage(a.canvas,0,0);else for(let e of l){o(n,e);for(let t of e.rooms)s(n,e,t)}let r=_();n.fillStyle=Y.shaft;for(let e of u)e>=r.l&&e<r.r&&n.fillRect(e,r.y,2,i-r.y);if(p<=0&&m<=0){let e=r.l+Math.floor((r.r-r.l)/2),t=Math.max(1,r.y-12);n.fillStyle=Y.amber,n.fillRect(e,t,1,r.y-t),n.fillRect(e-10,t,22,1),n.fillStyle=Y.star,n.fillRect(Math.max(e-10,Math.min(e+11,d)),t+1,1,Math.max(1,r.y-t-3))}m>0&&(n.globalAlpha=1-m,n.fillStyle=`#000`,n.fillRect(0,0,e,t),n.globalAlpha=1)}}}var $i=[`Sample Tower`,`Population 1,234`,`Three stars`,`The hotel is full tonight`];function ea(e){let t=e>>>0;return()=>{t=t+1831565813>>>0;let e=t;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}}function ta(e,t,n,r=Math.random){switch(e){case`night`:return Zi(t,n,null,r);case`stars`:return Ui(t,n,r);case`express`:return Gi(t,n,r);case`endless`:return Qi(t,n,r);case`marquee`:return Ji(t,n,$i,r)}}var na=88,ra=66;function ia(e){return O`<figure class="g-saver">
    <div class="saver-monitor" aria-hidden="true">
      <div class="saver-bezel">
        <canvas class="saver-screen" width=${na} height=${ra} ${j(t=>{t instanceof HTMLCanvasElement&&Di(t,ta(e,na,ra,ea(7)),!0)})}></canvas>
      </div>
      <div class="saver-stand"></div>
    </div>
    <figcaption><strong>${Fi[e]}</strong></figcaption>
  </figure>`}function aa(){return O`<div class="g-row">${Pi.map(ia)}</div>`}function oa(){let e=null,t=Ri(!1),n=()=>window.matchMedia(`(prefers-reduced-motion: reduce)`).matches;return O`<div class="g-row">
      <button type="button" class="btn" @click=${()=>{e&&Hi(e,t,{makeScene:(e,t,n)=>ta(e,t,n),still:n,save:e=>{t=e},preview:(e,t)=>{ki({makeScene:(t,n)=>ta(e,t,n),still:n(),onEnd:t})}})}}>Screen Saver…</button>
    </div>
    <dialog id="modal" ${j(t=>{t instanceof HTMLDialogElement&&!e&&(e=new z(t,{gameStopped:()=>!1,toast:()=>void 0}))})}></dialog>`}var sa=(e,t)=>t.map((t,n)=>({text:t,earned:e>n})),ca=[{id:`morning`,title:`Morning Crush`,facts:[{label:`Rules`,value:`Classic`},{label:`Length`,value:`6 days`}],brief:`Every office is rented and one elevator carries everyone. Bring the morning wait down before the week ends.`,best:2,locked:null,goals:[{label:`Load in the busiest hour`,marks:sa(2,[`At most 50%`,`At most 25%`,`At most 18%`])},{label:`Funds`,marks:sa(3,[`At least $1M`,`At least $1.5M`,`At least $2M`])}]},{id:`noon`,title:`Noon Rush`,facts:[{label:`Rules`,value:`Modern`},{label:`Length`,value:`4 days`}],brief:`A small tower with a food court and $300,000. Keep the lunch crowd moving.`,best:0,locked:null,goals:[{label:`Rating`,marks:sa(0,[`3 stars or more`]),needed:!0},{label:`Population`,marks:sa(0,[`At least 600`,`At least 900`,`At least 1,200`])}]},{id:`night`,title:`Night Line`,facts:[{label:`Rules`,value:`Modern`},{label:`Length`,value:`60 days`}],brief:`Three stations and a parking problem.`,best:0,locked:`Win Noon Rush to open it.`,goals:[]}];function la(){let e=null,t=null,n=`Press Play, or open the dialog.`,r={lead:[{id:`sandbox`,title:`Sandbox`,note:`No goals`,details:O`<p>Every tool and no money limit. There is nothing to win.</p>`}],entries:ca,picked:`morning`},i=e=>{n=e,c()},a=e=>[...r.lead??[],...ca].find(t=>t.id===e)?.title??e,o={pick:t=>{r={...r,picked:t},e?.render(Ci(r,o))},play:()=>{e?.close(),i(`Play ${a(r.picked)}.`)},cancel:()=>e?.close()},s=()=>e?.open(Ci(r,o));function c(){t&&C(O`<div class="g-backdrop">
          <canvas class="scene-backdrop" aria-hidden="true" ${j(u)}></canvas>
          ${hi({title:`Sample Game`,icon:`brand`,heading:`Choose a scenario`,entries:ca,foot:O`<span><b>Sandbox.</b> Every tool and no money limit.</span>
              <button type="button" class="btn" @click=${()=>i(`Sandbox pressed.`)}>New Sandbox</button>`},{play:e=>i(`Play ${a(e)}.`)})}
        </div>
        <div class="g-row">
          <button type="button" class="btn" @click=${s}>New Scenario…</button>
        </div>
        <p class="g-title-said" role="status">${n}</p>`,t)}let l=null,u=e=>{if(!(e instanceof HTMLCanvasElement)||e===l)return;l=e;let t=()=>document.createElement(`canvas`).getContext(`2d`);Ni(e,{makeScene:(e,n)=>Qi(e,n,ea(7),t),still:window.matchMedia(`(prefers-reduced-motion: reduce)`).matches})};return O`<div class="g-scenarios" ${j(e=>{e instanceof HTMLElement&&e!==t&&(t=e,c())})}></div>
    <dialog id="modal" ${j(t=>{t instanceof HTMLDialogElement&&!e&&(e=new z(t,{gameStopped:()=>!1,toast:()=>void 0}))})}></dialog>`}var ua=[{value:`auto`,label:`Automatic (recommended)`},{value:`hardware`,label:`Graphics card`},{value:`software`,label:`Software (compatibility)`}],da=[{value:0,label:`Off`},{value:60,label:`60 per second`},{value:30,label:`30 per second`}];function fa(e,t){let n=e.renderer===null?w:O`
          <div class="set-row set-pick">
            <label for="set-renderer">Draw the tower with</label>
            <select
              id="set-renderer"
              aria-describedby="note-renderer"
              .value=${V(e.renderer)}
              @change=${e=>t.onRenderer(e.target.value)}
            >
              ${ua.map(t=>O`<option value=${t.value} ?selected=${t.value===e.renderer}>${t.label}</option>`)}
            </select>
            <p class="set-note" id="note-renderer">
              Automatic uses the graphics card, and software when the card can't draw. Software (compatibility) turns
              hardware acceleration off: try it if the tower flickers, goes black or freezes. Applies the next time the
              game starts.
            </p>
          </div>
        `;return O`
    <h3>Graphics</h3>
    ${n}
    <div class="set-row set-pick">
      <label for="set-frame-cap">Frame rate limit</label>
      <select
        id="set-frame-cap"
        aria-describedby="note-frame-cap"
        .value=${V(String(e.frameCap))}
        @change=${e=>t.onFrameCap(Number(e.target.value))}
      >
        ${da.map(t=>O`<option value=${t.value} ?selected=${t.value===e.frameCap}>${t.label}</option>`)}
      </select>
      <p class="set-note" id="note-frame-cap">
        A limit saves battery on laptops and handhelds. Applies the next time a tower opens.
      </p>
    </div>
  `}var pa=[{id:`vol-music`,kind:`music`,label:`Music`},{id:`vol-ambience`,kind:`ambience`,label:`Ambience`},{id:`vol-sfx`,kind:`sfx`,label:`Effects`}],ma=e=>`${Math.round(e*100)}%`;function ha(e,t,n){let r=e.steadyClockFixed!==null,i=e.passersBy===null?w:O`
          <div class="set-row">
            <label class="set-switch"
              ><input
                type="checkbox"
                id="set-passers-by"
                role="switch"
                aria-describedby="note-passers-by"
                .checked=${V(e.passersBy)}
                @change=${t.onPassersBy}
              /><span>Show decorative passers-by</span></label
            >
            <p class="set-note" id="note-passers-by">
              People who stroll the corridors to make the tower feel lived in. They aren't tenants or visitors and
              don't affect the game. Off unless you turn it on; reduced motion hides them.
            </p>
          </div>
        `,a=e.autoBridge===null?w:O`
          <h3>Building</h3>
          <div class="set-row">
            <label class="set-switch"
              ><input
                type="checkbox"
                id="set-auto-bridge"
                role="switch"
                aria-describedby="note-auto-bridge"
                .checked=${V(e.autoBridge)}
                @change=${t.onAutoBridge}
              /><span>Bridge floors between rooms</span></label
            >
            <p class="set-note" id="note-auto-bridge">
              When on, dropping a room or floor near existing structure fills the walkway between them. Turn off and
              floors still appear under each room, just never across the gap, so separate sections stay disconnected.
            </p>
          </div>
        `;return O`
    <h3>Sound</h3>
    <p style="color:var(--muted)">
      Levels apply right away and are remembered on this device. The sound button up top mutes everything.
    </p>
    ${pa.map(n=>O`
        <div class="vol-row">
          <label for=${n.id}>${n.label}</label
          ><input
            id=${n.id}
            type="range"
            min="0"
            max="100"
            step="1"
            .value=${V(String(Math.round(e.volumes[n.kind]*100)))}
            @input=${e=>t.onVolume(n.kind,Number(e.target.value)/100)}
          /><span class="vol-val" data-vol-val=${n.id} aria-hidden="true">${ma(e.volumes[n.kind])}</span>
        </div>
      `)}
    <h3>Motion and pace</h3>
    <div class="set-row">
      <label class="set-switch"
        ><input
          type="checkbox"
          id="set-reduce-motion"
          role="switch"
          aria-describedby="note-reduce-motion"
          .checked=${V(e.reducedMotionForced||e.reducedMotion)}
          ?disabled=${e.reducedMotionForced}
          @change=${t.onReducedMotion}
        /><span>${e.reducedMotionForced?`Reduced motion (system)`:`Reduced motion`}</span></label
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
          .checked=${V(r||e.steadyClock)}
          ?disabled=${r}
          @change=${t.onSteadyClock}
        /><span>Steady clock</span></label
      >
      <p class="set-note" id="note-steady-clock">
        ${e.steadyClockFixed??`As in 1994, the clock normally runs slow through the lunch rush and fast overnight (a full day takes the same real time either way). Turn on for an even pace all day.`}
      </p>
    </div>
    ${i} ${a} ${e.graphics?fa(e.graphics,t):w}
    <p class="set-version">${n}</p>
    <div class="modal-actions modal-footer">
      <button class="btn primary" data-act="close" autofocus @click=${t.onClose}>Close</button>
    </div>
  `}function ga(e,t,n){return{title:`Settings`,body:ha(e,t,n)}}function _a(e,t,n,r){let i=t,a=t=>{i=t,e.render(ga(i,o,r.about))},o={onVolume:(e,t)=>{n.setVolume(e,t),a({...i,volumes:{...i.volumes,[e]:t}})},onReducedMotion:()=>{let e=n.toggleReducedMotion();return a({...i,reducedMotion:e}),e},onSteadyClock:()=>{let e=n.toggleSteadyClock();return a({...i,steadyClock:e}),e},onPassersBy:()=>{let e=n.togglePassersBy();return a({...i,passersBy:e}),e},onAutoBridge:async()=>{let e=i.autoBridge;try{let e=await n.toggleAutoBridge();return a({...i,autoBridge:e}),e}catch(t){throw a({...i,autoBridge:e}),t}},onRenderer:e=>{let t=i.graphics;t&&n.setRenderer&&a({...i,graphics:{...t,renderer:n.setRenderer(e)}})},onFrameCap:e=>{let t=i.graphics;t&&n.setFrameCap&&a({...i,graphics:{...t,frameCap:n.setFrameCap(e)}})},onClose:()=>e.close()};return e.open(ga(i,o,r.about),{displaceable:r.displaceable??!0})}var va={music:`Music`,ambience:`Ambience`,sfx:`Effects`},ya={volumes:{music:.6,ambience:.4,sfx:.8},reducedMotion:!1,reducedMotionForced:!1,steadyClock:!1,steadyClockFixed:null,passersBy:!0,autoBridge:!1},ba={...ya,steadyClockFixed:`This game always runs an even pace.`,passersBy:null,autoBridge:null},xa={...ba,graphics:{renderer:`auto`,frameCap:0}},Sa={auto:`Automatic`,hardware:`Graphics card`,software:`Software`};function Ca(){let e=null,t=null,n=e=>{t&&C(O`${e}`,t)},r=t=>{t instanceof HTMLDialogElement&&!e&&(e=new z(t,{gameStopped:()=>!1,toast:()=>void 0}))},i=(t,r)=>{if(!e)return;let i={...t,volumes:{...t.volumes}},a=(e,t)=>(n(`${e} ${t?`on`:`off`}.`),t);_a(e,i,{setVolume:(e,t)=>n(`${va[e]} at ${Math.round(t*100)}%.`),toggleReducedMotion:()=>a(`Reduced motion`,i.reducedMotion=!i.reducedMotion),toggleSteadyClock:()=>a(`Steady clock`,i.steadyClock=!i.steadyClock),togglePassersBy:()=>a(`Passers-by`,i.passersBy=!i.passersBy),toggleAutoBridge:async()=>a(`Bridging`,i.autoBridge=!i.autoBridge),setRenderer:e=>(n(`Draw with ${Sa[e]}.`),e),setFrameCap:e=>(n(e?`Frame rate limit ${e}.`:`No frame rate limit.`),e)},{about:r})};return O`<div class="g-row">
      <button type="button" class="btn" @click=${()=>i(ya,`Every row, v1.0`)}>Settings…</button>
      <button type="button" class="btn" @click=${()=>i(ba,`An even pace, v1.0`)}>
        Settings (fixed pace)…
      </button>
      <button type="button" class="btn" @click=${()=>i(xa,`In a desktop shell, v1.0`)}>
        Settings (desktop shell)…
      </button>
      <span class="g-settings-said" role="status" ${j(e=>t=e??null)}
        >Open the window.</span
      >
    </div>
    <dialog id="modal" ${j(r)}></dialog>`}var wa=[{icon:`display`,label:`Display`,hint:`Screen saver`},{icon:`appearance`,label:`Appearance`,hint:`Windows, menus and buttons`},{icon:`sounds`,label:`Sounds: On`,hint:`Sound on or off`},{icon:`settings`,label:`Settings`,hint:`Game settings`}],Ta=`${`/`.replace(/\/?$/,`/`)}favicon.png`,Ea={display:`Display`,appearance:`Appearance`,sounds:`Sounds`,settings:`Settings`};function Da(){let e=`Press an icon.`,t=!0,n=null,r=()=>{n&&C(O`<span class="g-control-said" role="status">${e}</span>
          <button type="button" class="btn" ?disabled=${a.isOpen()} @click=${i}>
            Open Control Panel
          </button>`,n)},i=()=>{a.open(),e=`Opened.`,r()},a=new ge(document,{items:wa,closeLabel:`Close Control Panel`,icon:Ta,picked:n=>{n===`sounds`&&(t=!t,a.setLabel(`sounds`,`Sounds: ${t?`On`:`Off`}`)),e=`${Ea[n]} pressed.`,r()},closed:()=>{e=`Closed.`,r()}});return a.open(),O`<div class="g-control">${a.root}</div>
    <p class="g-control-line" ${j(e=>{e instanceof HTMLElement&&!n&&(n=e,r())})}></p>`}var Oa=42,ka=300,Aa=.05,ja=[`#ffc94a`,`#e6dcc0`,`#ff5050`,`#50e0ff`,`#ff6ad5`,`#7cff6a`];function Ma(e,t){return{width:e,height:t,elapsedMs:0,sinceLaunchMs:ka,rockets:[],sparks:[]}}function Na(e,t,n,r,i){let a=Math.min(40,480-e.sparks.length),o=Math.min(e.width,e.height)*.3;for(let s=0;s<a;s++){let a=s/40*Math.PI*2,c=o*(.3+i()*.7);e.sparks.push({x:t,y:n,vx:Math.cos(a)*c,vy:Math.sin(a)*c,life:1.1+i()*.4,color:r})}}function Pa(e,t,n){let r=Math.min(t/1e3,Aa);e.elapsedMs+=r*1e3,e.sinceLaunchMs+=r*1e3,e.elapsedMs<=5500&&e.sinceLaunchMs>=ka&&(e.sinceLaunchMs=0,e.rockets.push({x:e.width*(.15+n()*.7),y:e.height,vy:-e.height*(.85+n()*.2),burstY:e.height*(.15+n()*.35),color:ja[Math.floor(n()*ja.length)]??ja[0]}));let i=0;for(let t of e.rockets)t.y+=t.vy*r,t.y<=t.burstY?Na(e,t.x,t.y,t.color,n):e.rockets[i++]=t;e.rockets.length=i;let a=0;for(let t of e.sparks)t.life-=r,t.life<=0||(t.vy+=Oa*r,t.vx*=.985,t.x+=t.vx*r,t.y+=t.vy*r,e.sparks[a++]=t);e.sparks.length=a}function Fa(e){return e.elapsedMs>5500&&e.rockets.length===0&&e.sparks.length===0}function Ia(e){let t=e*2654435761;return()=>(t=Math.imul(t,1103515245)+12345>>>0,t/4294967296)}function La(e,t){let n=Ma(e,t);[[.2,.3],[.45,.18],[.7,.32],[.86,.16]].forEach(([r,i],a)=>{let o=ja[a%ja.length]??ja[0];Na(n,e*r,t*i,o,Ia(a+1))});for(let e of n.sparks)e.x+=e.vx*.35,e.y+=e.vy*.35;return n}function Ra(e,t){e.clearRect(0,0,t.width,t.height);for(let n of t.rockets)e.fillStyle=n.color,e.fillRect(Math.round(n.x),Math.round(n.y),1,2);for(let n of t.sparks)e.globalAlpha=n.life>.5?1:.5,e.fillStyle=n.color,e.fillRect(Math.round(n.x),Math.round(n.y),1,1);e.globalAlpha=1}function za(e,t,n){let r=n.rand??Math.random,i=n.raf??(e=>requestAnimationFrame(e)),a=Math.max(1,Math.ceil(n.width/4)),o=Math.max(1,Math.ceil(n.height/4)),s=A(e,O`<canvas class="launch-fireworks-sky" aria-hidden="true" width=${a} height=${o}></canvas>`).elements[0];t.prepend(s);let c=!1,l={canvas:s,stop:()=>{c=!0,s.remove()}},u=s.getContext(`2d`);if(!u)return l;if(u.imageSmoothingEnabled=!1,n.reducedMotion)return Ra(u,La(a,o)),l;let d=Ma(a,o),f=-1,p=e=>{!c&&s.isConnected&&(Pa(d,f<0?0:e-f,r),f=e,Ra(u,d),Fa(d)||i(p))};return i(p),l}function Ba(){let e=null,t=null;return O`<div class="g-row">
      <button type="button" class="btn" @click=${()=>{let n=e;n&&(n.open(wn({title:`Welcome to the gallery`,text:[`Every window, menu, sound and room of the game, drawn from the package.`,`Have a look around.`],buttons:[{label:`OK`,primary:!0,autofocus:!0,onPress:()=>n.close()}]})),t?.stop(),t=za(document,n.dialog,{reducedMotion:window.matchMedia(`(prefers-reduced-motion: reduce)`).matches,width:window.innerWidth,height:window.innerHeight}))}}>Celebrate…</button>
    </div>
    <dialog id="modal" ${j(t=>{t instanceof HTMLDialogElement&&!e&&(e=new z(t,{gameStopped:()=>!1,toast:()=>void 0}))})} @close=${()=>{t?.stop(),t=null}}></dialog>`}var Va=260,Ha=200,Ua=2,Wa=O`<div class="g-row">
  <button type="button" class="btn">Button</button>
  <button type="button" class="btn primary">Primary</button>
  <button type="button" class="btn danger">Danger</button>
  <button type="button" class="btn" aria-disabled="true">Grayed</button>
  <button type="button" class="btn xs">xs</button>
  <a class="btn" href="#">Link button</a>
</div>`,Ga=O`<div class="g-row">
  <div class="win g-win">
    <div class="win-title">Window</div>
    <div class="g-pad">A window with a title bar.</div>
  </div>
  <div class="win win-closable g-win">
    <div class="win-title">Closable window <button type="button" class="btn xs" aria-label="Close">×</button></div>
    <div class="g-pad">Its title bar carries a close button.</div>
  </div>
  <div class="win g-win">
    <div class="win-title sm">Small title</div>
    <div class="g-pad">The compact title bar.</div>
  </div>
</div>`,Ka=O`<div class="g-row">
  <div class="win g-win">
    <div class="win-title">Tower Info</div>
    <div class="g-pad">
      <div class="well g-well">
        <div>8:00 AM: the lobby opened.</div>
        <div>9:15 AM: an office tenant moved in.</div>
        <div>11:40 AM: a fast food shop opened.</div>
      </div>
      <input class="field g-field" type="text" value="A text field" aria-label="Sample text field" />
      <dl class="kv">
        <dt class="k">Population</dt><dd class="v">1,204</dd>
        <dt class="k">Funds</dt><dd class="v">$2,450,000</dd>
        <dt class="k">Rating</dt><dd class="v">3 stars</dd>
      </dl>
    </div>
  </div>
</div>`,qa={label:`Sample menu`,menus:[{id:`g-file`,label:`File`,mnemonic:0,items:[{label:`New…`},{label:`Open…`,shortcut:`Ctrl+O`},{kind:`separator`},{label:`Save`,shortcut:`Ctrl+S`},{label:`Grayed item`,disabled:!0}]},{id:`g-options`,label:`Options`,mnemonic:0,items:[{label:`Sound`,checked:!0},{label:`Music`,checked:!1}]},{id:`g-help`,label:`Help`,mnemonic:0,items:[{label:`About…`}]}]},Ja=e=>O`<figure>${E(e,{size:24})}<figcaption>${e}</figcaption></figure>`,Ya=()=>O`<div class="g-icons">${k.map(Ja)}</div>`;function Xa(e,t){return{ctx:e,lit:!0,anim:0,hour:t,parkingUse:.7,recycleFill:.66}}function Za(e){let t=m(Va,Ha,e.label,t=>e.draw(Xa(t,e.hour),Va,Ha)),n=kt[e.kind],r=n?O` ${Ot(n)}`:w;return O`<figure>${t}<figcaption><span class="g-name">${e.label}</span>${r}</figcaption></figure>`}var Qa=e=>O`<div class="g-sprites">${e.map(Za)}</div>`;function $a(e,t){let n=e.map(e=>{let{w:n,h:r}=l(e),i=m(n*Ua,r*Ua,e.title,n=>{n.scale(Ua,Ua),c(Xa(n,19),e,t)});return _(i,e.title,e.caption,e.manual?Ot(e.manual):void 0)});return O`<div class="g-scenes">${n}</div>`}var eo=()=>O`<div class="g-menu-sample" ${j(e=>e&&new M(e,qa,{altKeys:!1}))}></div>`,$=e=>t=>C(e(),t),to={buttons:$(()=>Wa),windows:$(()=>Ga),wells:$(()=>Ka),"menu-bar":$(eo),"message-boxes":$(En),"alert-cards":$(Kn),appearance:$(Xn),"file-dialog":$(ei),"elevator-schedule":$(dt),"scenario-list":$(la),"title-screen":$(he),fireworks:$(Ba),palette:$(g),"saver-scenes":$(aa),"saver-dialog":$(oa),desk:e=>hn(e,t().facts),"desk-layout":$(xn),"control-panel":$(Da),icons:$(Ya),sounds:Tt,people:$(Zt),lobbies:$(()=>{let{facts:e}=t();return $a(f(e),e)}),stairs:$(()=>{let{facts:e}=t();return $a(v(e),e)}),elevators:$(()=>{let{facts:e}=t();return $a(s(e),e)}),rooms:$(()=>Qa(h(t().cat.facilities))),"title-screen-news":$(()=>he(!0)),settings:$(Ca),"title-screen-credit":$(()=>he(!1,!0)),"title-screen-update":$(()=>he(!1,!1,!0))};function no(e=document){for(let t of e.querySelectorAll(`[data-demo]`)){let e=t.dataset.demo,n=to[e];if(!n)throw Error(`The gallery has no demo named ${e}.`);n(t)}window.galleryReady=!0}no();