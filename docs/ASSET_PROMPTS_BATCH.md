# MASTER ASSET PROMPT BATCH (CHATGPT / IMAGE GEN) — "JOKO: SANG PETANI SOLO"

> **Target Style:** High-Craft 32-bit HD Pixel Art ala ***A Space for the Unbound* (Mojiken Studio)** & ***Eastward***.
> **Total Prompt Tersisa:** **27 Prompt** (4 Evolusi Kostum Joko + 4 Sheet berisi 15 NPC + 7 Latar 9:16 + 11 Cutscene 1-on-1 + 1 Sheet 8 Ikon Pusaka).

---

## Cara Pakai di ChatGPT Supaya 100% Konsisten!
1. **Buka 1 chat baru di ChatGPT**, lalu **upload 2 gambar referensi yang sudah jadi** dari folder `public/assets/hd-pixel/`:
   - `public/assets/hd-pixel/bg-solo-sunset.jpg` (referensi palet & suasana)
   - `public/assets/hd-pixel/bagas-idle.png` (referensi wajah & proporsi chibi Joko)
2. Kirim pesan pembuka ini sekali di awal chat:
   > *"Keep the exact same 32-bit HD Indonesian pixel art style, dark purplish-brown pixel outlines (#1b1429), warm color shading, and facial likeness of Joko from these two reference images for every image I ask you to generate in this thread. Strictly NO text, NO watermarks, NO speech bubbles, NO UI borders."*
3. Setelah itu, copy-paste prompt di bawah satu per satu, lalu simpan hasilnya ke folder `raw-assets/` dengan **nama file persis** sesuai judul tiap prompt.
4. Jalankan script otomatis untuk memotong 2×2/4×2 & menghapus background chroma-key menjadi PNG transparan siap pakai:
   ```bash
   python3 scripts/process-assets.py
   ```

---

## BATCH A — 4 Evolusi Kostum Joko (2×2 Sprite Sheet, 1:1 Square)
*Simpan hasil ke `raw-assets/<nama-file>.png`. Semua memakai background **#00FF00 pure green**.*

### A1. `raw-assets/joko-pengusaha-sheet.png`
```text
Generate a 1:1 square crisp 2x2 grid character sprite sheet in high-craft 32-bit pixel art matching the exact reference character Joko (same messy dark hair, warm Javanese skin, expressive 2.5-head-tall chibi indie pixel proportions, dark purplish-brown outlines) on a 100% flat solid bright green chroma-key background (#00FF00) with ZERO ground shadows, ZERO grid lines, and generous empty green margin around each of the 4 sprites.
Outfit: Successful young Indonesian rice entrepreneur — sleek executive navy-blue blazer over a patterned Solo brown-gold batik shirt, neat dark trousers, polished brown leather shoes.
4 quadrants (EXACT same character):
- Top-left: Standing idle facing slightly right, confident warm smile, holding a brown leather executive briefcase.
- Top-right: Walking cheerfully mid-stride to the right, briefcase swinging lightly.
- Bottom-left: Celebrating joyfully with both fists raised in triumph and wide open smile.
- Bottom-right: Shocked panicked reaction, wide white eyes, sweat drop, hands raised defensively.
Strictly crisp visible pixels, NO anti-aliasing blur, NO text, NO shadows, pure flat #00FF00 background only.
```

### A2. `raw-assets/joko-pejabat-sheet.png`
```text
Generate a 1:1 square crisp 2x2 grid character sprite sheet in high-craft 32-bit pixel art matching the exact reference character Joko (same face, messy dark hair styled slightly neater, 2.5-head-tall chibi proportions, dark purplish-brown outlines) on a 100% flat solid bright green chroma-key background (#00FF00) with ZERO ground shadows, ZERO grid lines, and generous empty green space around each sprite.
Outfit: Young charismatic Regent/Official of Solo (Bupati Solo) — crisp white official Indonesian khaki/white civic jacket with gold Regent badge on chest, subtle batik trim, dark trousers, neat black shoes.
4 quadrants (EXACT same character):
- Top-left: Standing idle facing slightly right, warm charismatic smile, holding a rolled official folder.
- Top-right: Walking purposefully mid-stride to the right, waving warmly to citizens.
- Bottom-left: Cheering proudly with raised fists and bright smile.
- Bottom-right: Shocked tense reaction, wide white eyes, sweat drop, hands raised.
Strictly crisp visible pixels, NO text, NO grid lines, NO shadows, pure flat #00FF00 background only.
```

