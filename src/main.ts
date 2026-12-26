import './style.css';
import {
  GameState,
  UPGRADES,
  UPGRADE_CATEGORIES,
  UpgradeCategory,
  initialState,
  applyTap,
  tick,
  tapReward,
  formatNumber,
  offlineReward,
  upgradeCost,
  upgradeDef,
  upgradeLevel,
  buyUpgrade,
  derivedStats,
  passivePerSecond,
  activateHypeMode,
  isHypeModeActive,
  HYPE_MODE_COST,
} from './economy';
import { load, save, exportSave, importSave } from './save';
import { t, Lang } from './i18n';

const AGE_KEY = 'liveblush_age_verified';
const LANG_KEY = 'liveblush_lang';
const SETTINGS_KEY = 'liveblush_settings_v1';
const OB_KEY = 'liveblush_onboarding_seen';
const SAVE_KEY = 'liveblush_save_v1';

let lang: Lang = (localStorage.getItem(LANG_KEY) as Lang) || 'en';
if (lang !== 'en' && lang !== 'ru') lang = 'en';

let state: GameState = load();

// --- Settings (P2, brief §4.7) ---------------------------------------------
type FanService = 'mild' | 'normal' | 'spicy';
interface Settings {
  fanService: FanService;
  reduceMotion: boolean;
  streamerSafe: boolean;
}
/** Base hype gained per tap per fan-service level (within Section 1 rules). */
const HYPE_BASE: Record<FanService, number> = { mild: 1.5, normal: 2, spicy: 3 };

function loadSettings(): Settings {
  const fallback: Settings = {
    fanService: 'normal',
    reduceMotion: window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false,
    streamerSafe: false,
  };
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return fallback;
    const p = JSON.parse(raw) as Partial<Settings>;
    return {
      fanService: p.fanService === 'mild' || p.fanService === 'spicy' ? p.fanService : 'normal',
      reduceMotion: typeof p.reduceMotion === 'boolean' ? p.reduceMotion : fallback.reduceMotion,
      streamerSafe: typeof p.streamerSafe === 'boolean' ? p.streamerSafe : false,
    };
  } catch {
    return fallback;
  }
}
let settings: Settings = loadSettings();
function persistSettings(): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    /* game continues in-memory */
  }
}

// Offline progress (P0 logic, now reachable: subs are earned from taps in P2)
(function checkOffline() {
  const raw = localStorage.getItem(SAVE_KEY);
  if (!raw) return;
  try {
    const savedAt = (JSON.parse(raw) as { savedAt?: number }).savedAt ?? Date.now();
    const away = (Date.now() - savedAt) / 1000;
    if (away > 60) {
      const r = offlineReward(state, away);
      if (r.coins > 0) {
        state = { ...state, coins: state.coins + r.coins, lifetimeEarned: state.lifetimeEarned + r.coins };
      }
    }
  } catch {
    /* ignore */
  }
})();

const app = document.getElementById('app')!;

// --- Age gate ---------------------------------------------------------------
function renderAgeGate() {
  app.innerHTML = `
    <div class="age-gate">
      <div class="age-card">
        <h1>${t(lang, 'ageTitle')}</h1>
        <p>${t(lang, 'ageText')}</p>
        <label class="age-check"><input type="checkbox" id="ageCheck" /> <span>18+</span></label>
        <button id="ageBtn" disabled>${t(lang, 'ageConfirm')}</button>
        <button id="langBtn" class="ghost">${t(lang, 'language')}</button>
      </div>
    </div>`;
  const check = document.getElementById('ageCheck') as HTMLInputElement;
  const btn = document.getElementById('ageBtn') as HTMLButtonElement;
  check.addEventListener('change', () => {
    btn.disabled = !check.checked;
  });
  btn.addEventListener('click', () => {
    localStorage.setItem(AGE_KEY, '1');
    renderGame();
  });
  document.getElementById('langBtn')!.addEventListener('click', () => {
    lang = lang === 'en' ? 'ru' : 'en';
    localStorage.setItem(LANG_KEY, lang);
    renderAgeGate();
  });
}

