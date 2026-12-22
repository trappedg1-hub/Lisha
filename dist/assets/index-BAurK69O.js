(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const n of document.querySelectorAll('link[rel="modulepreload"]'))c(n);new MutationObserver(n=>{for(const r of n)if(r.type==="childList")for(const d of r.addedNodes)d.tagName==="LINK"&&d.rel==="modulepreload"&&c(d)}).observe(document,{childList:!0,subtree:!0});function o(n){const r={};return n.integrity&&(r.integrity=n.integrity),n.referrerPolicy&&(r.referrerPolicy=n.referrerPolicy),n.crossOrigin==="use-credentials"?r.credentials="include":n.crossOrigin==="anonymous"?r.credentials="omit":r.credentials="same-origin",r}function c(n){if(n.ep)return;n.ep=!0;const r=o(n);fetch(n.href,r)}})();const f=1;function h(){return{coins:0,subs:0,viewers:12,hype:0,shyness:100,desire:0,banRisk:0,lifetimeEarned:0,tapPower:1,subValue:.5,totalTaps:0,version:f}}function v(e,t,o){return Math.min(o,Math.max(t,e))}function H(e){return 1+v(e,0,100)/100}function O(e){const t=1+Math.min(e.viewers,500)/500;return e.tapPower*H(e.hype)*t}function _(e){const t=O(e);return{...e,coins:e.coins+t,lifetimeEarned:e.lifetimeEarned+t,hype:v(e.hype+2,0,100),totalTaps:e.totalTaps+1}}function L(e){return e.subs*e.subValue}function A(e,t){const o=L(e)*t;return{...e,coins:e.coins+o,lifetimeEarned:e.lifetimeEarned+o,hype:v(e.hype-t*1.5,0,100)}}function k(e,t){const o=Math.min(Math.max(t,0),28800);return{coins:L(e)*o*.5,cappedSeconds:o}}function m(e){if(!Number.isFinite(e))return"0";const t=Math.abs(e);if(t<1e3)return e%1===0?String(Math.floor(e)):e.toFixed(1);const o=["K","M","B","T"];let c=-1,n=t;for(;n>=1e3&&c<o.length-1;)n/=1e3,c++;return`${n.toFixed(n>=100?0:1)}${o[c]}`}const T="liveblush_save_v1";function R(e){return JSON.stringify({...e,version:f,savedAt:Date.now()})}function V(e){if(!e)return h();try{const t=JSON.parse(e),o=h(),c={...o,...t,version:f};return Object.keys(o).forEach(n=>{const r=c[n];(typeof r!="number"||!Number.isFinite(r))&&(c[n]=o[n])}),c}catch{return h()}}function G(){try{return V(localStorage.getItem(T))}catch{return h()}}function S(e){try{localStorage.setItem(T,R(e))}catch{}}const B={en:{ageTitle:"LIVE BLUSH — 18+",ageText:"This game contains fictional adult characters (all 23+). Ecchi / fan-service only, non-explicit. By continuing you confirm you are 18 or older.",ageConfirm:"I am 18+ — Enter",coins:"Coins",subs:"Subs",viewers:"Viewers",hype:"Hype",tapHint:"Tap HikaPon to stream!",stream:"Stream",upgrades:"Upgrades",wardrobe:"Wardrobe",story:"Story",gallery:"Gallery",shop:"Shop",comingSoon:"Coming in a later phase. P0 shell only.",placeholder:"Placeholder silhouette — canon art arrives in P1.",language:"RU / EN"},ru:{ageTitle:"LIVE BLUSH — 18+",ageText:"В игре вымышленные взрослые персонажи (все 23+). Только эччи / фансервис, без откровенных сцен. Продолжая, вы подтверждаете, что вам есть 18 лет.",ageConfirm:"Мне есть 18 — Войти",coins:"Монеты",subs:"Сабы",viewers:"Зрители",hype:"Хайп",tapHint:"Тапай по ХикаПон, чтобы стримить!",stream:"Стрим",upgrades:"Улучшения",wardrobe:"Гардероб",story:"История",gallery:"Галерея",shop:"Магазин",comingSoon:"Появится в следующих фазах. Сейчас только каркас P0.",placeholder:"Силуэт-заглушка — канон-арт придёт в P1.",language:"RU / EN"}};function s(e,t){return B[e][t]??B.en[t]??t}const C="liveblush_age_verified",b="liveblush_lang";let a=localStorage.getItem(b)||"en";a!=="en"&&a!=="ru"&&(a="en");let i=G();(function(){const t=localStorage.getItem("liveblush_save_v1");if(t)try{const o=JSON.parse(t).savedAt??Date.now(),c=(Date.now()-o)/1e3;if(c>60){const n=k(i,c);n.coins>0&&(i={...i,coins:i.coins+n.coins,lifetimeEarned:i.lifetimeEarned+n.coins})}}catch{}})();const x=document.getElementById("app");function N(){x.innerHTML=`
    <div class="age-gate">
      <div class="age-card">
        <h1>${s(a,"ageTitle")}</h1>
        <p>${s(a,"ageText")}</p>
        <label class="age-check"><input type="checkbox" id="ageCheck" /> <span>18+</span></label>
        <button id="ageBtn" disabled>${s(a,"ageConfirm")}</button>
        <button id="langBtn" class="ghost">${s(a,"language")}</button>
      </div>
    </div>`;const e=document.getElementById("ageCheck"),t=document.getElementById("ageBtn");e.addEventListener("change",()=>{t.disabled=!e.checked}),t.addEventListener("click",()=>{localStorage.setItem(C,"1"),y()}),document.getElementById("langBtn").addEventListener("click",()=>{a=a==="en"?"ru":"en",localStorage.setItem(b,a),N()})}const $=["HikaPon first stream!!","that cat-ear headset is iconic","mod: be nice everyone","first!","whale incoming??","the setup is cozy","clip it!"];function y(){x.innerHTML=`
    <div class="game">
      <header class="topbar">
        <div class="stat"><span>${s(a,"coins")}</span><b id="coins">0</b></div>
        <div class="stat"><span>${s(a,"subs")}</span><b id="subs">0</b></div>
        <div class="stat"><span>${s(a,"viewers")}</span><b id="viewers">0</b></div>
        <div class="stat hype"><span>${s(a,"hype")}</span><b id="hype">0</b></div>
        <button id="langBtn2" class="ghost small">${s(a,"language")}</button>
      </header>
      <main class="stage">
        <div class="room" aria-hidden="true"></div>
        <button class="heroine" id="heroine" aria-label="Tap to stream">
          <div class="silhouette" aria-hidden="true">
            <div class="head"></div><div class="body"></div>
          </div>
          <span class="heroine-name">HikaPon · 23</span>
          <span class="heroine-sub">${s(a,"placeholder")}</span>
        </button>
        <div class="floaters" id="floaters"></div>
        <aside class="chat" id="chat" aria-label="Chat"></aside>
        <p class="tap-hint">${s(a,"tapHint")}</p>
      </main>
      <nav class="tabs">
        <button class="active">${s(a,"stream")}</button>
        <button data-soon>${s(a,"upgrades")}</button>
        <button data-soon>${s(a,"wardrobe")}</button>
        <button data-soon>${s(a,"story")}</button>
        <button data-soon>${s(a,"gallery")}</button>
        <button data-soon>${s(a,"shop")}</button>
      </nav>
      <div class="toast" id="toast" hidden>${s(a,"comingSoon")}</div>
    </div>`;const e=document.getElementById("coins"),t=document.getElementById("subs"),o=document.getElementById("viewers"),c=document.getElementById("hype"),n=document.getElementById("heroine"),r=document.getElementById("floaters"),d=document.getElementById("chat"),E=document.getElementById("toast");function g(){e.textContent=m(i.coins),t.textContent=m(i.subs),o.textContent=m(i.viewers),c.textContent=`${Math.floor(i.hype)}%`}g(),n.addEventListener("click",l=>{const u=i.coins;i=_(i),g();const M=i.coins-u,p=document.createElement("span");p.className="floater",p.textContent=`+$${m(M)}`;const I=n.getBoundingClientRect();p.style.left=`${l.clientX-I.left}px`,p.style.top=`${l.clientY-I.top}px`,r.appendChild(p),setTimeout(()=>p.remove(),900),navigator.vibrate&&navigator.vibrate(10)}),document.getElementById("langBtn2").addEventListener("click",()=>{a=a==="en"?"ru":"en",localStorage.setItem(b,a),y()}),document.querySelectorAll("[data-soon]").forEach(l=>l.addEventListener("click",()=>{E.hidden=!1,setTimeout(()=>{E.hidden=!0},1800)}));let P=0;setInterval(()=>{var u;const l=document.createElement("div");for(l.className="chat-line",l.textContent=$[P++%$.length],d.appendChild(l);d.children.length>6;)(u=d.firstChild)==null||u.remove()},2500);let w=performance.now();setInterval(()=>{const l=performance.now(),u=(l-w)/1e3;w=l,i=A(i,u),g()},100),setInterval(()=>S(i),1e4),window.addEventListener("beforeunload",()=>S(i))}localStorage.getItem(C)==="1"?y():N();
