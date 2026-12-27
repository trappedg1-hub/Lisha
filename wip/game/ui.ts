// View layer. Holds DOM, no game rules — main.ts owns state and calls in here.
import type { GameState } from './economy';
import {
  canBuy,
  canPrestige,
  formatClock,
  formatNumber,
  isMuted,
  mods,
  outfitAvailable,
  passivePerSecond,
  prestigeGain,
  subs,
  stageOf,
  STAGE_NAMES,
  stageProgress,
  viewerCap,
} from './economy';
import { CATEGORY_LABEL, UPGRADES, type Category, upgradeCost } from './content/upgrades';
import { OUTFITS, OUTFIT_BY_ID } from './content/outfits';
import { SCENES } from './content/scenes';
import type { Scene } from './content/scenes';
import type { Dare } from './content/dares';
import { rigSvg, RIG_BY_OUTFIT } from './art/rig';

export type PaneId = 'upgrades' | 'wardrobe' | 'scenes' | 'meta' | null;

export interface Handlers {
  tap(): void;
  buy(id: string): void;
  equip(id: string): void;
  dare(action: 'accept' | 'negotiate' | 'refuse'): void;
  hype(): void;
  safe(): void;
  toggleRig(): void;
  prestige(): void;
  doExport(): void;
  doImport(text: string): void;
  doWipe(): void;
  openScene(id: string): void;
  onPaneClick(id: PaneId): void;
}

export interface Ui {
  refresh(state: GameState, now: number): void;
  chat(user: string, text: string, color: string): void;
  systemLine(text: string): void;
  say(text: string): void;
  float(text: string, x: number, y: number): void;
  showDare(dare: Dare, expiresAt: number): void;
  hideDare(): void;
  toast(text: string): void;
  openScene(scene: Scene, onClose: () => void): void;
  setPane(pane: PaneId, state: GameState): void;
  setPortrait(outfitId: string, heat: number, rigMode: boolean): void;
  pulse(): void;
}

const $ = <T extends Element>(root: ParentNode, sel: string): T => root.querySelector(sel) as T;

function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className?: string,
  text?: string,
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

