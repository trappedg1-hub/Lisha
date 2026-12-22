# MASTER BRIEF — "LIVE BLUSH" (working title)

> Source: brief provided by owner, 2026-12-22. This file is the canonical copy in-repo.
> Priority: Section 1 HARD CONTENT RULES > OPERATING PROTOCOL > Addendum v1.8 > rest of brief.

## 0. ROLE & WORKING MODE
Senior full-stack game dev + technical artist + producer in agent mode with connected GitHub repo.
- Work in phases (section 13). After each phase: commit, push, short report. Wait for "OK" before next phase unless told otherwise.
- Never block on missing art: use placeholders, keep game playable at all times.
- Keep this brief in /docs/MASTER_BRIEF.md and /docs/CHANGELOG.md updated.
- Ask at most 5 concise questions at a time, only when truly blocked.

## 1. HARD CONTENT RULES (non-negotiable)
- Heroine is an ADULT woman, 23 years old (stated in lore, UI and every image prompt). Mature adult proportions and facial features (not childlike). NO school uniforms, NO school settings, NO "loli/shota"-style traits, no childlike voice/behavior. All viewers/avatars in chat are adults too.
- Everything is consensual and she always has agency: chat only suggests/teases/pays; she decides. No coercion, blackmail, drugs, or non-consent themes.
- Content level: ECCHI / FAN-SERVICE / SUGGESTIVE. No explicit genitalia, no explicit sex acts. Nudity is only implied (steam, light beams, hair, props, camera angles, "CENSORED" stickers, platform censor bars as comedic mechanic).
- Respect image generator content filter. If a prompt is refused: do NOT bypass with tricks/obfuscation. Soften prompt, log as "refused" in manifest, continue.
- 18+ age gate on first launch (checkbox + button), stored in localStorage, short disclaimer (fictional characters, adults only). Add "robots/noindex" meta.
- No real people, no real brand names/logos. Streaming platform is fictional: "StreamNest". Fictional names for everything.

## 2. PRODUCT VISION
Core fantasy: shy rookie streamer goes live first time. Chat teases/begs for "spicy" fan-service. At first she refuses/panics; then for donations/subs she gradually agrees. Over time bolder, fan-service/ecchi queen, then flip: she realizes she LOVES attention/thrill and becomes shamelessly flirty, takes initiative, teases audience herself.
Player taps (works her stream), earns money, buys upgrades, unlocks outfits, poses, story scenes. HEROINE IS CENTER OF SCREEN AT ALL TIMES.

Tone: comedic, cute, flirty, self-aware; anime/manhwa tropes (blush, sweat drops, "b-baka!", speech-bubble SFX, panel transitions).

### Heroine canon (draft — finalize P1 and lock)
- Name: Hikari "Hika" Aizawa, nickname "HikaPon". Age 23.
- Look: long silky silver-lavender hair with side ponytail/hair clip, large violet-pink eyes, small beauty mark under left eye, fair skin, blush-prone cheeks, curvy mature figure, cat-ear headset.
- Personality: shy/tsundere → flustered but tempted → playful teaser → confident → shameless, enjoying it ("flip").
- Catchphrases per stage (RU + EN).

## 3. TECH STACK & REPO
- Static web game for GitHub Pages (no backend). Mobile-first portrait 9:16, desktop supported.
- TypeScript + Vite. DOM/CSS for UI + Canvas/CSS for heroine/VFX/particles (simplest smooth 60fps). Small custom store. Vitest for economy/save.
- Structure: /src (core, economy, ui, scenes, systems, i18n, vfx), /public/assets, /docs, /tools, /tests, /assets_source
- GitHub Actions: build + deploy to Pages on push to main. Feature branches + PRs per phase; conventional commits. README with run/build/deploy.
- Asset budget: lazy-load by stage, WebP/AVIF, ~250KB per character image, initial load <3MB.

## 4. CORE GAME DESIGN
### 4.1 Core loop
Tap heroine / "Stream" area → Coins + Hype. Spend Coins on upgrades. Thresholds → stage/outfits/poses/scenes/chat events. Prestige restart with bonuses.

