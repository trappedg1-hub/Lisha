import './style.css';
import { applyTap, tick, formatNumber, offlineReward } from './economy';
import { load, save } from './save';
import { t } from './i18n';
const AGE_KEY = 'liveblush_age_verified';
const LANG_KEY = 'liveblush_lang';
let lang = localStorage.getItem(LANG_KEY) || 'en';
if (lang !== 'en' && lang !== 'ru')
    lang = 'en';
let state = load();
// Offline progress popup (P0: subs are 0, so usually 0 — logic is in place for P2+)
(function checkOffline() {
    const raw = localStorage.getItem('liveblush_save_v1');
    if (!raw)
        return;
    try {
        const savedAt = JSON.parse(raw).savedAt ?? Date.now();
        const away = (Date.now() - savedAt) / 1000;
        if (away > 60) {
            const r = offlineReward(state, away);
            if (r.coins > 0) {
                state = { ...state, coins: state.coins + r.coins, lifetimeEarned: state.lifetimeEarned + r.coins };
            }
        }
    }
    catch { /* ignore */ }
})();
const app = document.getElementById('app');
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
    const check = document.getElementById('ageCheck');
    const btn = document.getElementById('ageBtn');
    check.addEventListener('change', () => { btn.disabled = !check.checked; });
    btn.addEventListener('click', () => {
        localStorage.setItem(AGE_KEY, '1');
        renderGame();
    });
    document.getElementById('langBtn').addEventListener('click', () => {
        lang = lang === 'en' ? 'ru' : 'en';
        localStorage.setItem(LANG_KEY, lang);
        renderAgeGate();
    });
}
const CHAT_LINES = [
    'HikaPon first stream!!',
    'that cat-ear headset is iconic',
    'mod: be nice everyone',
    'first!',
    'whale incoming??',
    'the setup is cozy',
    'clip it!',
];
function renderGame() {
    app.innerHTML = `
    <div class="game">
      <header class="topbar">
        <div class="stat"><span>${t(lang, 'coins')}</span><b id="coins">0</b></div>
        <div class="stat"><span>${t(lang, 'subs')}</span><b id="subs">0</b></div>
        <div class="stat"><span>${t(lang, 'viewers')}</span><b id="viewers">0</b></div>
        <div class="stat hype"><span>${t(lang, 'hype')}</span><b id="hype">0</b></div>
        <button id="langBtn2" class="ghost small">${t(lang, 'language')}</button>
      </header>
      <main class="stage">
        <div class="room" aria-hidden="true"></div>
        <button class="heroine" id="heroine" aria-label="Tap to stream">
          <div class="silhouette" aria-hidden="true">
            <div class="head"></div><div class="body"></div>
          </div>
          <span class="heroine-name">HikaPon · 23</span>
          <span class="heroine-sub">${t(lang, 'placeholder')}</span>
        </button>
        <div class="floaters" id="floaters"></div>
        <aside class="chat" id="chat" aria-label="Chat"></aside>
        <p class="tap-hint">${t(lang, 'tapHint')}</p>
      </main>
      <nav class="tabs">
        <button class="active">${t(lang, 'stream')}</button>
        <button data-soon>${t(lang, 'upgrades')}</button>
        <button data-soon>${t(lang, 'wardrobe')}</button>
        <button data-soon>${t(lang, 'story')}</button>
        <button data-soon>${t(lang, 'gallery')}</button>
        <button data-soon>${t(lang, 'shop')}</button>
      </nav>
      <div class="toast" id="toast" hidden>${t(lang, 'comingSoon')}</div>
    </div>`;
    const coinsEl = document.getElementById('coins');
    const subsEl = document.getElementById('subs');
    const viewersEl = document.getElementById('viewers');
    const hypeEl = document.getElementById('hype');
    const heroine = document.getElementById('heroine');
    const floaters = document.getElementById('floaters');
    const chat = document.getElementById('chat');
    const toast = document.getElementById('toast');
    function paint() {
        coinsEl.textContent = formatNumber(state.coins);
        subsEl.textContent = formatNumber(state.subs);
        viewersEl.textContent = formatNumber(state.viewers);
        hypeEl.textContent = `${Math.floor(state.hype)}%`;
    }
    paint();
    heroine.addEventListener('click', (e) => {
        const before = state.coins;
        state = applyTap(state);
        paint();
        const gain = state.coins - before;
        const el = document.createElement('span');
        el.className = 'floater';
        el.textContent = `+$${formatNumber(gain)}`;
        const rect = heroine.getBoundingClientRect();
        el.style.left = `${e.clientX - rect.left}px`;
        el.style.top = `${e.clientY - rect.top}px`;
        floaters.appendChild(el);
        setTimeout(() => el.remove(), 900);
        if (navigator.vibrate)
            navigator.vibrate(10);
    });
    document.getElementById('langBtn2').addEventListener('click', () => {
        lang = lang === 'en' ? 'ru' : 'en';
        localStorage.setItem(LANG_KEY, lang);
        renderGame();
    });
    document.querySelectorAll('[data-soon]').forEach((b) => b.addEventListener('click', () => {
        toast.hidden = false;
        setTimeout(() => { toast.hidden = true; }, 1800);
    }));
    // Fake chat ticker (placeholder lines, all adults, non-explicit)
    let ci = 0;
    setInterval(() => {
        const line = document.createElement('div');
        line.className = 'chat-line';
        line.textContent = CHAT_LINES[ci++ % CHAT_LINES.length];
        chat.appendChild(line);
        while (chat.children.length > 6)
            chat.firstChild?.remove();
    }, 2500);
    // Game tick: 10 Hz economy, autosave every 10s
    let last = performance.now();
    setInterval(() => {
        const now = performance.now();
        const dt = (now - last) / 1000;
        last = now;
        state = tick(state, dt);
        paint();
    }, 100);
    setInterval(() => save(state), 10000);
    window.addEventListener('beforeunload', () => save(state));
}
if (localStorage.getItem(AGE_KEY) === '1')
    renderGame();
else
    renderAgeGate();
