# JOKO: SANG PETANI SOLO — PRODUCTION POLISH V2 SPEC & ASSET MANIFEST

## 1. Viewport & Grounding Specification (Implemented in `GameEngine.ts`)
- **Canvas Resolution:** `1080 × 1920` (9:16 vertical TikTok LIVE portrait)
- **Top HUD (`y = 116..242`):** Act/Section/Career/Location/Ending Collection Counter + 4 Core Stat Bars (`Uang`, `Rakyat`, `Kuasa`, `Chaos`)
- **Grounded 16:10 Stage Viewport (`x = 28..1052, y = 264..950`, size `1024 × 686`):**
  - Clipped inside golden pixel frame so landscape/4:3 backgrounds never stretch into giant sky gaps.
  - **Depth Ground Anchors (`GROUND_Y`):**
    - `back`: `y = 842` (scale `0.74`)
    - `mid`: `y = 880` (scale `0.86`)
    - `front`: `y = 922` (scale `1.00`, main hero & foreground speaker height `272px`)
  - **Rural Foreground (`layer-foreground.png`):** Restricted strictly to `solo_sawah` and `kampung_tetangga`.
- **RPG Dialogue Zone (`y = 988..1344`):** Speaker nameplate tab, beat counter, crisp typewriter dialogue, zero overlap with stage or bottom panel.
- **Bottom Live & Story Panel (`y = 1368..1846`):**
  - Row 1 (`1368..1452`): All **8 Benda Pusaka** inventory icons.
  - Row 2 (`1470..1760`): **🏆 Top 5 Donatur LIVE** (auto-switches to **👥 Hubungan Tokoh** in Cinema Mode) + **🎁 Rule Vote & Gift TikTok LIVE**.
  - Row 3 (`1778..1842`): Dynamic NPC Consequence Ticker.

## 2. New V2 Cinematic Phases (Implemented in `StoryManager.ts` & `GameEngine.ts`)
- **`phase === 'transition'`:** Dark cinematic narrative interlude screen with typewriter bridge text whenever changing locations or advancing major plot arcs (eliminates abrupt jumps!).
- **`phase === 'char_intro'`:** *Persona / A Space for the Unbound* style Character Spotlight Zoom Intro on every major NPC's first appearance (`characterBios.ts`), featuring zoomed chibi portrait, signature diagonal accent backdrop, role, tagline, and intro narration.
- **Multi-Character Crowd Staging (`buildSceneCast()`):** Supports simultaneous back/mid/front characters (Pasar shoppers + preman gang, Sekolah classmates, Demo students, Sidang DPR/KPK officials, KTT Global Trump+Xi+Putin, and **Joko vs Everybody** Palace Coup).

## 3. V2 Asset Production Manifest (ChatGPT Batch Queue)
All new files drop into `raw-assets/` and `public/assets/hd-pixel/` (with `npm run assets` auto-keying chroma green `#00FF00` for sprites!).

### A. Priority Cutscenes (7 New + 1 Costume-Sync Revision — Portrait 3:4)
| # | Target Filename | Purpose / Continuity Fix |
|---|---|---|
| 1 | `cs08b-sumpah-rakyat.jpg` | **NEW (Golden Route Fix — Review #12):** Peaceful dawn oath in Solo with Laras alive, Dika & Raka — NO blood, NO dark vengeance! |
| 2 | `cs05-hadiah-dika.jpg` | **REVISED (Costume Sync — Review #8):** Joko in crisp white **Pejabat Solo** PDU uniform gifting the red bicycle to Dika at village school! |
| 3 | `cs13-demo-mahasiswa.jpg` | **NEW (Review #11):** Joko sitting/talking openly with Raka & yellow-blazered student demonstrators! |
| 4 | `cs14-sidang-dpr.jpg` | **NEW (Review #13):** Heated parliamentary hearing inside Gedung DPR chamber, Joko standing firm answering lawmakers! |
| 5 | `cs15-penyidik-kpk.jpg` | **NEW (Review #14):** Intense interrogation/hearing scene — Joko handing the Flashdisk evidence to the KPK investigator while Mbak Sari films! |
| 6 | `cs16-warga-nonton-tv.jpg` | **NEW (Review #15):** Indonesian families & Solo warung coffee crowd glued to a TV showing live reporter coverage of Joko's hearing! |
| 7 | `cs17-diplomasi-global.jpg` | **NEW (Review #18):** Global Summit negotiation table — President Joko face-to-face with **President Trump, President Xi, and President Putin**! |
| 8 | `cs03b-luka-joko.jpg` | **NEW (Review #6):** Dramatic cinematic market confrontation showing the origin of Joko's X-shaped cheek scar! |

### B. Priority New Backgrounds (4 Landscape 16:10 Backgrounds — Grounded Walkable Floor!)
| # | Target Filename | Scene |
|---|---|---|
| 1 | `bg-ruang-sidang-dpr.jpg` | Interior Ruang Sidang Paripurna DPR (walkable carpeted floor in lower 35%!) |
| 2 | `bg-ruang-vip-hotel.jpg` | Luxury dark Jakarta VIP Hotel meeting room overlooking neon skyline |
| 3 | `bg-alun-alun-demo.jpg` | Sunlit Solo/Jakarta Alun-Alun & Pemda gate with demonstration barricade |
| 4 | `bg-ruang-ktt-global.jpg` | Grand International Global Summit Hall with world flags & marble floor |

### C. Priority New Chibi Sprites & Expressions (2×2 Sheets on `#00FF00` Chroma Green)
| Sheet | Target Sprites | Covers Review Points |
|---|---|---|
| Sheet V2-A | `npc-karto-solo.png`, `npc-mpus.png`, `npc-mpus-happy.png`, `joko-angry.png` | Separate Mbah Karto & Si Mpus (#3) + Joko angry/refusing bribery (#9) |
| Sheet V2-B | `npc-laras-blush.png`, `npc-laras-happy.png`, `npc-laras-worried.png`, `joko-hurt.png` | Romantic/expressive Laras (#4) + Joko hurt pose (#6) |
| Sheet V2-C | `joko-fallen.png`, `npc-jago-attack.png`, `npc-preman-1.png`, `npc-preman-2.png` | Market combat/scar origin (#5, #6) |
| Sheet V2-D | `npc-warga-1.png`, `npc-warga-2.png`, `npc-anak-sekolah-1.png`, `npc-anak-sekolah-2.png` | Market shoppers & Dika's school friends (#5, #7) |
| Sheet V2-E | `npc-mahasiswa-1.png`, `npc-mahasiswa-2.png`, `npc-penyidik.png`, `npc-politisi.png` | Student crowd, KPK investigator, DPR/Coup politicians (#14, #17) |
| Sheet V2-F | `npc-pengawal.png`, `npc-warga-3.png` | Palace guards & general spectators (#17) |