### 4.2 Resources
Coins ($), Subs (passive income), Viewers (donation chance/crit), Hype 0–100 (multiplier + Hype Mode x3 10s), Fame/Stars (prestige), Gems (rare).

### 4.3 Meters
SHYNESS 100→0, DESIRE/THRILL 0→100, BAN RISK 0–100% (100% → "Stream Strike" 30s pause, comedic; reducible by upgrades/mini-game "Appeal").

### 4.4 Chat & Dare system
Fake live chat, donation alerts. Dares 4 tiers: Cute → Teasing → Spicy (ecchi) → Bold (suggestive, max). ACCEPT/REFUSE/NEGOTIATE. 60+ dares + 150 chat messages RU+EN, data-driven JSON. Special viewers: Simp, Troll, Mod, Whale, Wholesome Fan.

### 4.5 Stages
1. ROOKIE, 2. TEMPTED, 3. FAN-SERVICE, 4. TEASE QUEEN, 5. UNLEASHED (FLIP). Each: unique background, idle animation, SFX/music layer, 3 cutscenes.

### 4.6 Upgrades (data-driven, 5 categories ~12 each)
Gear, Chat, Charm, Wardrobe, Marketing. cost = base × 1.15^level. Balance in /docs/balance.csv + sim in /tools. Targets: S2 ~10min, S3 ~45min, S4 ~3h, S5 ~8h, prestige ~12h.

### 4.7 Meta
Prestige "Rebrand", 50+ achievements, dailies, random events, Gallery, offline progress (cap 8h), save localStorage + export/import, settings (RU/EN, volumes, fan-service slider Mild/Normal/Spicy within Section 1, reduce motion, streamer-safe mode, Boss key).

## 5. UI/UX
Portrait: top bar (Coins/Subs/Viewers/Hype), center HEROINE ~55%, chat overlay, bottom tabs: Stream/Upgrades/Wardrobe/Story/Gallery/Shop. Manhwa feel, tap feedback, juiciness checklist, 60s onboarding, accessibility (no flashing >3Hz, reduce-motion).

## 6. ART DIRECTION
Modern anime/manhwa, clean lineart, soft cel shading, neon pink/violet/cyan. UI neon-glass + comic frames, Cyrillic-capable fonts (Rubik etc.). Layered heroine rendering where possible.

## 7. IMAGE GENERATION PIPELINE
Canon first (P1): CHARACTER BIBLE, reference sheet, expression sheet, palette. Identity block verbatim in every prompt. Prompt template + manifest (asset_manifest.json). Pose×outfit matrix. P0 ~15 images, P1 ~50, P2 ~120+. Post-processing in /tools (chroma→transparent→WebP). Contact sheets for approval.

## 8. HEROINE ANIMATION
2D puppet via code: breathing, blink, blush tied to Shyness, bounce on tap, parallax, particles, pose director.

## 9. AUDIO
Royalty-free/CC0 placeholders only, /docs/CREDITS.md. SFX + lo-fi/synth-pop loops per stage. Text-only voice MVP.

## 10. DATA, i18n, ANALYTICS
All content JSON RU+EN, no hardcoded strings. No external trackers. Debug panel behind ?debug=1.

## 11. QUALITY
60fps mid mobile, lazy load, loading screen, unit tests, /docs/QA.md, Lighthouse >80, error boundary.

## 12. GIT WORKFLOW
main deployable. Branch per phase, PR + screenshots. Tags v0.1 MVP etc. ROADMAP.md.

## 13. PHASES
- P0: Capability audit + repo setup + tooling + CI/Pages + brief committed + placeholder shell.
- P1: Character bible, canon sheet, expression sheet, style lock, 3 outfits S1–2. STOP for approval.
- P2: Core loop MVP (tap, coins, upgrades, hype, save/offline, age gate, i18n) placeholders/P0 art. Playable on Pages.
- P3: Chat + Dare + meters + S1–2 content + pose director + VFX.
- P4: S3–5, cutscenes, wardrobe, gallery, prestige, achievements, events.
- P5: Art mass production P1/P2 + pipeline.
- P6: Audio, polish, balancing, QA, accessibility, performance, v1.0.

## 14. FIRST ACTION
Phase 0: confirm tools, propose adjustments, create repo structure, CI, placeholder shell. No heroine art until P1.
