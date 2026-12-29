export type XonaTuri = "dars" | "imtihon";

export type XonaHolat =
  | "yaratildi"
  | "kutilmoqda"
  | "faol"
  | "yakunlandi"
  | "yozuv_tayyor"
  | "muddati_otdi";

export type FoydalanuvchiRoli = "oqituvchi" | "oquvchi";

export type OqituvchiRoli = "oqituvchi" | "admin";

export type IshtirokchiHolat =
  | "kutishda"
  | "qabul_qilindi"
  | "chiqdi"
  | "rad_etildi"
  | "chiqarildi";

export type HodisaTuri =
  | "kamera_ochdi"
  | "ekran_ochdi"
  | "oyna_almashdi"
  | "internet_uzildi"
  | "chiqarildi";

export type YozuvHolat = "yuklanmoqda" | "tayyor" | "muddati_otdi" | "xato";

export interface Oqituvchi {
  id: string;
  auth_user_id: string | null;
  ism: string;
  email: string | null;
  telefon: string | null;
  rol: OqituvchiRoli;
  faol: boolean;
  yaratilgan_vaqt: string;
}

export interface Xona {
  id: string;
  nomi: string;
  turi: XonaTuri;
  kod: string;
  holat: XonaHolat;
  oqituvchi_id?: string | null;
  yaratilgan_vaqt: string;
  yakunlangan_vaqt?: string | null;
}

export interface Ishtirokchi {
  id: string;
  xona_id: string;
  ism: string;
  livekit_identity: string | null;
  rozilik_berdi: boolean;
  rozilik_vaqti?: string | null;
  holat: IshtirokchiHolat;
  qurilma_turi: "noutbuk" | "telefon";
  kirgan_vaqt: string;
  chiqqan_vaqt: string | null;
}

export interface Hodisa {
  id: string;
  xona_id: string;
  ishtirokchi_id: string | null;
  ishtirokchi_ismi: string;
  turi: HodisaTuri;
  tafsilot: string | null;
  yaratilgan_vaqt: string;
}

export interface Yozuv {
  id: string;
  xona_id: string;
  fayl_kaliti: string;
  fayl_nomi: string;
  hajm_bayt: number;
  davomiylik_soniya: number;
  mime_turi: string;
  holat: YozuvHolat;
  yaratilgan_vaqt: string;
  muddati_tugash_vaqti: string;
}

export interface YozuvXonaBilan extends Yozuv {
  xona_nomi: string;
  xona_kodi: string;
  xona_turi: XonaTuri;
  hodisalar_soni: number;
}

export interface LiveKitMetadata {
  rol: FoydalanuvchiRoli;
  ism: string;
}

export interface AdminStatistika {
  haftalikSessiyalar: number;
  haftalikDarslar: number;
  haftalikImtihonlar: number;
  jamiOqituvchilar: number;
  faolOqituvchilar: number;
  bloklanganOqituvchilar: number;
  saqlanganVideolar: number;
  videolarHajmiBayt: number;
  r2Ulangan: boolean;
  manba: "supabase" | "sinov";
}