export function mountUi(root: HTMLElement, h: Handlers): Ui {
  root.innerHTML = `
  <div class="game">
    <header class="hud">
      <div class="stat"><span>TIPS</span><b data-k="tips">0</b><i data-k="tps">$0.0/s</i></div>
      <div class="stat"><span>SUBS</span><b data-k="subs">0</b><i data-k="rate">4%</i></div>
      <div class="stat"><span>VIEWERS</span><b data-k="viewers">0</b><i data-k="cap">cap 30</i></div>
      <div class="stat stage-stat"><span>STAGE</span><b data-k="stage">1</b><i data-k="stagename">ROOKIE</i></div>
    </header>

    <div class="meters">
      <div class="meter hype"><label>HYPE</label><div class="bar"><i data-k="hypeBar"></i></div></div>
      <div class="meter heat"><label>HEAT</label><div class="bar"><i data-k="heatBar"></i></div></div>
      <div class="meter risk"><label>BAN RISK</label><div class="bar"><i data-k="riskBar"></i></div></div>
    </div>

    <main class="stage">
      <div class="portrait">
        <img data-k="art" alt="Nyxie" draggable="false" />
        <div class="rig" data-k="rig" hidden></div>
        <div class="scan" aria-hidden="true"></div>
      </div>
      <div class="bubble" data-k="bubble" hidden></div>
      <div class="chat" data-k="chat"></div>
      <div class="floaters" data-k="floaters"></div>
      <button class="tapzone" data-k="tapzone" aria-label="Work the cam">
        <span>WORK THE CAM</span>
        <em data-k="tapval">+1</em>
      </button>
      <div class="strike" data-k="strike" hidden>
        <b>STREAM STRIKE</b>
        <span data-k="strikeTimer">0:30</span>
        <p>Muted. The room is watching you wait.</p>
      </div>
      <div class="dare" data-k="dare" hidden>
        <div class="dare-head"><b data-k="dareUser"></b><span data-k="dareTier"></span></div>
        <p class="dare-ask" data-k="dareAsk"></p>
        <div class="dare-meta" data-k="dareMeta"></div>
        <div class="dare-btns">
          <button data-act="accept">ACCEPT</button>
          <button data-act="negotiate" class="mid">NEGOTIATE</button>
          <button data-act="refuse" class="ghost">REFUSE</button>
        </div>
        <div class="dare-timer"><i data-k="dareTimer"></i></div>
      </div>
    </main>

    <div class="actionbar">
      <button data-k="btnHype" class="hype-btn">HYPE MODE</button>
      <button data-k="btnSafe" class="safe-btn">PLAY SAFE</button>
      <button data-k="btnRig" class="rig-btn">LIVE RIG</button>
    </div>

    <nav class="tabs">
      <button data-pane="upgrades">UPGRADES</button>
      <button data-pane="wardrobe">WARDROBE</button>
      <button data-pane="scenes">SCENES</button>
      <button data-pane="meta">META</button>
    </nav>

    <section class="pane" data-k="pane" hidden></section>
    <div class="toast" data-k="toast" hidden></div>
    <div class="modal" data-k="modal" hidden>
      <div class="modal-card">
        <div class="modal-art"><img data-k="modalArt" alt="" /></div>
        <div class="modal-body">
          <h2 data-k="modalTitle"></h2>
          <p class="modal-sub" data-k="modalSub"></p>
          <div class="modal-text" data-k="modalText"></div>
          <div class="modal-btns">
            <button data-k="modalNext">CONTINUE</button>
            <button data-k="modalClose" class="ghost">CLOSE</button>
          </div>
        </div>
      </div>
    </div>
  </div>`;

  const k = <T extends Element = HTMLElement>(name: string): T => $<T>(root, `[data-k="${name}"]`);

  const art = k<HTMLImageElement>('art');
  const rigEl = k('rig');
  const chatEl = k('chat');
  const floaters = k('floaters');
  const bubble = k('bubble');
  const pane = k('pane');
  const toastEl = k('toast');
  const dareEl = k('dare');
  const strikeEl = k('strike');
  const modal = k('modal');

  // ── input ───────────────────────────────────────────────────────────────
  k('tapzone').addEventListener('pointerdown', () => {
    h.tap();
  });
  k('btnHype').addEventListener('click', () => h.hype());
  k('btnSafe').addEventListener('click', () => h.safe());
  k('btnRig').addEventListener('click', () => h.toggleRig());

  dareEl.querySelectorAll('button').forEach((btn) => {
    btn.addEventListener('click', () => {
      const act = btn.getAttribute('data-act') as 'accept' | 'negotiate' | 'refuse';
      h.dare(act);
    });
  });

  root.querySelectorAll<HTMLButtonElement>('.tabs button').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-pane') as PaneId;
      const current = pane.getAttribute('data-pane');
      h.onPaneClick(current === id ? null : id);
    });
  });

  // ── api ─────────────────────────────────────────────────────────────────
  let lastStage = 1;
  let rigMode = false;

  const api: Ui = {
    refresh(state, now) {
      k('tips').textContent = `$${formatNumber(state.tips)}`;
      k('tps').textContent = `$${formatNumber(passivePerSecond(state, now))}/s`;
      k('subs').textContent = formatNumber(subs(state));
      k('rate').textContent = `${Math.round(mods(state).subRateAdd * 100 + 4)}% of crowd`;
      k('viewers').textContent = formatNumber(Math.floor(state.viewers));
      k('cap').textContent = `cap ${formatNumber(viewerCap(state))}`;
      const st = stageOf(state);
      k('stage').textContent = String(st);
      k('stagename').textContent = STAGE_NAMES[st - 1];
      if (st !== lastStage) {
        root.querySelector('.game')?.classList.toggle('stage-up', st > lastStage);
        lastStage = st;
      }

      const hypeBar = k('hypeBar');
      hypeBar.style.width = `${state.hype}%`;
      const heatBar = k('heatBar');
      heatBar.style.width = `${state.heat}%`;
      const riskBar = k('riskBar');
      riskBar.style.width = `${state.banRisk}%`;
      riskBar.classList.toggle('danger', state.banRisk > 70);

      const hypeBtn = k<HTMLButtonElement>('btnHype');
      hypeBtn.disabled = state.hype < 80;
      hypeBtn.textContent = state.hypeUntil > now ? `HYPE x3 ${formatClock(state.hypeUntil - now)}` : 'HYPE MODE';

      const safeBtn = k<HTMLButtonElement>('btnSafe');
      const cool = state.safeReadyAt - now;
      safeBtn.disabled = cool > 0;
      safeBtn.textContent = cool > 0 ? `SAFE ${formatClock(cool)}` : 'PLAY SAFE';

      const muted = isMuted(state, now);
      strikeEl.hidden = !muted;
      if (muted) k('strikeTimer').textContent = formatClock(state.mutedUntil - now);

      k('tapval').textContent = muted ? 'muted' : `+$${formatNumber(tapValueOf(state, now))}`;
      // progress line under stage
      const prog = stageProgress(state);
      root.querySelector('.game')?.style.setProperty('--stage-progress', `${Math.round(prog * 100)}%`);
    },

    chat(user, text, color) {
      const line = el('div', 'chat-line');
      const u = el('b', undefined, user);
      u.style.color = color;
      line.append(u, document.createTextNode(' ' + text));
      chatEl.append(line);
      while (chatEl.children.length > 7) chatEl.firstElementChild?.remove();
    },

    systemLine(text) {
      const line = el('div', 'chat-line system', text);
      chatEl.append(line);
      while (chatEl.children.length > 7) chatEl.firstElementChild?.remove();
    },

    say(text) {
      bubble.textContent = text;
      bubble.hidden = false;
      bubble.classList.remove('show');
      void bubble.offsetWidth;
      bubble.classList.add('show');
      window.setTimeout(() => { bubble.hidden = true; }, 5200);
    },

    float(text) {
      const node = el('div', 'floater', text);
      node.style.left = `${58 + Math.random() * 90}px`;
      node.style.top = `${30 + Math.random() * 40}%`;
      floaters.append(node);
      window.setTimeout(() => node.remove(), 950);
    },

    showDare(dare, expiresAt) {
      k('dareUser').textContent = `@${dare.user}`;
      k('dareTier').textContent = ['CUTE', 'TEASE', 'LEWD', 'EXPLICIT'][dare.tier - 1];
      k('dareAsk').textContent = `"${dare.ask}"`;
      k('dareMeta').innerHTML =
        `<span class="tip">+$${formatNumber(dare.tips)}</span>` +
        `<span class="heat">+${dare.heat} heat</span>` +
        `<span class="risk">+${dare.risk} risk</span>`;
      dareEl.hidden = false;
      dareEl.dataset.expires = String(expiresAt);

      const timer = k('dareTimer');
      const tickTimer = () => {
        const left = Number(dareEl.dataset.expires) - Date.now();
        if (dareEl.hidden || left <= 0) {
          timer.style.width = '0%';
          return;
        }
        timer.style.width = `${Math.max(0, Math.min(100, (left / 14000) * 100))}%`;
        window.requestAnimationFrame(tickTimer);
      };
      window.requestAnimationFrame(tickTimer);
    },

    hideDare() {
      dareEl.hidden = true;
    },

    toast(text) {
      toastEl.textContent = text;
      toastEl.hidden = false;
      toastEl.classList.add('show');
      window.setTimeout(() => {
        toastEl.classList.remove('show');
        window.setTimeout(() => { toastEl.hidden = true; }, 250);
      }, 2200);
    },

    openScene(scene, onClose) {
      modal.hidden = false;
      k<HTMLImageElement>('modalArt').src = OUTFITS[Math.min(scene.art, OUTFITS.length) - 1]?.art ?? OUTFITS[0].art;
      k('modalTitle').textContent = scene.title;
      k('modalSub').textContent = scene.sub;
      const body = k('modalText');
      body.innerHTML = '';
      const paras = scene.body.split('\n\n');
      let shown = 0;
      const advance = () => {
        if (shown >= paras.length) {
          close();
          return;
        }
        body.append(el('p', undefined, paras[shown++]));
        body.scrollTop = body.scrollHeight;
        if (shown >= paras.length) {
          k<HTMLButtonElement>('modalNext').textContent = 'CLOSE';
        }
      };
      const close = () => {
        modal.hidden = true;
        onClose();
      };
      k<HTMLButtonElement>('modalNext').textContent = 'CONTINUE';
      k('modalNext').onclick = advance;
      k('modalClose').onclick = close;
      advance();
    },

    setPane(id, state) {
      root.querySelectorAll<HTMLButtonElement>('.tabs button').forEach((btn) => {
        btn.classList.toggle('active', btn.getAttribute('data-pane') === id);
      });
      if (!id) {
        pane.hidden = true;
        pane.innerHTML = '';
        pane.removeAttribute('data-pane');
        return;
      }
      pane.hidden = false;
      pane.setAttribute('data-pane', id);
      pane.innerHTML = '';
      if (id === 'upgrades') pane.append(buildUpgrades(state, h));
      if (id === 'wardrobe') pane.append(buildWardrobe(state, h));
      if (id === 'scenes') pane.append(buildScenes(state, h));
      if (id === 'meta') pane.append(buildMeta(state, h));
    },

    setPortrait(outfitId, heat, useRig) {
      rigMode = useRig;
      const outfit = OUTFIT_BY_ID[outfitId] ?? OUTFITS[0];
      art.src = outfit.art;
      art.hidden = useRig;
      rigEl.hidden = !useRig;
      root.querySelector('.rig-btn')?.classList.toggle('on', useRig);
      k('rig').innerHTML = '';
      if (useRig) {
        const rigState = { ...(RIG_BY_OUTFIT[outfitId] ?? RIG_BY_OUTFIT.hoodie), heat };
        k('rig').innerHTML = rigSvg(rigState);
      }
    },

    pulse() {
      art.classList.remove('tap');
      void art.offsetWidth;
      art.classList.add('tap');
    },
  };

  // small helper so refresh can show tap value without importing twice
  function tapValueOf(state: GameState, now: number): number {
    const m = mods(state);
    const inHype = state.hypeUntil > now;
    const hype = (1 + Math.min(100, Math.max(0, state.hype)) / 100) * (inHype ? 3 : 1);
    const heat = 1 + Math.min(100, Math.max(0, state.heat)) / 120;
    return m.tapMult * hype * heat;
  }

  (api as unknown as { handlers: Handlers }).handlers = h;
  (api as unknown as { isRig: () => boolean }).isRig = () => rigMode;
  return api;
}