// --- Fake chat pools per fan-service level (adults, non-explicit) ----------
const CHAT_LINES: Record<FanService, string[]> = {
  mild: [
    'cozy stream tonight',
    'hello from chat!',
    'the setup is so cute',
    'mod: be nice everyone',
    'first stream hype!!',
    'nice vibes',
  ],
  normal: [
    'Streamer-01 first stream!!',
    'that cat-ear headset is iconic',
    'mod: be nice everyone',
    'first!',
    'whale incoming??',
    'the setup is cozy',
    'clip it!',
  ],
  spicy: [
    'that wink!!',
    'chat is feral (affectionate)',
    'clip the laugh, CLIP IT',
    'donation incoming??',
    'she is NOT shy anymore huh',
    'mod is sweating',
    'encore!! encore!!',
  ],
};

// --- Loops (single set, cleared on re-render — fixes P0 duplicate timers) --
let tickTimer: ReturnType<typeof setInterval> | undefined;
let saveTimer: ReturnType<typeof setInterval> | undefined;
let chatTimer: ReturnType<typeof setInterval> | undefined;
function clearLoops(): void {
  if (tickTimer) clearInterval(tickTimer);
  if (saveTimer) clearInterval(saveTimer);
  if (chatTimer) clearInterval(chatTimer);
  tickTimer = saveTimer = chatTimer = undefined;
}

function showToast(msg: string): void {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = msg;
  el.hidden = false;
  window.setTimeout(() => {
    el.hidden = true;
  }, 2200);
}

function isValidExportCode(code: string): boolean {
  try {
    const raw = decodeURIComponent(escape(atob(code.trim())));
    const p = JSON.parse(raw) as { coins?: unknown };
    return typeof p.coins === 'number';
  } catch {
    return false;
  }
}

