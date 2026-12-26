# game-tiktok

Starter project untuk membuat **game HTML5 interaktif** (9:16 portrait) yang tersambung secara real-time dengan **TikTok LIVE** (chat, gift/reward, like, dan member join).

## Stack
- **Frontend Game**: Vite + TypeScript + HTML5 Canvas (siap juga pakai `phaser` yang sudah ter-install)
- **TikTok LIVE Bridge**: Express + Socket.IO + `tiktok-live-connector` v2
- **Agent Skills**: Terpasang di `.agents/skills/` (termasuk custom skill `tiktok-live-html5-game`)

## Menjalankan Project
1. Salin `.env.example` menjadi `.env` (opsional, username juga bisa dimasukkan langsung dari panel web):
   ```bash
   cp .env.example .env
   ```
2. Jalankan server bridge + web game sekaligus:
   ```bash
   npm run dev
   ```
3. Buka di browser:
   - Mode development (dengan panel simulator & safe zone): `http://localhost:5173`
   - Mode bersih untuk **OBS / TikTok LIVE Studio Browser Source**: `http://localhost:5173/?obs=1`