// ── panes ─────────────────────────────────────────────────────────────────
function buildUpgrades(state: GameState, h: Handlers): HTMLElement {
  const wrap = el('div', 'pane-inner');
  const cats: Category[] = ['gear', 'chat', 'charm', 'wardrobe', 'marketing'];
  for (const cat of cats) {
    const group = el('div', 'upgrade-group');
    group.append(el('h3', undefined, CATEGORY_LABEL[cat]));
    for (const def of UPGRADES.filter((u) => u.category === cat)) {
      const lvl = state.upgrades[def.id] ?? 0;
      const cost = upgradeCost(def, lvl);
      const maxed = lvl >= def.maxLevel;
      const row = el('button', 'upgrade-row');
      row.disabled = maxed || !canBuy(state, def.id);
      row.innerHTML = `
        <div class="u-main">
          <b>${def.name}</b>
          <span class="u-lvl">${maxed ? 'MAX' : `lv ${lvl}`}</span>
          <p>${def.blurb}</p>
        </div>
        <div class="u-cost">${maxed ? '' : `$${formatNumber(cost)}`}</div>`;
      row.addEventListener('click', () => h.buy(def.id));
      group.append(row);
    }
    wrap.append(group);
  }
  return wrap;
}

function buildWardrobe(state: GameState, h: Handlers): HTMLElement {
  const wrap = el('div', 'pane-inner wardrobe');
  const grid = el('div', 'wardrobe-grid');
  for (const outfit of OUTFITS) {
    const unlocked = state.outfits.includes(outfit.id);
    const available = outfitAvailable(state, outfit.id);
    const card = el('button', 'wardrobe-card');
    card.classList.toggle('equipped', state.equipped === outfit.id);
    card.classList.toggle('locked', !unlocked && !available);
    card.innerHTML = `
      <div class="thumb" style="background-image:url('${outfit.art}')"></div>
      <div class="w-meta">
        <b>${outfit.name}</b>
        <i>+${Math.round((outfit.bonus - 1) * 100)}% tips</i>
        <p>${unlocked ? outfit.blurb : unlockText(outfit.unlock, state)}</p>
      </div>`;
    card.disabled = !unlocked;
    card.addEventListener('click', () => h.equip(outfit.id));
    grid.append(card);
  }
  wrap.append(grid);
  return wrap;
}

