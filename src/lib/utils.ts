import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function xonaKodiYarat(): string {
  const belgilar = "abcdefghjkmnpqrstuvwxyz23456789";
  const qism = (uzunlik: number) =>
    Array.from({ length: uzunlik }, () =>
      belgilar[Math.floor(Math.random() * belgilar.length)]
    ).join("");
  return `${qism(3)}-${qism(4)}`;
}

export function vaqtFormatla(iso: string): string {
  const sana = new Date(iso);
  if (Number.isNaN(sana.getTime())) return "";
  // UTC+5 (Toshkent vaqti) bo'yicha server va brauzerda bir xil natija beradi
  const toshkent = new Date(sana.getTime() + 5 * 60 * 60 * 1000);
  const pad = (n: number) => String(n).padStart(2, "0");
  const kun = pad(toshkent.getUTCDate());
  const oy = pad(toshkent.getUTCMonth() + 1);
  const yil = toshkent.getUTCFullYear();
  const soat = pad(toshkent.getUTCHours());
  const daqiqa = pad(toshkent.getUTCMinutes());
  return `${kun}.${oy}.${yil}, ${soat}:${daqiqa}`;
}
