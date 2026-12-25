import{a as e,s as t}from"./icons.DP79BUfy.js";import{f as n,p as r}from"./overviewMapInput.DmshDoDc.js";import{s as i,t as a,u as o}from"./deskTaskbar.K5C6KYnW.js";import{E as ee,a as te,d as s,f as c,i as l,l as u,n as ne,o as re,t as d}from"./palette.DGfvcR2-.js";import{t as f}from"./menuBar.BI50erid.js";import{i as p,n as m,t as h}from"./bars.Dmj1eZ5p.js";var g=`desk-touch`,_=`desk-pocket`,v=`desk-pocket-body`;function y(e){let[r]=n(e,t`<div class=${v}></div>`).elements;return r}var b=new Date(2026,10,15,9,15),x=`${`/`.replace(/\/?$/,`/`)}favicon.png`,S=`(max-width: 767px), (max-width: 1023px) and (max-height: 599px)`,C=`(max-width: 1023px) and (max-height: 339.98px) and (orientation: landscape), (max-width: 539.98px) and (orientation: landscape)`,w=3,ie=1284500,ae=e=>t`<section id="bulletin-win" class="win win-closable" aria-labelledby="bulletin-win-title" hidden>
    <div class="win-title">
      <span class="desk-title-text" id="bulletin-win-title">Bulletin</span
      ><button type="button" class="btn xs" aria-label="Close Bulletin" @click=${e}>×</button>
    </div>
    <div class="well g-pocket-news">
      <div>8:00 AM: the lobby opened.</div>
      <div>9:15 AM: an office tenant moved in.</div>
    </div>
  </section>`,oe=e=>({label:`Sample Tower menu`,brand:!0,menus:[{id:`g-pocket-window`,label:`Window`,mnemonic:0,items:[{label:`Bulletin`,onPick:e}]}]});function T(v=document){let T=v.getElementById(`app`);if(!T)return;v.body.classList.add(`desk`,g,_);let{facts:E}=ee(),D=v.defaultView,O=e=>D?.matchMedia(e)??null,k=i(v,`desk-win-tower`,`Sample Tower`,void 0,x),A=y(v),j;e(t`<div id="menubar-host" ${r(e=>e&&(j=e))}></div>
      ${A}`,k.body);let M=new URLSearchParams(D?.location.search??``),N=M.has(`update`),P={...h,update:N},F,I,L,R=u(E),z=R.find(e=>e.title===`Halls of two heights`)??R[0],{w:B,h:V}=c(z);e(t`<header id="topbar" ${r(e=>e&&(F=e))}></header>
      <aside id="palette" class="win docked">
        <div class="win-title">Tools</div>
        <div
          class="palette-tabs"
          id="palette-tabs"
          role="tablist"
          aria-label="Build categories"
          ${r(e=>e&&(L=e))}
        ></div>
        <div class="palette-scroll" id="palette-scroll" ${r(e=>e&&(I=e))}></div>
      </aside>
      <section id="stage" class="g-pocket-stage">
        ${re(B,V,z.title,e=>s({ctx:e,lit:!0,anim:0,hour:19,parkingUse:.7,recycleFill:.66},z,E))}
      </section>`,A);let H=()=>e(p(P,{speed:e=>{P={...P,speed:e},H()},mute:()=>{P={...P,muted:!P.muted},H()},update:()=>void 0}),F);H();let U=`inspect`,W=new l({list:I,tabs:L,pinnedTitle:`Tools`,tabMedia:O(S),stripMedia:O(C),pick:e=>{U=e.key,G()}}),G=()=>W.update({pinned:d,groups:ne(w,ie),active:U});G();let K=n(v,ae(()=>void(K.hidden=!0))).elements[0],q={tower:k.root,bulletin:K},J=()=>Q.show(`bulletin`);new f(j,oe(J),{altKeys:!1});let Y=!0,X=new a(v,{items:[{id:`bulletin`,label:`Bulletin`}],icon:x,now:()=>b,task:e=>Q.taskPressed(e),start:e=>e===`bulletin`&&J(),sound:()=>X.setSound(Y=!Y),update:M.has(`no-tray`)?void 0:()=>void 0}),Z;e(t`<div id="desk" class="desk-area" ${r(e=>e&&(Z=e))}>
        ${[k.root,K]}
      </div>
      ${X.root}`,T),X.start(),X.setUpdate(N);let Q=new te({desk:Z,order:[`tower`,`bulletin`],places:(e,t)=>({tower:{x:0,y:0,w:e,h:t},bulletin:{x:0,y:0,w:e,h:t}}),refreshed:e=>X.render(e)}),$=(e,t,n={})=>({id:e,el:q[e],label:()=>t,icon:x,layer:`tool`,limits:null,canMax:!1,isOpen:()=>!q[e].hidden,...n});Q.add($(`tower`,`Sample Tower`,{layer:`app`,limits:o})),Q.add($(`bulletin`,`Bulletin`,{open:()=>void(K.hidden=!1),close:()=>void(K.hidden=!0)})),Q.start(),m(v)}T();