function unlockText(u: { stage?: number; heat?: number; stars?: number }, state: GameState): string {
  const parts: string[] = [];
  if (u.stage !== undefined) parts.push(`stage ${u.stage}`);
  if (u.heat !== undefined) parts.push(`heat ${u.heat}`);
  if (u.stars !== undefined) parts.push(`${u.stars} stars`);
  const lock = parts.join(' · ') || 'free';
  const hints: string[] = [];
  if (u.stage !== undefined) hints.push(`now ${stageOf(state)}`);
  if (u.heat !== undefined) hints.push(`now ${Math.floor(state.heat)}`);
  return `LOCKED — ${lock} (${hints.join(', ')})`;
}

function buildScenes(state: GameState, h: Handlers): HTMLElement {
  const wrap = el('div', 'pane-inner');
  wrap.append(el('p', 'pane-note', 'Eight cutscenes. Explicit. She is 23 and runs every room she is in.'));
  for (const scene of SCENES) {
    const seen = state.scenes.includes(scene.id);
    const row = el('button', 'scene-row');
    row.classList.toggle('seen', seen);
    row.innerHTML = `
      <div class="scene-art" style="background-image:url('${OUTFITS[Math.min(scene.art, OUTFITS.length) - 1].art}')"></div>
      <div class="scene-meta">
        <b>${seen ? scene.title : '???'}</b>
        <span>${scene.sub}</span>
        <i>${seen ? 'read again' : 'locked'}</i>
      </div>`;
    row.disabled = !seen;
    row.addEventListener('click', () => h.openScene(scene.id));
    wrap.append(row);
  }
  return wrap;
}

