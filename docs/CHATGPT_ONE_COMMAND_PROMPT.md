# One-Command Master Prompt untuk ChatGPT

> **Langkah 1:** Upload 2 gambar referensi ke ChatGPT terlebih dahulu:
> - `public/assets/hd-pixel/bg-solo-sunset.jpg`
> - `public/assets/hd-pixel/bagas-idle.png`
>
> **Langkah 2:** Copy-paste seluruh prompt di bawah ini dalam 1 pesan. Setelah tiap gambar jadi, cukup ketik **`lanjut`** sampai item #27 selesai!

```text
You are my lead pixel-art director for an Indonesian interactive story game ("Joko: Sang Petani Solo") inspired by "A Space for the Unbound" (Mojiken Studio) and "Eastward".

GLOBAL STYLE LOCK (APPLY TO EVERY SINGLE IMAGE WITHOUT EXCEPTION):
- Match the EXACT 32-bit crisp HD pixel art style, visible pixel clusters, hand-dithered lighting, warm Indonesian palette, dark purplish-brown pixel outlines (#1b1429), and facial likeness of Joko from the 2 reference images I attached.
- Strictly NO text, NO labels, NO numbers, NO watermarks, NO speech bubbles, NO UI borders, NO grid lines.
- For all SPRITE SHEETS: 100% pure flat solid chroma-key background (ZERO gradients, ZERO ground shadows, ZERO scenery) with generous empty margin around every quadrant so my Python script can cleanly slice and chroma-key them.

WORKFLOW RULE:
Generate the 27 assets below strictly in order (#1 to #27).
- Start RIGHT NOW by generating Asset #1 only.
- Above every generated image, write ONLY its exact target filename (e.g., `Save as: raw-assets/joko-pengusaha-sheet.png`).
- Whenever I reply "lanjut" (or "next"), immediately generate the next asset in the list without asking extra questions. If I say "ulang", regenerate the current asset fixing my note.

=== MASTER QUEUE (27 ASSETS) ===

[BATCH A — 4 HERO COSTUME SPRITE SHEETS | 1:1 Square | 2x2 Grid | Pure #00FF00 Green Background | Same Joko 2.5-head-tall chibi proportions | 4 Poses: TL=Idle facing slightly right, TR=Walking right, BL=Cheering both fists raised, BR=Shocked wide white eyes + sweat drop]
#1 `raw-assets/joko-pengusaha-sheet.png` — Joko as Successful Rice Entrepreneur: navy blazer over brown-gold Solo batik shirt, dark trousers, leather shoes, holding leather briefcase.
#2 `raw-assets/joko-pejabat-sheet.png` — Joko as Regent/Official of Solo: crisp white Indonesian civic jacket with gold regent badge, batik trim, dark trousers, holding rolled official folder.
#3 `raw-assets/joko-presiden-sheet.png` — Joko as President of Indonesia: charcoal-black formal suit, white shirt, red tie, small gold Garuda pin, iconic black velvet Indonesian Peci cap.
#4 `raw-assets/joko-tangan-besi-sheet.png` — Joko in Dark Vengeance/Iron Fist Mode: long dark charcoal coat over black shirt, brown-gold Solo batik scarf wrapped tightly around neck, intense stern expression (TL=arms crossed cold frown, TR=striding aggressively, BL=commanding fist raised, BR=furious glare with dark sparks).

[BATCH B — 4 NPC SPRITE SHEETS (16 CHARACTERS) | 1:1 Square | 2x2 Grid | Pure #FF00FF Magenta Background | Full-body standing facing slightly left | Same 2.5-head-tall chibi pixel style]
#5 `raw-assets/npc-sheet-1-solo.png` — TL: Laras (sweet young Javanese woman, jasmine hair clip, cream-sienna Solo batik kebaya, holding folded batik scarf); TR: Kang Darmo (young village farmer, faded olive work shirt, nervous smile, holding rolled paper deed); BL: Bu Darmi (expressive Indonesian auntie in hair bun & floral daster dress with woven market basket, hands on hips); BR: Dika (cheerful 12yo Indonesian SD schoolboy in white shirt & red shorts uniform with backpack).
#6 `raw-assets/npc-sheet-2-power.png` — TL: Pak Hendra (slick wealthy 48yo oligarch, gold glasses, smirk, dark coat over ornate batik shirt, holding thick envelope); TR: Mbak Sari (26yo female investigative journalist, short bob hair, tan utility vest, press badge, camera around neck, notebook); BL: Bu Retno (regal 52yo female party leader, Javanese sanggul bun, deep crimson kebaya with gold brooch, calculating smile); BR: Pak Slamet (46yo sleazy PNS bureaucrat, thin mustache, khaki Indonesian civil servant uniform, sneaky grin holding rubber stamp & folder).
#7 `raw-assets/npc-sheet-3-street.png` — TL: Bang Sura (tough 34yo Solo market thug, headband, sleeveless dark denim vest, arm tattoos, rugged grin); TR: Mbah Karto & Si Mpus (70yo Javanese elder in blangkon hat, lurik shirt, cane, with a cute chubby orange tabby cat sitting at his feet); BL: Raka (22yo Indonesian student activist in mustard-yellow university almamater blazer holding megaphone); BR: Netizen +62 (trendy chaotic Indonesian internet commenter in cyan-dark hoodie & sunglasses holding glowing smartphone).
#8 `raw-assets/npc-sheet-4-world.png` — Playful chibi pixel caricatures — TL: President Trump (swept blonde hair, navy suit, extra-long red tie, pointing finger); TR: President Xi (neat dark formal Zhongshan/suit with red tie, calm diplomatic smile); BL: President Putin (short slicked pale hair, dark suit, burgundy tie, stern squint); BR: Mayor Si Mpus (chubby orange tabby cat standing proudly in tiny white Indonesian mayor suit, tiny black peci, gold sash).

[BATCH C — 7 VERTICAL 9:16 BACKGROUNDS | Empty level road/floor in lower-middle for sprites | Strictly NO people/characters]
#9 `public/assets/hd-pixel/bg-kampung-tetangga.jpg` — Cozy 90s Solo Javanese neighborhood alley at golden twilight: wooden house with warm porch lantern, laundry line, bougainvillea, ronda post, empty cobblestone-dirt alley, indigo-peach dithered sky.
#10 `public/assets/hd-pixel/bg-pasar-solo.jpg` — Lively Solo traditional rice market & timber rice warehouse courtyard in warm sunlight: burlap rice sacks, market stalls, vintage scale, old pickup truck, empty stone courtyard.
#11 `public/assets/hd-pixel/bg-sekolah-desa.jpg` — Charming Indonesian rural SD schoolyard in bright morning sun: white-ochre school building, terracotta roof, flying red-white flag on pole, banyan tree, parked red bicycle on side, empty gravel yard.
#12 `public/assets/hd-pixel/bg-kantor-pemda.jpg` — Grand Solo Regency Hall (Pendopo Bupati & Pemda) at golden sunset: carved teakwood pendopo pillars, antique hanging lamps, red-white banners, empty tiled stone plaza.
#13 `public/assets/hd-pixel/bg-kota-bisnis.jpg` — Dramatic Jakarta business rooftop terrace at starry neon-lit night: glowing glass skyscrapers, city highway light trails, polished dark granite floor, glass railing.
#14 `public/assets/hd-pixel/bg-gedung-parlemen.jpg` — Indonesian Parliament (Gedung DPR iconic green curved shell roof) at stormy crimson-indigo twilight: iron gates, flags, TV spotlight beams, empty wide ceremonial boulevard.
#15 `public/assets/hd-pixel/bg-istana-merdeka.jpg` — Majestic white neoclassical Istana Merdeka (Presidential Palace) at epic golden sunset: tall white pillars, golden chandeliers inside veranda, red carpet steps, red-white flags, empty ceremonial forecourt.

[BATCH D — 11 DRAMATIC 1-ON-1 CUTSCENES | 3:4 Vertical Portrait | Emotional close-up pixel art ala A Space for the Unbound | Strictly NO text or speech bubbles]
#16 `public/assets/hd-pixel/cs01-laras-senja.jpg` — Romantic twilight on Solo rice paddy: Joko (caping on back) on left warmly receiving a folded Solo batik scarf from smiling Laras on right, fireflies & Mount Lawu sunset.
#17 `public/assets/hd-pixel/cs03-preman-pasar.jpg` — Rain-soaked night confrontation outside Solo warehouse: defiant Joko on left facing smirking tattooed Bang Sura & shadowed thugs under flickering yellow streetlamp.
#18 `public/assets/hd-pixel/cs04-nikah-laras.jpg` — Heartwarming Solo village wedding night under glowing paper lanterns & jasmine garlands: Joko in black beskap and radiant Laras in kebaya smiling holding hands in close-up.
#19 `public/assets/hd-pixel/cs05-hadiah-dika.jpg` — Bright morning at Solo schoolyard: Joko kneeling warmly beside joyful teary-eyed schoolboy Dika gripping a shiny new red bicycle, golden sunbeams.
#20 `public/assets/hd-pixel/cs06-deal-hendra.jpg` — Neo-noir midnight Jakarta VIP room: Pak Hendra (glinting gold glasses) sliding a contract across table to conflicted half-lit Joko, Pak Slamet smirking in shadow.
#21 `public/assets/hd-pixel/cs07-tragedi-laras.jpg` — Heartbreaking thunderstorm night outside Solo house: Joko kneeling in pouring rain clutching Laras's rain-soaked Solo batik scarf with devastated tear-filled eyes, lightning flash, broken lantern porch.
#22 `public/assets/hd-pixel/cs08-joko-bangkit.jpg` — Intense dark transformation: close-up of Joko in dark coat with Laras's batik scarf wrapped fiercely around neck, cold burning eyes, swirling orange embers against stormy capital skyline.
#23 `public/assets/hd-pixel/cs09-skandal-kpk.jpg` — Blinding press camera flashes at courthouse night: Mbak Sari holding up glowing USB flash drive confronting Joko amidst microphones & red-blue siren mist.
#24 `public/assets/hd-pixel/cs10-debat-nasional.jpg` — Electrifying live TV presidential debate: Joko in formal suit & black peci leaning passionately over glowing podium under blue-gold spotlights with cheering audience silhouettes.
#25 `public/assets/hd-pixel/cs11-kudeta-malam.jpg` — Midnight palace coup in lightning storm: regal Bu Retno in crimson kebaya confronting Joko in shadowed palace hall while glowing crowd torches gather outside tall rain-streaked windows.
#26 `public/assets/hd-pixel/cs12-ending-epic.jpg` — Poetic cosmic starry-sky ending directly inspired by A Space for the Unbound: Solo golden rice fields merging into a vast swirling indigo starry cosmos with floating golden stalks & petals, heroic Joko gazing peacefully upward.

[BATCH E — 1 INVENTORY ICON SHEET | 16:9 Landscape | 4x2 Grid | Pure #FF00FF Magenta Background]
#27 `raw-assets/items-pusaka-sheet.png` — 8 crisp 32-bit pixel item icons (Top row L->R: folded brown-gold Solo batik scarf, weathered leather pocket notebook tied with string, rolled land deed certificate with red ribbon, red cat collar with golden bell; Bottom row L->R: silver-blue USB flash drive, shiny red bicycle bell with tiny trophy photo, bronze-black street gang lightning badge, gleaming golden Garuda lapel pin).

[BATCH F — 1 PIXEL TAROT CARD BACK SHEET | 4:3 Landscape | 2x1 Side-by-Side | Pure #FF00FF Magenta Background]
#28 `raw-assets/tarot-card-backs.png` — 2 ornate vertical pixel-art Tarot card backs side-by-side (zero text, zero numbers) matching "A Space for the Unbound" Indonesian pixel aesthetic: Left card is deep crimson-plum with golden Javanese Gunungan Wayang & golden rice stalks filigree border; Right card is deep royal-indigo with golden crescent moon, stars, and Javanese batik kawung filigree border.

Begin immediately by generating Asset #1 (`raw-assets/joko-pengusaha-sheet.png`).
```
