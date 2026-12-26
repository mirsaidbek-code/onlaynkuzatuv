export type XonaTuri = "dars" | "imtihon";

export type XonaHolat =
  | "yaratildi"
  | "kutilmoqda"
  | "faol"
  | "yakunlandi"
  | "yozuv_tayyor"
  | "muddati_otdi";

export type FoydalanuvchiRoli = "oqituvchi" | "oquvchi";

export interface Xona {
  id: string;
  nomi: string;
  turi: XonaTuri;
  kod: string;
  holat: XonaHolat;
  yaratilgan_vaqt: string;
}

export interface LiveKitMetadata {
  rol: FoydalanuvchiRoli;
  ism: string;
}