### A3. `raw-assets/joko-presiden-sheet.png`
```text
Generate a 1:1 square crisp 2x2 grid character sprite sheet in high-craft 32-bit pixel art matching the exact reference character Joko (same face, 2.5-head-tall chibi proportions, dark purplish-brown outlines) on a 100% flat solid bright green chroma-key background (#00FF00) with ZERO ground shadows, ZERO grid lines, and generous spacing.
Outfit: President of Indonesia — tailored charcoal-black formal presidential suit, crisp white dress shirt, crimson red tie, small golden Garuda pin on lapel, and iconic black velvet Indonesian Peci cap on his head.
4 quadrants (EXACT same character):
- Top-left: Standing dignified facing slightly right, warm confident presidential smile, one hand resting neatly.
- Top-right: Walking mid-stride to the right waving warmly to the crowd.
- Bottom-left: Celebrating triumphantly with both fists raised and joyful smile.
- Bottom-right: Shocked dramatic reaction during crisis, wide white eyes, sweat drop, tense hands.
Strictly crisp visible pixels, NO text, NO shadows, pure flat #00FF00 background only.
```

### A4. `raw-assets/joko-tangan-besi-sheet.png`
```text
Generate a 1:1 square crisp 2x2 grid character sprite sheet in high-craft 32-bit pixel art matching the exact reference character Joko (same face, 2.5-head-tall chibi proportions, dark purplish-brown outlines) on a 100% flat solid bright green chroma-key background (#00FF00) with ZERO ground shadows, ZERO grid lines, and generous spacing.
Outfit (Dark Vengeance / Iron Fist Mode): Dark long charcoal overcoat over a black shirt, with a traditional Solo brown-gold batik scarf (Selendang Laras) wrapped tightly around his neck, intense shadowed eyes, serious stern expression.
4 quadrants (EXACT same character):
- Top-left: Standing stoic facing slightly right, cold determined frown, arms crossed.
- Top-right: Striding forward aggressively to the right, coat flowing slightly.
- Bottom-left: Commanding fist slammed upward in cold authoritarian triumph.
- Bottom-right: Furious intense glare, clenched fists, dramatic dark aura sparks around shoulders.
Strictly crisp visible pixels, NO text, NO shadows, pure flat #00FF00 background only.
```

---

## BATCH B — 4 Sheet NPC (16 Karakter Sekaligus! 2×2 Grid, 1:1 Square)
*Simpan hasil ke `raw-assets/<nama-file>.png`. Semua pakai background **#FF00FF pure magenta** (aman untuk baju hijau, merah, kuning, & biru!).*

### B1. `raw-assets/npc-sheet-1-solo.png` *(Laras, Kang Darmo, Bu Darmi, Dika)*
```text
Generate a 1:1 square crisp 2x2 grid character sprite sheet in high-craft 32-bit pixel art matching "A Space for the Unbound" chibi indie proportions (2.5-head-tall, dark purplish-brown outlines, warm shading) on a 100% flat solid bright MAGENTA chroma-key background (#FF00FF) with ZERO ground shadows, ZERO grid lines, and generous empty magenta space around each character.
4 distinct Indonesian characters facing slightly left (one per quadrant, full body standing):
- Top-left (Laras): Sweet young Javanese woman (23), shoulder-length dark hair with a small jasmine clip, warm gentle smile, wearing a traditional cream-and-sienna Solo batik kebaya blouse and brown batik skirt, holding a folded batik scarf.
- Top-right (Kang Darmo): Young Javanese village farmer (28), slightly taller, messy hair, weary nervous smile, wearing a faded olive-brown rolled work shirt, dark pants, sandals, holding a rolled paper document.
- Bottom-left (Bu Darmi): Expressive Indonesian village auntie (44), hair tied in a neat bun, wearing a colorful floral house dress (daster) with a small woven market basket on her arm, hands on hips talking animatedly.
- Bottom-right (Dika): Cheerful 12-year-old Indonesian elementary schoolboy in classic white shirt and red shorts school uniform (SD), backpack on shoulders, bright hopeful grin.
Strictly crisp pixel art, NO text, NO labels, NO grid lines, NO ground shadow, pure flat #FF00FF background only.
```

