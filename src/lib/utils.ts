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
  return new Intl.DateTimeFormat("uz-UZ", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Tashkent",
  }).format(sana);
}