function buildMeta(state: GameState, h: Handlers): HTMLElement {
  const wrap = el('div', 'pane-inner');
  const stats = el('div', 'meta-stats');
  stats.innerHTML = `
    <div><b>${formatNumber(state.lifetime)}</b><span>lifetime tips</span></div>
    <div><b>${formatNumber(state.taps)}</b><span>taps</span></div>
    <div><b>${state.daresAccepted}</b><span>dares taken</span></div>
    <div><b>${state.daresRefused}</b><span>dares refused</span></div>
    <div><b>${state.totalStrikes}</b><span>strikes</span></div>
    <div><b>${state.rebrands}</b><span>rebrands</span></div>`;
  wrap.append(stats);

  const prestige = el('div', 'meta-block');
  prestige.innerHTML = `
    <h3>REBRAND</h3>
    <p>Reset the channel. Keep your scenes, your wardrobe, and your stars. Stars give +30% tips each, forever.</p>
    <p class="meta-line">stars: ${state.stars} · next rebrand: +${prestigeGain(state)}</p>`;
  const pBtn = el('button', undefined);
  pBtn.textContent = canPrestige(state) ? `REBRAND FOR +${prestigeGain(state)} STARS` : 'REACH STAGE 5 TO REBRAND';
  pBtn.disabled = !canPrestige(state);
  pBtn.addEventListener('click', () => h.prestige());
  prestige.append(pBtn);
  wrap.append(prestige);

  const saveBlock = el('div', 'meta-block');
  saveBlock.innerHTML = `<h3>SAVE</h3>`;
  const ta = el('textarea');
  ta.placeholder = 'save code — paste one here and hit IMPORT';
  const btnRow = el('div', 'meta-row');
  const exp = el('button', undefined, 'EXPORT');
  exp.addEventListener('click', () => {
    h.doExport();
    ta.value = (window as unknown as { __lastExport?: string }).__lastExport ?? '';
    ta.focus();
    ta.select();
  });
  const imp = el('button', undefined, 'IMPORT');
  imp.addEventListener('click', () => h.doImport(ta.value));
  btnRow.append(exp, imp);
  saveBlock.append(ta, btnRow);
  wrap.append(saveBlock);

  const danger = el('div', 'meta-block danger');
  danger.innerHTML = `<h3>BURN IT DOWN</h3><p>Wipe the save completely. No undo.</p>`;
  const wipeBtn = el('button', 'ghost', 'WIPE SAVE');
  wipeBtn.addEventListener('click', () => h.doWipe());
  danger.append(wipeBtn);
  wrap.append(danger);

  return wrap;
}