### B2. `raw-assets/npc-sheet-2-power.png` *(Pak Hendra, Mbak Sari, Bu Retno, Pak Slamet)*
```text
Generate a 1:1 square crisp 2x2 grid character sprite sheet in high-craft 32-bit pixel art matching "A Space for the Unbound" chibi indie proportions (2.5-head-tall, dark purplish-brown outlines, warm shading) on a 100% flat solid bright MAGENTA chroma-key background (#FF00FF) with ZERO ground shadows, ZERO grid lines, and generous empty magenta space around each character.
4 distinct Indonesian characters facing slightly left (one per quadrant, full body standing):
- Top-left (Pak Hendra): Slick wealthy oligarch businessman (48), slicked-back dark graying hair, gold-rimmed glasses with sharp smirk, wearing a dark jacket over an ornate brown-gold batik shirt, holding a thick envelope.
- Top-right (Mbak Sari): Determined young Indonesian female investigative journalist (26), short bob hair, wearing a tan utility vest over white shirt, press lanyard badge, vintage camera around her neck, holding a notebook and pen.
- Bottom-left (Bu Retno): Regal senior Indonesian female political party leader (52), elegant Javanese hair bun (sanggul), pearl earrings, rich deep-crimson kebaya with gold brooch and batik wrap, poised calculating smile.
- Bottom-right (Pak Slamet): Sleazy Indonesian civil servant bureaucrat (46), round belly, thin mustache, wearing classic khaki PNS government uniform shirt, sneaky grin holding a rubber stamp and brown folder.
Strictly crisp pixel art, NO text, NO labels, NO grid lines, NO ground shadow, pure flat #FF00FF background only.
```

### B3. `raw-assets/npc-sheet-3-street.png` *(Bang Sura, Mbah Karto & Si Mpus, Raka Mahasiswa, Netizen +62)*
```text
Generate a 1:1 square crisp 2x2 grid character sprite sheet in high-craft 32-bit pixel art matching "A Space for the Unbound" chibi indie proportions (2.5-head-tall, dark purplish-brown outlines, warm shading) on a 100% flat solid bright MAGENTA chroma-key background (#FF00FF) with ZERO ground shadows, ZERO grid lines, and generous empty magenta space around each character.
4 distinct Indonesian characters facing slightly left (one per quadrant, full body standing):
- Top-left (Bang Sura): Tough yet charismatic Solo market thug (34), spiky hair, bandana tied on forehead, sleeveless dark denim vest showing arm tattoos, gold chain, rugged grin with fists ready.
- Top-right (Mbah Karto & Si Mpus): Wise eccentric Javanese village elder (70), white mustache, traditional Javanese blangkon hat, lurik striped shirt, wooden walking cane, with a cute chubby orange tabby cat sitting right at his feet.
- Bottom-left (Raka): Passionate Indonesian university student activist (22), wearing a bright mustard-yellow university almamater blazer jacket over white t-shirt, holding a megaphone raised high.
- Bottom-right (Netizen +62): Trendy chaotic Indonesian internet commenter character, wearing a cyan-dark oversized hoodie, cool sunglasses, holding a glowing smartphone in one hand and giving a cheeky thumbs-up.
Strictly crisp pixel art, NO text, NO labels, NO grid lines, NO ground shadow, pure flat #FF00FF background only.
```

