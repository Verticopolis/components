import{i as e,l as t,n,s as r}from"./icons.DP79BUfy.js";function i(){return globalThis.matchMedia?.(`(pointer: coarse)`).matches??!1}function a(e,t=`Privacy`){let n=`${i()?`padding:12px 4px;margin:-12px -4px;`:`padding:0;margin:0;`}background:none;border:0;font:inherit;color:inherit;text-decoration:underline;cursor:pointer`;return r`<button type="button" data-act="privacy" style=${n} @click=${e}>${t}</button>`}var o=`0 0 460 200`,s=[`M-5 200 V120 h34 V98 h16 V120 h40 V200 z`,`M95 200 V80 h26 V56 h12 V80 h26 V200 z`,`M200 200 V54 h20 V30 h9 V10 h9 V30 h9 V54 h20 V200 z`,`M310 200 V92 h30 V68 h15 V92 h30 V200 z`,`M410 200 V60 h20 V36 h11 V60 h34 V200 z`],c=[[8,130],[8,146],[104,92],[104,112],[214,66],[214,90],[320,100],[424,72]],l={width:3,height:4},u=`#ffdca0`;function d(){return r`<div class="splash-stars" aria-hidden="true"></div>
    <div class="splash-sun" aria-hidden="true"></div>
    <svg class="splash-skyline" aria-hidden="true" viewBox=${o} preserveAspectRatio="xMidYMax slice">
      <g class="buildings" stroke-width="1">${s.map(e=>t`<path d=${e} />`)}</g>
      <g fill=${u}>${c.map(([e,n])=>t`<rect x=${e} y=${n} width=${l.width} height=${l.height} />`)}</g>
    </svg>`}function f(){return r`<svg class="splash-word" viewBox="0 0 400 66" role="img" aria-label="Verticopolis">
      <text x="194" y="52" text-anchor="middle" textLength="380" lengthAdjust="spacingAndGlyphs"><tspan class="a">VERTICO</tspan><tspan class="b">POLIS</tspan></text><text class="tm" x="386" y="24">™</text>
    </svg>
    <svg class="splash-tag" viewBox="0 0 360 20" role="img" aria-label="the vertical metropolis">
      <text x="180" y="15" text-anchor="middle" textLength="330" lengthAdjust="spacingAndGlyphs">THE VERTICAL METROPOLIS</text>
    </svg>`}function p(t){let i=t.look?`splash-btn ${t.look}`:`splash-btn`;return r`<button class=${i} data-splash=${t.id} @click=${()=>t.onPress()}>${t.icon?n(t.icon,{size:14}):e}${t.label}</button>`}function m(e,t){e.button===1&&t.onOpen?.(e)}function h(e){return r`<p class="splash-news">${e.before}<button type="button" class="splash-news-link" data-splash="news" @click=${()=>e.onOpen()}>${e.link}</button>${e.after}</p>`}function g(t){return r`<p class="splash-credit"><a data-splash="credit" href=${t.href} target="_blank" rel="noopener noreferrer" title=${t.title??e} @click=${t.onOpen}>${t.label}</a></p>`}function _(t,n){return r`<p class="splash-version">${n?r`<a data-splash="version" href=${n.href} target="_blank" rel="noopener noreferrer" title=${n.title??e} @click=${n.onOpen}>${t}</a>`:t}</p>`}function v(t,i){return r`<div class="splash-tools">${t?r`<button class="splash-update" data-splash="update" aria-label=${t.name} title=${t.title} @click=${()=>t.onPress()}>${n(`update`,{size:14})}${t.label}</button>`:e}${i?r`<button class="splash-install" data-splash="install" aria-label=${i.name} title=${i.title} @click=${()=>i.onPress()}>${n(`install`,{size:14})}${i.label}</button>`:e}</div>`}function y(t,n){let i=n?a(n):e;return r`<p class="splash-attrib">${t}${t&&n?` `:e}${i}</p>`}function b(t){let{mute:i,update:a,install:o,sponsor:s}=t;return r`${d()}
    <div class="splash-brand">
      ${f()}
      ${t.credit?g(t.credit):e}
      ${t.premise?r`<p class="splash-premise">${t.premise}</p>`:e}
    </div>
    <div class="splash-actions">${t.actions.map(p)}</div>
    ${t.news?h(t.news):e}
    ${t.attribution||t.onPrivacy?y(t.attribution,t.onPrivacy):e}
    ${t.version?_(t.version,t.versionLink):e}
    ${t.badge?r`<p class="splash-founder">${t.badge}</p>`:e}
    ${a||o?v(a,o):e}
    ${i?r`<button class="splash-mute" data-splash="mute" aria-pressed=${i.muted?`true`:`false`} aria-label=${i.label} @click=${i.onToggle}>${n(i.muted?`mute`:`sound`,{size:16})}</button>`:e}
    ${s?r`<a class="splash-sponsor" data-splash="sponsor" href=${s.href} target="_blank" rel="noopener noreferrer" title=${s.title} @click=${s.onOpen} @auxclick=${e=>m(e,s)}>${n(`heart`,{size:14})}${s.label}</a>`:e}`}export{f as n,b as t};