// --- Game screen ------------------------------------------------------------
function renderGame() {
  clearLoops();
  const rootClasses = ['game', settings.reduceMotion ? 'reduce-motion' : '', settings.streamerSafe ? 'streamer-safe' : '']
    .filter(Boolean)
    .join(' ');

  const upgradesHtml = UPGRADE_CATEGORIES.map((cat: UpgradeCategory) => {
    const rows = UPGRADES.filter((u) => u.category === cat)
      .map((u) => {
        const lv = upgradeLevel(state, u.id);
        const maxed = lv >= u.maxLevel;
        const cost = upgradeCost(u, lv);
        return `
        <div class="up-row">
          <div class="up-info">
            <b>${t(lang, 'up_' + u.id)}</b>
            <span class="up-desc">${t(lang, 'desc_' + u.id)}</span>
            <span class="up-lv">${t(lang, 'level')} ${lv}/${u.maxLevel}</span>
          </div>
          <button class="up-buy" data-buy="${u.id}" data-cost="${maxed ? 'Infinity' : cost}" ${maxed ? 'disabled' : ''}>
            ${maxed ? t(lang, 'maxed') : `$${formatNumber(cost)}`}
          </button>
        </div>`;
      })
      .join('');
    return `<h3 class="up-cat">${t(lang, 'cat_' + cat)}</h3>${rows}`;
  }).join('');

  const fanBtn = (level: FanService, labelKey: string) =>
    `<button class="fan-btn ${settings.fanService === level ? 'active' : ''}" data-fan="${level}">${t(lang, labelKey)}</button>`;

  app.innerHTML = `
    <div class="${rootClasses}">
      <header class="topbar">
        <div class="stat"><span>${t(lang, 'coins')}</span><b id="coins">0</b></div>
        <div class="stat"><span>${t(lang, 'subs')}</span><b id="subs">0</b></div>
        <div class="stat"><span>${t(lang, 'viewers')}</span><b id="viewers">0</b></div>
        <div class="stat hype"><span>${t(lang, 'hype')}</span><b id="hype">0</b></div>
        <button id="langBtn2" class="ghost small">${t(lang, 'language')}</button>
      </header>

      <section id="panel-stream">
        <main class="stage">
          <div class="room" aria-hidden="true"></div>
          <button class="heroine" id="heroine" aria-label="Tap to stream">
            <div class="silhouette" aria-hidden="true">
              <div class="head"></div><div class="body"></div>
            </div>
            <span class="heroine-name">Streamer-01 · 23 (placeholder)</span>
            <span class="heroine-sub">${t(lang, 'placeholder')}</span>
          </button>
          <div class="floaters" id="floaters"></div>
          <aside class="chat" id="chat" aria-label="Chat"></aside>
          <p class="tap-hint">${t(lang, 'tapHint')}</p>
        </main>
        <div class="hypebox">
          <div class="hypebar" aria-hidden="true"><div class="hypebar-fill" id="hypeFill"></div></div>
          <button id="hypeBtn" class="hype-btn">${t(lang, 'hypeModeNeed')}</button>
        </div>
        <div class="onboarding" id="onboarding" hidden>
          <p id="obText"></p>
          <button id="obBtn" class="ghost small">${t(lang, 'obNext')}</button>
        </div>
      </section>

      <section id="panel-upgrades" class="panel" hidden>
        <h2>${t(lang, 'upgradesTitle')}</h2>
        <p class="panel-note">${t(lang, 'upgradesSummary')}</p>
        <p class="derived-stats">
          <span>${t(lang, 'statTap')}: <b id="derivedTap">0</b></span>
          <span>${t(lang, 'statPassive')}: <b id="derivedPassive">0/s</b></span>
        </p>
        <div id="upgradeList">${upgradesHtml}</div>
      </section>

      <section id="panel-settings" class="panel" hidden>
        <h2>${t(lang, 'settingsTitle')}</h2>
        <div class="set-row">
          <span>${t(lang, 'fanService')}</span>
          <div class="fan-group">${fanBtn('mild', 'fanMild')}${fanBtn('normal', 'fanNormal')}${fanBtn('spicy', 'fanSpicy')}</div>
          <small>${t(lang, 'fanServiceHint')}</small>
        </div>
        <label class="set-row check-row">
          <input type="checkbox" id="setReduceMotion" ${settings.reduceMotion ? 'checked' : ''} />
          <span>${t(lang, 'reduceMotion')}</span>
        </label>
        <label class="set-row check-row">
          <input type="checkbox" id="setStreamerSafe" ${settings.streamerSafe ? 'checked' : ''} />
          <span>${t(lang, 'streamerSafe')}</span>
          <small>${t(lang, 'streamerSafeHint')}</small>
        </label>
        <div class="set-row">
          <span>${t(lang, 'bossKey')}</span>
          <small>${t(lang, 'bossKeyHint')}</small>
          <button id="bossBtn" class="ghost small">${t(lang, 'bossOpen')}</button>
        </div>
        <div class="set-row">
          <span>${t(lang, 'languageRow')}</span>
          <button id="langBtn3" class="ghost small">${t(lang, 'language')}</button>
        </div>
        <h3 class="up-cat">${t(lang, 'saveTitle')}</h3>
        <div class="set-row">
          <small>${t(lang, 'exportHint')}</small>
          <textarea id="saveCode" rows="3" spellcheck="false" placeholder="…"></textarea>
          <div class="save-btns">
            <button id="exportBtn" class="small">${t(lang, 'exportSave')}</button>
            <button id="importBtn" class="small">${t(lang, 'importSave')}</button>
            <button id="resetBtn" class="small danger">${t(lang, 'resetSave')}</button>
          </div>
        </div>
      </section>

      <nav class="tabs">
        <button class="active" data-tab="stream">${t(lang, 'stream')}</button>
        <button data-tab="upgrades">${t(lang, 'upgrades')}</button>
        <button data-soon>${t(lang, 'wardrobe')}</button>
        <button data-soon>${t(lang, 'story')}</button>
        <button data-soon>${t(lang, 'gallery')}</button>
        <button data-soon>${t(lang, 'shop')}</button>
        <button data-tab="settings">${t(lang, 'settings')}</button>
      </nav>
      <div class="toast" id="toast" hidden></div>
      <div class="boss-screen" id="bossScreen" hidden>
        <div class="boss-window">
          <div class="boss-titlebar"><span>${t(lang, 'bossTitle')}</span></div>
          <table class="boss-table">
            <tr><th>Metric</th><th>Q1</th><th>Q2</th><th>Q3</th></tr>
            <tr><td>Ops throughput</td><td>0.42</td><td>0.47</td><td>0.51</td></tr>
            <tr><td>Synergy index</td><td>1.10</td><td>1.08</td><td>1.12</td></tr>
            <tr><td>Meetings held</td><td>14</td><td>17</td><td>19</td></tr>
          </table>
          <p>${t(lang, 'bossText')}</p>
          <button id="bossClose" class="boss-close">${t(lang, 'close')}</button>
        </div>
      </div>
    </div>`;

  const coinsEl = document.getElementById('coins')!;
  const subsEl = document.getElementById('subs')!;
  const viewersEl = document.getElementById('viewers')!;
  const hypeEl = document.getElementById('hype')!;
  const hypeFill = document.getElementById('hypeFill')!;
  const hypeBtn = document.getElementById('hypeBtn') as HTMLButtonElement;
  const heroine = document.getElementById('heroine')!;
  const floaters = document.getElementById('floaters')!;
  const chat = document.getElementById('chat')!;
  const derivedTapEl = document.getElementById('derivedTap')!;
  const derivedPassiveEl = document.getElementById('derivedPassive')!;
  const onboardingEl = document.getElementById('onboarding')!;
  const obTextEl = document.getElementById('obText')!;

  function onboardingStep(): string {
    if (state.totalTaps < 3) return t(lang, 'ob1');
    const purchases = Object.values(state.upgrades).reduce((a, b) => a + b, 0);
    if (purchases === 0) return t(lang, 'ob2');
    if (state.hypeModeUntil === 0) return t(lang, 'ob3');
    return t(lang, 'obDone');
  }

  function paint() {
    const now = Date.now();
    coinsEl.textContent = formatNumber(state.coins);
    subsEl.textContent = formatNumber(state.subs);
    viewersEl.textContent = formatNumber(state.viewers);
    hypeEl.textContent = `${Math.floor(state.hype)}%`;
    hypeFill.style.width = `${Math.floor(state.hype)}%`;

    if (isHypeModeActive(state, now)) {
      hypeBtn.disabled = true;
      hypeBtn.textContent = `${t(lang, 'hypeModeActive')} · ${Math.ceil((state.hypeModeUntil - now) / 1000)}s`;
    } else if (state.hype >= HYPE_MODE_COST) {
      hypeBtn.disabled = false;
      hypeBtn.textContent = `${t(lang, 'hypeMode')}: ${t(lang, 'hypeModeActivate')}`;
    } else {
      hypeBtn.disabled = true;
      hypeBtn.textContent = t(lang, 'hypeModeNeed');
    }

    derivedTapEl.textContent = `$${formatNumber(tapReward(state, now))}`;
    derivedPassiveEl.textContent = `$${formatNumber(passivePerSecond(state))}/s`;

    document.querySelectorAll<HTMLButtonElement>('[data-buy]').forEach((b) => {
      const def = upgradeDef(b.dataset.buy!);
      if (!def) return;
      const lv = upgradeLevel(state, def.id);
      if (lv >= def.maxLevel) {
        b.disabled = true;
        return;
      }
      b.disabled = state.coins < upgradeCost(def, lv);
    });

    if (localStorage.getItem(OB_KEY) !== '1') {
      onboardingEl.hidden = false;
      obTextEl.textContent = onboardingStep();
    } else {
      onboardingEl.hidden = true;
    }
  }
  paint();

  heroine.addEventListener('click', (e) => {
    const now = Date.now();
    const gain = tapReward(state, now);
    state = applyTap(state, now, HYPE_BASE[settings.fanService]);
    paint();
    const el = document.createElement('span');
    el.className = 'floater';
    el.textContent = `+$${formatNumber(gain)}`;
    const rect = heroine.getBoundingClientRect();
    el.style.left = `${e.clientX - rect.left}px`;
    el.style.top = `${e.clientY - rect.top}px`;
    floaters.appendChild(el);
    window.setTimeout(() => el.remove(), 900);
    if (navigator.vibrate) navigator.vibrate(10);
  });

  hypeBtn.addEventListener('click', () => {
    const before = state;
    state = activateHypeMode(state, Date.now());
    if (state !== before) {
      paint();
      save(state);
    }
  });

  document.getElementById('obBtn')!.addEventListener('click', () => {
    localStorage.setItem(OB_KEY, '1');
    onboardingEl.hidden = true;
  });

  // Tabs
  document.querySelectorAll<HTMLButtonElement>('[data-tab]').forEach((b) =>
    b.addEventListener('click', () => {
      const target = b.dataset.tab!;
      (['stream', 'upgrades', 'settings'] as const).forEach((p) => {
        document.getElementById('panel-' + p)!.hidden = p !== target;
      });
      document.querySelectorAll<HTMLButtonElement>('[data-tab]').forEach((x) =>
        x.classList.toggle('active', x === b),
      );
      if (target === 'upgrades') paint();
    }),
  );
  document.querySelectorAll('[data-soon]').forEach((b) =>
    b.addEventListener(
      'click',
      () => showToast(t(lang, 'comingSoonP2')),
    ),
  );

  // Upgrades (event delegation; list re-rendered on purchase below)
  const upgradeList = document.getElementById('upgradeList')!;
  upgradeList.addEventListener('click', (e) => {
    const btn = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-buy]');
    if (!btn || btn.disabled) return;
    const before = state;
    state = buyUpgrade(state, btn.dataset.buy!);
    if (state === before) return;
    save(state);
    renderGame();
    // Re-open the upgrades panel after re-render
    document.getElementById('panel-stream')!.hidden = true;
    document.getElementById('panel-upgrades')!.hidden = false;
    document.querySelectorAll<HTMLButtonElement>('[data-tab]').forEach((x) =>
      x.classList.toggle('active', x.dataset.tab === 'upgrades'),
    );
  });

  // Settings controls
  document.querySelectorAll<HTMLButtonElement>('[data-fan]').forEach((b) =>
    b.addEventListener('click', () => {
      settings = { ...settings, fanService: b.dataset.fan as FanService };
      persistSettings();
      renderGame();
      document.getElementById('panel-stream')!.hidden = true;
      document.getElementById('panel-settings')!.hidden = false;
      document.querySelectorAll<HTMLButtonElement>('[data-tab]').forEach((x) =>
        x.classList.toggle('active', x.dataset.tab === 'settings'),
      );
    }),
  );
  document.getElementById('setReduceMotion')!.addEventListener('change', (e) => {
    settings = { ...settings, reduceMotion: (e.target as HTMLInputElement).checked };
    persistSettings();
    renderGame();
    document.getElementById('panel-stream')!.hidden = true;
    document.getElementById('panel-settings')!.hidden = false;
    document.querySelectorAll<HTMLButtonElement>('[data-tab]').forEach((x) =>
      x.classList.toggle('active', x.dataset.tab === 'settings'),
    );
  });
  document.getElementById('setStreamerSafe')!.addEventListener('change', (e) => {
    settings = { ...settings, streamerSafe: (e.target as HTMLInputElement).checked };
    persistSettings();
    renderGame();
    document.getElementById('panel-stream')!.hidden = true;
    document.getElementById('panel-settings')!.hidden = false;
    document.querySelectorAll<HTMLButtonElement>('[data-tab]').forEach((x) =>
      x.classList.toggle('active', x.dataset.tab === 'settings'),
    );
  });

  const bossScreen = document.getElementById('bossScreen')!;
  document.getElementById('bossBtn')!.addEventListener('click', () => {
    bossScreen.hidden = false;
  });
  document.getElementById('bossClose')!.addEventListener('click', () => {
    bossScreen.hidden = true;
  });

  // Save tools
  const saveCode = document.getElementById('saveCode') as HTMLTextAreaElement;
  document.getElementById('exportBtn')!.addEventListener('click', () => {
    saveCode.value = exportSave(state);
    try {
      void navigator.clipboard?.writeText(saveCode.value);
    } catch {
      /* clipboard unavailable — code stays in the textarea */
    }
  });
  document.getElementById('importBtn')!.addEventListener('click', () => {
    const code = saveCode.value.trim();
    if (!code || !isValidExportCode(code)) {
      showToast(t(lang, 'importFailed'));
      return;
    }
    state = importSave(code);
    save(state);
    renderGame();
    showToast(t(lang, 'importDone'));
  });
  const resetBtn = document.getElementById('resetBtn') as HTMLButtonElement;
  let resetArmed = false;
  resetBtn.addEventListener('click', () => {
    if (!resetArmed) {
      resetArmed = true;
      resetBtn.textContent = t(lang, 'resetConfirm');
      window.setTimeout(() => {
        resetArmed = false;
        resetBtn.textContent = t(lang, 'resetSave');
      }, 4000);
      return;
    }
    state = initialState();
    try {
      localStorage.removeItem(SAVE_KEY);
    } catch {
      /* ignore */
    }
    save(state);
    renderGame();
    showToast(t(lang, 'resetDone'));
  });

  const onLang = () => {
    lang = lang === 'en' ? 'ru' : 'en';
    localStorage.setItem(LANG_KEY, lang);
    renderGame();
  };
  document.getElementById('langBtn2')!.addEventListener('click', onLang);
  document.getElementById('langBtn3')!.addEventListener('click', onLang);

  // Fake chat ticker (placeholder lines, all adults, non-explicit)
  let ci = 0;
  chatTimer = setInterval(() => {
    const lines = CHAT_LINES[settings.fanService];
    const line = document.createElement('div');
    line.className = 'chat-line';
    line.textContent = lines[ci++ % lines.length];
    chat.appendChild(line);
    while (chat.children.length > 6) chat.firstChild?.remove();
  }, 2500);

  // Game tick: 10 Hz economy, autosave every 10s
  let last = performance.now();
  tickTimer = setInterval(() => {
    const nowPerf = performance.now();
    const dt = (nowPerf - last) / 1000;
    last = nowPerf;
    state = tick(state, dt);
    paint();
  }, 100);
  saveTimer = setInterval(() => save(state), 10000);
}

// --- Global hooks (registered once) -----------------------------------------
window.addEventListener('beforeunload', () => save(state));
document.addEventListener('visibilitychange', () => {
  if (document.hidden) save(state);
});
document.addEventListener('keydown', (e) => {
  const boss = document.getElementById('bossScreen');
  if (!boss) return;
  if (e.key === 'Escape') {
    boss.hidden = true;
    return;
  }
  const target = e.target as HTMLElement | null;
  const typing = target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT');
  if (!typing && (e.key === 'b' || e.key === 'B')) {
    boss.hidden = !boss.hidden;
  }
});

if (localStorage.getItem(AGE_KEY) === '1') renderGame();
else renderAgeGate();