### B4. `raw-assets/npc-sheet-4-world.png` *(Presiden Trump, Presiden Xi, Presiden Putin, Wali Kota Si Mpus)*
```text
Generate a 1:1 square crisp 2x2 grid character sprite sheet in high-craft 32-bit pixel art matching "A Space for the Unbound" chibi indie proportions (2.5-head-tall, dark purplish-brown outlines, playful satirical game caricature) on a 100% flat solid bright MAGENTA chroma-key background (#FF00FF) with ZERO ground shadows, ZERO grid lines, and generous empty magenta space around each character.
4 distinct characters facing slightly left (one per quadrant, full body standing):
- Top-left (President Trump): Playful chibi pixel caricature of an American president with iconic swept blonde hair, navy suit, extra-long bright red tie, pointing one finger assertively.
- Top-right (President Xi): Dignified chibi pixel caricature of a Chinese leader in a neat dark Zhongshan/Mao formal suit with red tie, calm composed diplomatic smile, hands clasped gently.
- Bottom-left (President Putin): Stern chibi pixel caricature of a Russian leader with short slicked pale hair, sharp squint, dark tailored suit and burgundy tie, confident straight posture.
- Bottom-right (Mayor Si Mpus): Adorable chubby orange tabby cat standing proudly on hind legs wearing a tiny miniature white Indonesian mayor suit, tiny black peci cap, and gold sash!
Strictly crisp pixel art, NO text, NO labels, NO grid lines, NO ground shadow, pure flat #FF00FF background only.
```

---

## BATCH C — 7 Latar Lokasi Baru (9:16 Vertical Portrait)
*Simpan langsung ke `public/assets/hd-pixel/<nama-file>.jpg` (tidak perlu chroma-key). Semua harus memiliki **jalan/lantai kosong di bagian bawah-tengah** agar sprite Joko & NPC bisa berdiri jelas!*

### C1. `public/assets/hd-pixel/bg-kampung-tetangga.jpg`
```text
Generate a vertical 9:16 high-craft 32-bit Indonesian pixel art game background in the exact style of "A Space for the Unbound" (Mojiken Studio).
Scene: A cozy nostalgic 90s Solo (Surakarta) Javanese neighborhood alley (gang kampung) at warm golden twilight.
Foreground: Clean level cobblestone-and-dirt village alley running horizontally across the lower-middle (empty, NO people) for characters to stand on.
Midground: Joko's modest wooden Javanese house with warm glowing porch lantern, hanging laundry line, potted bougainvillea, a wooden neighborhood ronda security post with kentongan, and neighbor houses with terracotta tiled roofs.
Background: Tall tropical trees, utility power lines, and a hand-dithered indigo-to-peach twilight sky.
Crisp 32-bit pixel art, warm nostalgic Indonesian palette. Strictly NO people, NO characters, NO text, NO UI.
```

### C2. `public/assets/hd-pixel/bg-pasar-solo.jpg`
```text
Generate a vertical 9:16 high-craft 32-bit Indonesian pixel art game background in the exact style of "A Space for the Unbound" (Mojiken Studio).
Scene: A lively traditional Solo (Surakarta) Javanese rice market and wooden rice warehouse courtyard in warm morning-to-afternoon sunlight.
Foreground: Wide clean stone-paved market courtyard running horizontally across the lower-middle (empty, NO people) bordered by burlap rice sacks and bamboo baskets.
Midground: Traditional market stalls with canvas awnings, stacked white-and-brown rice sacks inside an open timber warehouse, vintage wooden weighing scale, parked old pickup truck, and traditional Javanese market archway.
Background: Warm sunlit Indonesian sky with pixel clouds and distant tiled rooftops.
Crisp 32-bit pixel art, rich warm shading. Strictly NO people, NO characters, NO text, NO UI.
```

### C3. `public/assets/hd-pixel/bg-sekolah-desa.jpg`
```text
Generate a vertical 9:16 high-craft 32-bit Indonesian pixel art game background in the exact style of "A Space for the Unbound" (Mojiken Studio).
Scene: A charming Indonesian rural elementary school courtyard (SD Negeri desa) in Solo during bright warm morning sunlight.
Foreground: Clean level sandy-gravel schoolyard running horizontally across the lower-middle (empty, NO people) with a small bicycle parked neatly near the side fence.
Midground: Classic white-and-ochre Indonesian school building with terracotta tiled roof, wooden classroom windows, tall red-and-white Indonesian flag flying gently on a flagpole in the yard, tropical banyan tree casting dithered shade.
Background: Lush distant green hills and bright cerulean-to-gold dithered morning pixel sky with fluffy pixel clouds.
Crisp 32-bit pixel art. Strictly NO people, NO characters, NO text, NO UI.
```

