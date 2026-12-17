import{i as e,l as t,n,s as r}from"./icons.DP79BUfy.js";var i=`0 0 460 200`,a=[`M-5 200 V120 h34 V98 h16 V120 h40 V200 z`,`M95 200 V80 h26 V56 h12 V80 h26 V200 z`,`M200 200 V54 h20 V30 h9 V10 h9 V30 h9 V54 h20 V200 z`,`M310 200 V92 h30 V68 h15 V92 h30 V200 z`,`M410 200 V60 h20 V36 h11 V60 h34 V200 z`],o=[[8,130],[8,146],[104,92],[104,112],[214,66],[214,90],[320,100],[424,72]],s={width:3,height:4},c=`#ffdca0`;function l(){return r`<div class="splash-stars" aria-hidden="true"></div>
    <div class="splash-sun" aria-hidden="true"></div>
    <svg class="splash-skyline" aria-hidden="true" viewBox=${i} preserveAspectRatio="xMidYMax slice">
      <g class="buildings" stroke-width="1">${a.map(e=>t`<path d=${e} />`)}</g>
      <g fill=${c}>${o.map(([e,n])=>t`<rect x=${e} y=${n} width=${s.width} height=${s.height} />`)}</g>
    </svg>`}function u(){return r`<svg class="splash-word" viewBox="0 0 400 66" role="img" aria-label="Verticopolis">
      <text x="194" y="52" text-anchor="middle" textLength="380" lengthAdjust="spacingAndGlyphs"><tspan class="a">VERTICO</tspan><tspan class="b">POLIS</tspan></text><text class="tm" x="386" y="24">™</text>
    </svg>
    <svg class="splash-tag" viewBox="0 0 360 20" role="img" aria-label="the vertical metropolis">
      <text x="180" y="15" text-anchor="middle" textLength="330" lengthAdjust="spacingAndGlyphs">THE VERTICAL METROPOLIS</text>
    </svg>`}function d(t){let i=t.look?`splash-btn ${t.look}`:`splash-btn`;return r`<button class=${i} data-splash=${t.id} @click=${()=>t.onPress()}>${t.icon?n(t.icon,{size:14}):e}${t.label}</button>`}function f(e,t){e.button===1&&t.onOpen?.(e)}function p(e){return r`<p class="splash-news">${e.before}<button type="button" class="splash-news-link" data-splash="news" @click=${()=>e.onOpen()}>${e.link}</button>${e.after}</p>`}function m(t){let{mute:i,install:a,sponsor:o}=t;return r`${l()}
    <div class="splash-brand">
      ${u()}
      ${t.premise?r`<p class="splash-premise">${t.premise}</p>`:e}
    </div>
    <div class="splash-actions">${t.actions.map(d)}</div>
    ${t.news?p(t.news):e}
    ${t.attribution?r`<p class="splash-attrib">${t.attribution}</p>`:e}
    ${t.version?r`<p class="splash-version">${t.version}</p>`:e}
    ${t.badge?r`<p class="splash-founder">${t.badge}</p>`:e}
    ${i?r`<button class="splash-mute" data-splash="mute" aria-pressed=${i.muted?`true`:`false`} aria-label=${i.label} @click=${i.onToggle}>${n(i.muted?`mute`:`sound`,{size:16})}</button>`:e}
    ${a?r`<button class="splash-install" data-splash="install" aria-label=${a.name} title=${a.title} @click=${()=>a.onPress()}>${n(`install`,{size:14})}${a.label}</button>`:e}
    ${o?r`<a class="splash-sponsor" data-splash="sponsor" href=${o.href} target="_blank" rel="noopener noreferrer" title=${o.title} @click=${o.onOpen} @auxclick=${e=>f(e,o)}>${n(`heart`,{size:14})}${o.label}</a>`:e}`}export{u as n,m as t};