import type { ActorSpriteId, CareerTrack, CutsceneId, HeroPose, LocationId } from '../story/types';

export const V5_FILES = [
  'joko-petani-idle-v4.png',
  'joko-petani-concerned.png',
  'joko-pengusaha-blush.png',
  'joko-pengusaha-document.png',
  'joko-pengusaha-concerned.png',
  'joko-pengusaha-phone.png',
  'joko-pengusaha-angry.png',
  'joko-duka-selendang.png',
  'joko-presiden-angry.png',
  'joko-presiden-blush.png',
  'joko-presiden-document.png',
  'joko-presiden-diplomacy.png',
  'npc-darmi-rekaman.png',
  'npc-darmi-tegas.png',
  'npc-darmi-buku.png',
  'npc-darmo-menyesal.png',
  'npc-sura-terluka.png',
  'npc-dika-kecewa.png',
  'npc-sari-verifikasi.png',
  'npc-raka-dialog.png',
  'npc-ratih-pendamping.png',
  'npc-retno-ultimatum.png',
  'npc-jago-attack.png',
  'npc-raka.png',
  'npc-karto-berpikir.png',
  'npc-laras-walk.png',
  'npc-retno-walk.png',
  'npc-darmi-walk.png',
  'npc-hendra-kontrak.png',
  'npc-slamet-defensif.png',
  'bg-kantor-panggilan.jpg',
  'bg-redaksi-sari.jpg',
  'bg-teras-laras-malam.jpg',
  'bg-pasar-solo-malam.jpg',
  'bg-penggilingan-pagi.jpg',
  'bg-studio-debat.jpg',
  'bg-posko-pagi.jpg',
  'bg-teras-laras-senja.jpg',
  'bg-pos-ronda.jpg',
  'bg-alun-alun-lilin.jpg',
  'cs07-tragedi-laras.jpg',
  'cs08-joko-bangkit.jpg',
  'cs25-rapat-kios.jpg',
  'cs07c-laras-pulang.jpg',
  'cs15b-buku-kas.jpg',
  'cs05b-sepeda-koperasi.jpg',
  'cs13b-dialog-koperasi.jpg',
  'cs08c-sumpah-warga.jpg',
  'cs26-keluarga-saksi.jpg',
  'cs27-dua-tawaran.jpg',
  'prop-sepeda-rantai.png',
  'prop-sepeda-baru.png',
  'prop-karcis-timbang.png',
  'prop-mikrofon.png',
  'joko-pejabat-document-v4.png',
  'joko-pejabat-phone-v4.png',
  'joko-pejabat-concerned-v4.png',
  'joko-pejabat-angry-v4.png',
  'cs05-hadiah-dika.jpg',
  'cs13-demo-mahasiswa.jpg',
  'cs07b-laras-selamat.jpg',
  'cs08b-sumpah-revisi.jpg',
  'cs14-sidang-dpr.jpg',
  'cs15-penyidik-kpk.jpg',
  'cs24-debat.jpg',
  'cs18-pelantikan.jpg',
  'ending-03.jpg',
  'ending-07.jpg',
  'ending-13.jpg',
  'ending-22.jpg',
  'ending-25.jpg',
  'ending-26.jpg',
] as const;
type FileName = typeof V5_FILES[number];

export const MARKET_ATTACK = 'act1_s4_preman_pasar:left';

export function heroFile(career: CareerTrack, pose: HeroPose, section: number, card: string, scar: boolean): FileName | undefined {
  if (card === 'duka_laras') return 'joko-duka-selendang.png';
  if (career === 'petani') {
    if (pose === 'concerned') return 'joko-petani-concerned.png';
    if (pose === 'idle' && section !== 1) return 'joko-petani-idle-v4.png';
  }
  if (career === 'pejabat' && !scar &&
      (pose === 'document' || pose === 'phone' || pose === 'concerned' || pose === 'angry')) {
    return `joko-pejabat-${pose}-v4.png`;
  }
  if (career === 'pengusaha') {
    if (card === 'usaha_modal' && pose === 'concerned') return 'joko-pengusaha-document.png';
    if (pose === 'blush' || pose === 'document' || pose === 'concerned' || pose === 'phone' || pose === 'angry') {
      return `joko-pengusaha-${pose}.png`;
    }
  }
  if (career === 'presiden' &&
      (pose === 'angry' || pose === 'blush' || pose === 'document' || pose === 'diplomacy')) {
    return `joko-presiden-${pose}.png`;
  }
}