### C4. `public/assets/hd-pixel/bg-kantor-pemda.jpg`
```text
Generate a vertical 9:16 high-craft 32-bit Indonesian pixel art game background in the exact style of "A Space for the Unbound" (Mojiken Studio).
Scene: The grand exterior courtyard of a Solo Regency Hall (Pendopo Bupati & Kantor Pemda Solo) at late afternoon golden hour.
Foreground: Clean wide tiled stone plaza running horizontally across the lower-middle (empty, NO people) with ornamental potted palms on the sides.
Midground: Majestic traditional Javanese Pendopo pavilion with carved teakwood pillars, warm hanging antique Javanese lamps, ceremonial red-and-white banners, and classic colonial-Javanese municipal building arches behind it.
Background: Glowing amber-violet sunset sky with dithered pixel clouds.
Crisp 32-bit pixel art. Strictly NO people, NO characters, NO text, NO UI.
```

### C5. `public/assets/hd-pixel/bg-kota-bisnis.jpg`
```text
Generate a vertical 9:16 high-craft 32-bit Indonesian pixel art game background in the exact style of "A Space for the Unbound" (Mojiken Studio).
Scene: A dramatic Jakarta business district rooftop terrace & corporate plaza at starry neon-lit night.
Foreground: Clean dark polished granite terrace floor running horizontally across the lower-middle (empty, NO people) with glass railing and glowing warm accent floor lights.
Midground: Sleek illuminated glass corporate skyscrapers, warm office window grids, distant glowing city highway light trails, and dramatic city reflections.
Background: Deep indigo-purple starry night sky with dithered moonlight clouds and subtle amber city glow on the horizon.
Crisp 32-bit pixel art, rich atmospheric contrast. Strictly NO people, NO characters, NO text, NO UI.
```

### C6. `public/assets/hd-pixel/bg-gedung-parlemen.jpg`
```text
Generate a vertical 9:16 high-craft 32-bit Indonesian pixel art game background in the exact style of "A Space for the Unbound" (Mojiken Studio).
Scene: Dramatic exterior plaza in front of the Indonesian Parliament Building (Gedung DPR with its iconic sweeping green-turquoise curved shell roof) during tense evening twilight.
Foreground: Clean wide concrete ceremonial boulevard running horizontally across the lower-middle (empty, NO people) with glowing streetlamps and TV spotlight beams illuminating the air.
Midground: Iconic sweeping twin-dome Parliament building silhouette, tall iron gates, fluttering red-and-white flags, and dramatic spotlight beams cutting through dusk mist.
Background: Stormy crimson-indigo dithered sunset sky evoking political drama and high tension.
Crisp 32-bit pixel art. Strictly NO people, NO characters, NO text, NO UI.
```

### C7. `public/assets/hd-pixel/bg-istana-merdeka.jpg`
```text
Generate a vertical 9:16 high-craft 32-bit Indonesian pixel art game background in the exact style of "A Space for the Unbound" (Mojiken Studio).
Scene: The majestic grand white neoclassical facade of Istana Merdeka (Indonesian Presidential Palace) with a sweeping red carpet leading down the front steps during an epic golden-hour sunset.
Foreground: Clean wide ceremonial red-carpeted stone forecourt running horizontally across the lower-middle (empty, NO people) lined with golden lamp posts.
Midground: Iconic tall white Corinthian pillars of Istana Merdeka, grand veranda with warm golden chandeliers glowing inside, lush manicured palace lawns, and tall red-and-white Indonesian flags flying proudly.
Background: Breathtaking epic golden-amber and royal-indigo hand-dithered sky with sunlit pixel clouds and radiant sunbeams.
Crisp 32-bit pixel art. Strictly NO people, NO characters, NO text, NO UI.
```

---

## BATCH D — 11 Cutscene Close-Up 1-on-1 (3:4 Vertical Portrait)
*Simpan langsung ke `public/assets/hd-pixel/<nama-file>.jpg`. Semuanya bergaya emosional sinematik seperti `cutscene-betrayal.jpg` (dan *A Space for the Unbound*) — **strictly NO text, NO speech bubbles**!*

