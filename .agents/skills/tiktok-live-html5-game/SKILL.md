---
name: tiktok-live-html5-game
description: >-
  Architecture, rendering, UX, and TikTok LIVE integration guidelines for building
  interactive HTML5 Canvas and Phaser games connected to TikTok LIVE chat, gifts,
  likes, and social events. Use whenever designing, generating, or refining games
  in this repository.
---

# TikTok LIVE HTML5 Game Development Skill

Follow these rules whenever creating or modifying HTML5 games in this repository.

## 1. Vertical 9:16 Viewport & TikTok Safe Zones
- Target a logical resolution of **1080 × 1920** (9:16 portrait) scaled smoothly to fit any viewport or TikTok LIVE Studio / OBS Browser Source.
- Never place essential HUD, scores, timers, or interactive targets inside TikTok's native UI overlay zones:
  - **Top 14% (`y < 270`)**: Host profile pill, viewer count, and close button.
  - **Bottom 28% (`y > 1380`)**: Live chat scroll area and input bar.
  - **Right 15% of lower half (`x > 918 && y > 960`)**: Like/Gift/Share action buttons.
- Keep primary gameplay action inside the **Safe Play Area**: `x: 60..920`, `y: 280..1360` (or full-width upper center `y: 280..960`).

## 2. Game Loop & Performance (60 FPS under Viewer Spam)
- Use a fixed-or-clamped delta-time loop (`dt = Math.min((now - last) / 1000, 0.05)`) via `requestAnimationFrame` (or Phaser's scene update).
- **Never allocate unbounded entities** when hundreds of viewers spam likes or chat simultaneously:
  - Cap active particles (e.g. max 300), floating texts (max 40), and active actors/projectiles using object pools or FIFO eviction.
  - Use an **Event Queue / Rate Limiter** to batch rapid `like` bursts and throttle heavy visual effects (screen shake, full-screen gift banners).
- Clean up timers, listeners, and canvas resources on game reset/unmount.

## 3. TikTok LIVE Event Handling Rules
All live events arrive through the Socket.IO bridge (`server/index.ts`) using the shared contracts in `src/types.ts`:
- **`tiktok:chat`**: Parse commands case-insensitively (`comment.trim().toLowerCase()`). Always sanitize/truncate displayed usernames and comments before drawing on Canvas (max ~48 chars) to avoid layout overflow.
- **`tiktok:gift`**:
  - Handle **Gift Streaks** properly: for `giftType === 1` (streakable gifts like Rose), trigger lightweight incremental feedback during the streak or wait for `repeatEnd === true` before granting final combo rewards — never double-count the full `repeatCount` on every tick. Track `deltaCount` if rewarding per-tick.
  - Scale visual impact & game rewards by `totalDiamonds` (`diamondCount * repeatCount`), separating tiers (e.g. Small `1–9`, Medium `10–99`, Big `100–999`, Mega `1000+`).
- **`tiktok:like`**: Treat as cumulative taps (`likeCount`), e.g. charging a team meter, boosting speed, or spawning small projectiles.
- **`tiktok:member` / `tiktok:social`**: Use for subtle join/follow/share bonuses without blocking gameplay visibility.

## 4. Viewer Avatar Handling
- Cache loaded `HTMLImageElement` avatars in a bounded `Map` (e.g. max 200 entries) keyed by `userId`.
- Always set `img.crossOrigin = 'anonymous'` and provide a crisp fallback (colored circle + user initials) if the avatar URL fails or is still loading.

## 5. Audio & Juice
- Use Web Audio API (procedural SFX or preloaded clips) unlocked on the first user click; include a mute toggle for stream setup.
- Make viewer actions unmistakably visible on stream within 200ms: callout banners with the viewer's nickname, color-coded tiers, screen shake for big gifts, and clear on-screen Gift Legend ("Rose = Spawn Ally", "Galaxy = Boss Nuke") so viewers immediately know how to play.

## 6. OBS / TikTok LIVE Studio & Local Testing
- Support `?obs=1` (or `?clean=1`) query parameter to hide the developer sidebar (`#dev-panel`) so the streamer can drop `http://localhost:5173/?obs=1` directly into OBS / TikTok LIVE Studio Browser Source.
- Keep the **Simulator Panel** working for every new mechanic so all chat commands, likes, and gift tiers can be tested offline without going LIVE.