export function npcFile(sprite: ActorSpriteId, section: number, card: string, history: string[]): FileName | undefined {
  switch (sprite) {
    case 'darmi':
      if (card === 'krisis_kas' || card === 'usaha_gilingan' || section === 27) return 'npc-darmi-buku.png';
      if (card === 'duka_dendam' || section === 9 ||
          (section === 17 && !history.includes('act3_s17_darmi_lupa_daratan:left'))) return 'npc-darmi-tegas.png';
      if (section === 4) return history.includes(MARKET_ATTACK) ? 'npc-darmi-rekaman.png' : 'npc-darmi-tegas.png';
      break;
    case 'darmo':
      if ([6, 20, 34].includes(section) || card === 'usaha_anggota') return 'npc-darmo-menyesal.png';
      break;
    case 'jago_attack': return 'npc-jago-attack.png';
    case 'jago': if (section === 8) return 'npc-sura-terluka.png'; break;
    case 'dika':
      if (section === 14 && history.includes('act3_s14_dika_sepeda_panggung:right')) return 'npc-dika-kecewa.png';
      break;
    case 'sari': if (section >= 19 || card === 'duka_saksi') return 'npc-sari-verifikasi.png'; break;
    case 'raka':
      return section === 15 && !history.includes('act3_s15_raka_mahasiswa:left') ? 'npc-raka.png' : 'npc-raka-dialog.png';
    case 'ratih': if (section >= 21 || card === 'krisis_mandat') return 'npc-ratih-pendamping.png'; break;
    case 'retno': if (section === 33) return 'npc-retno-ultimatum.png'; break;
    case 'karto': case 'karto_solo': if (section === 16) return 'npc-karto-berpikir.png'; break;
    case 'hendra': if ([5, 9, 18].includes(section) || card === 'usaha_modal') return 'npc-hendra-kontrak.png'; break;
    case 'slamet': if (section === 20 || section === 25) return 'npc-slamet-defensif.png'; break;
  }
}

export function backgroundFor(loc: LocationId, section: number, card: string): { file: FileName; label?: string } | undefined {
  if (loc === 'kantor_panggilan') return { file: 'bg-kantor-panggilan.jpg' };
  if (loc === 'studio_debat') return { file: 'bg-studio-debat.jpg' };
  if (loc === 'kota_bisnis' && section === 19) return { file: 'bg-redaksi-sari.jpg', label: 'KANTOR REDAKSI' };
  if (loc === 'kampung_tetangga') {
    if (section === 8 || section === 21) return { file: 'bg-teras-laras-malam.jpg', label: 'TERAS RUMAH LARAS' };
    if (section === 12 || section === 35) return { file: 'bg-teras-laras-senja.jpg', label: 'TERAS RUMAH LARAS' };
    if (section === 17) return { file: 'bg-pos-ronda.jpg', label: 'POS RONDA' };
  }
  if (loc === 'alun_alun_demo' && section === 22) return { file: 'bg-alun-alun-lilin.jpg', label: 'ALUN-ALUN SOLO' };
  if (loc === 'posko_warga' && card === 'act5_s27_boomerang_dika_atau_darmi') return { file: 'bg-posko-pagi.jpg' };
  if (card === 'duka_dendam') return { file: 'bg-pasar-solo-malam.jpg' };
  if (card === 'usaha_gilingan') return { file: 'bg-penggilingan-pagi.jpg', label: 'PENGGILINGAN PADI' };
}

const civilian: Partial<Record<CutsceneId, FileName>> = {
  cs05_hadiah_dika: 'cs05b-sepeda-koperasi.jpg',
  cs13_demo_mahasiswa: 'cs13b-dialog-koperasi.jpg',
  cs07b_laras_selamat: 'cs07c-laras-pulang.jpg',
  cs08b_sumpah_rakyat: 'cs08c-sumpah-warga.jpg',
};
const peaceful: Partial<Record<CutsceneId, FileName>> = {
  cs05_hadiah_dika: 'cs05-hadiah-dika.jpg',
  cs13_demo_mahasiswa: 'cs13-demo-mahasiswa.jpg',
  cs07b_laras_selamat: 'cs07b-laras-selamat.jpg',
  cs08b_sumpah_rakyat: 'cs08b-sumpah-revisi.jpg',
  cs14_sidang_dpr: 'cs14-sidang-dpr.jpg',
  cs15_penyidik_kpk: 'cs15-penyidik-kpk.jpg',
  cs24_debat: 'cs24-debat.jpg',
  cs18_pelantikan: 'cs18-pelantikan.jpg',
};

export function portraitFor(id: CutsceneId, career: CareerTrack, scar: boolean): FileName | undefined {
  if (career === 'pengusaha' && civilian[id]) return civilian[id];
  return scar ? undefined : peaceful[id];
}