### D1. `public/assets/hd-pixel/cs01-laras-senja.jpg`
```text
Vertical 3:4 emotional 32-bit pixel art 1-on-1 cutscene illustration matching "A Space for the Unbound" (Mojiken Studio) and the reference cutscene style.
Scene: Warm romantic golden-hour twilight on a Solo rice paddy embankment. Young Javanese farmer Joko (messy dark hair, linen batik-collared shirt, bamboo caping slung on his back) on the left looking warmly at Laras (sweet young Javanese woman, dark hair with jasmine clip, batik kebaya) on the right as she gently hands him a traditional brown-gold Solo batik scarf. Wind blows golden rice leaves and glowing fireflies between them against Mount Lawu and a breathtaking amber-violet dithered sky. Expressive anime-pixel faces, warm rim lighting. Strictly NO text, NO speech bubbles, NO UI.
```

### D2. `public/assets/hd-pixel/cs03-preman-pasar.jpg`
```text
Vertical 3:4 dramatic 32-bit pixel art 1-on-1 cutscene illustration matching "A Space for the Unbound".
Scene: Tense rain-soaked night confrontation outside a Solo rice warehouse. Joko stands defiantly on the left in wet work clothes with clenched fists and fiery determined eyes, facing tough tattooed market thug Bang Sura (headband, denim vest, menacing smirk) and dark shadowed thugs holding wooden clubs on the right under a flickering yellow streetlamp. Rain streaks, puddle reflections, dramatic warm-vs-cool lighting. Strictly NO text, NO UI.
```

### D3. `public/assets/hd-pixel/cs04-nikah-laras.jpg`
```text
Vertical 3:4 heartwarming 32-bit pixel art 1-on-1 cutscene illustration matching "A Space for the Unbound".
Scene: Intimate joyful Javanese village wedding night in Solo illuminated by warm hanging paper lanterns and jasmine garlands. Joko (in traditional black Javanese beskap jacket with batik cloth) and Laras (radiant in traditional Javanese kebaya with jasmine hair ornaments) smile tenderly at each other holding hands in close-up under glowing fairy lights, drifting flower petals, and starry twilight sky. Pure emotional warmth. Strictly NO text, NO UI.
```

### D4. `public/assets/hd-pixel/cs05-hadiah-dika.jpg`
```text
Vertical 3:4 inspiring 32-bit pixel art 1-on-1 cutscene illustration matching "A Space for the Unbound".
Scene: Bright warm morning sunlight at a Solo village schoolyard. Joko (wearing smart batik official/entrepreneur outfit) kneels warmly on the left placing his hand on the shoulder of 12-year-old schoolboy Dika (in crisp white-and-red SD school uniform), who is beaming with tears of joy gripping the handlebars of a shiny new red bicycle. Sunbeams, fluttering leaves, warm nostalgic glow. Strictly NO text, NO UI.
```

### D5. `public/assets/hd-pixel/cs06-deal-hendra.jpg`
```text
Vertical 3:4 neo-noir 32-bit pixel art 1-on-1 cutscene illustration matching "A Space for the Unbound".
Scene: Tense midnight secret negotiation inside a dimly lit luxury Jakarta VIP room overlooking glowing city skyscrapers. Slick oligarch Pak Hendra (gold glasses glinting, ornate batik under dark coat) leans forward across a mahogany table sliding a sealed contract and fountain pen toward Joko (whose face is half-lit by amber lamp light, conflicted and tense), while sleazy bureaucrat Pak Slamet smirks in the shadowed background. Strictly NO text, NO UI.
```

### D6. `public/assets/hd-pixel/cs07-tragedi-laras.jpg`
```text
Vertical 3:4 heartbreaking dramatic 32-bit pixel art 1-on-1 cutscene illustration matching "A Space for the Unbound".
Scene: Violent thunderstorm night outside Joko's wooden Solo village house, pouring pixel rain and flashes of pale blue lightning. Joko kneels desperately in the soaked mud in close-up foreground clutching Laras's rain-drenched Solo batik scarf tightly with trembling hands and wide devastated tear-filled eyes, while flickering lantern light spills from the broken porch behind him. Deep emotional tragedy and raw cinematic intensity. Strictly NO text, NO UI.
```

### D7. `public/assets/hd-pixel/cs08-joko-bangkit.jpg`
```text
Vertical 3:4 intense dramatic 32-bit pixel art 1-on-1 cutscene illustration matching "A Space for the Unbound".
Scene: Dramatic stormy twilight close-up of Joko transformed — wearing a dark formal coat with Laras's Solo batik scarf wrapped fiercely around his neck, wind whipping his hair and glowing orange embers swirling around him. His eyes burn with cold unstoppable resolve looking slightly upward toward a silhouetted distant capital skyline under crimson storm clouds. Strictly NO text, NO UI.
```

### D8. `public/assets/hd-pixel/cs09-skandal-kpk.jpg`
```text
Vertical 3:4 tense 32-bit pixel art 1-on-1 cutscene illustration matching "A Space for the Unbound".
Scene: Blinding white camera flashes outside a government courthouse at night. Investigative journalist Mbak Sari (short bob hair, press badge, holding up a glowing silver USB flash drive and dossier) confronts Joko in dramatic close-up amidst silhouettes of microphones, press cameras, and flashing red-and-blue siren lights in the mist behind them. Strictly NO text, NO UI.
```

### D9. `public/assets/hd-pixel/cs10-debat-nasional.jpg`
```text
Vertical 3:4 electrifying 32-bit pixel art 1-on-1 cutscene illustration matching "A Space for the Unbound".
Scene: National live TV presidential debate stage bathed in dramatic royal-blue and warm-gold spotlights. Joko (wearing crisp black formal suit, red tie, and black Indonesian Peci cap) leans confidently over a glowing podium delivering a passionate fiery speech with one hand raised, while silhouetted audience cheering and dazzling TV studio light beams fill the grand background. Strictly NO text, NO UI.
```

### D10. `public/assets/hd-pixel/cs11-kudeta-malam.jpg`
```text
Vertical 3:4 high-stakes 32-bit pixel art 1-on-1 cutscene illustration matching "A Space for the Unbound".
Scene: Midnight political coup inside a shadowed grand palace corridor during a lightning storm. Senior party leader Bu Retno (regal crimson kebaya, cold piercing gaze) stands dramatically on the right surrounded by shadowed political figures, confronting Joko on the left as rain streaks down tall arched windows showing thousands of glowing tiny crowd torches and student banners gathering outside the palace gates. Strictly NO text, NO UI.
```

### D11. `public/assets/hd-pixel/cs12-ending-epic.jpg`
```text
Vertical 3:4 breathtaking poetic 32-bit pixel art 1-on-1 cutscene illustration directly inspired by the cosmic starry sky ending of "A Space for the Unbound" (Mojiken Studio).
Scene: Surreal awe-inspiring twilight where the golden Solo rice fields meet a vast swirling indigo starry cosmos with floating golden rice stalks and luminous drifting petals. Joko stands in heroic silhouette-lit three-quarter close-up looking up into the glowing horizon with peaceful triumphant eyes as warm golden light illuminates his face and billowing clothes. Strictly NO text, NO UI.
```

---

## BATCH E — 1 Sheet 8 Ikon Benda Penting ("Pusaka & Bukti", 4×2 Grid, 16:9)
*Simpan ke `raw-assets/items-pusaka-sheet.png`.*

### E1. `raw-assets/items-pusaka-sheet.png`
```text
Generate a 16:9 landscape crisp 4x2 grid of 8 distinct 32-bit pixel art inventory item icons matching "A Space for the Unbound" warm indie pixel art style on a 100% pure flat solid bright MAGENTA chroma-key background (#FF00FF) with ZERO grid lines, ZERO text, ZERO drop shadows, and generous empty magenta space around each icon.
Top row (left to right):
1. Folded traditional brown-and-gold Solo batik scarf (Selendang Batik)
2. Weathered brown leather pocket notebook tied with string (Buku Catatan Bapak)
3. Rolled official cream land deed certificate tied with a crimson ribbon (Sertifikat Sawah)
4. Cute red cat collar with a shiny golden bell (Kalung Si Mpus)
Bottom row (left to right):
5. Sleek silver-and-blue USB flash drive with tiny glowing LED (Flashdisk Bukti KPK)
6. Shiny vintage red bicycle bell and small framed trophy photo (Kenangan Dika)
7. Rugged bronze-and-black street gang emblem badge with lightning motif (Lencana Bang Sura)
8. Gleaming golden Garuda emblem lapel pin (Pin Garuda Istana)
Strictly crisp pixel art with dark purplish-brown outlines, NO text, NO labels, pure flat #FF00FF background only.
```
