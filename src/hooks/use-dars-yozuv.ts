"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { xatoniQaydEt } from "@/lib/monitoring";
import type { YozuvXonaBilan } from "@/lib/types";

export type YozuvJarayonHolati =
  | "kutishda"
  | "yozmoqda"
  | "yuklanmoqda"
  | "saqlandi"
  | "xato";

function engYaxshiMimeTuri(): string {
  if (typeof window === "undefined" || typeof MediaRecorder === "undefined") {
    return "video/webm";
  }
  const nomzodlar = [
    "video/webm;codecs=vp9,opus",
    "video/webm;codecs=vp8,opus",
    "video/webm",
  ];
  for (const mime of nomzodlar) {
    if (MediaRecorder.isTypeSupported(mime)) {
      return mime;
    }
  }
  return "video/webm";
}

export function useDarsYozuv(xonaKod: string) {
  const [holat, setHolat] = useState<YozuvJarayonHolati>("kutishda");
  const [yozuvSoniya, setYozuvSoniya] = useState(0);
  const [xato, setXato] = useState<string | null>(null);
  const [saqlanganYozuv, setSaqlanganYozuv] = useState<YozuvXonaBilan | null>(
    null
  );
  const [zaxiraFaylUrl, setZaxiraFaylUrl] = useState<string | null>(null);

  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const boshlanganVaqtRef = useRef<number>(0);
  const oxirgiBlobRef = useRef<{ blob: Blob; davomiylik: number } | null>(null);

  // Yozuv taymeri
  useEffect(() => {
    if (holat !== "yozmoqda") return;
    const timer = setInterval(() => {
      setYozuvSoniya((s) => s + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [holat]);

  // Zaxira blob URL tozalash
  useEffect(() => {
    return () => {
      if (zaxiraFaylUrl) {
        URL.revokeObjectURL(zaxiraFaylUrl);
      }
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, [zaxiraFaylUrl]);

  const r2GaYuklash = useCallback(
    async (blob: Blob, davomiylik: number): Promise<boolean> => {
      setHolat("yuklanmoqda");
      setXato(null);
      const asosiyMime = (blob.type || "video/webm").split(";")[0];

      try {
        // 1. Cloudflare R2 presigned upload URL olish
        const urlJavob = await fetch("/api/yozuvlar/upload-url", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            xonaKod,
            contentType: asosiyMime,
          }),
        });

        const urlData = (await urlJavob.json()) as {
          uploadUrl?: string;
          faylKaliti?: string;
          faylNomi?: string;
          contentType?: string;
          xato?: string;
        };

        if (!urlJavob.ok || !urlData.uploadUrl || !urlData.faylKaliti || !urlData.faylNomi) {
          throw new Error(
            urlData.xato ?? "Video yuklash havolasini olib bo'lmadi."
          );
        }

        // 2. Videoni to'g'ridan-to'g'ri R2'ga PUT qilish
        const yuklashJavob = await fetch(urlData.uploadUrl, {
          method: "PUT",
          headers: {
            "Content-Type": urlData.contentType ?? asosiyMime,
          },
          body: blob,
        });

        if (!yuklashJavob.ok) {
          throw new Error(
            `Cloudflare R2 yuklash xatosi (${yuklashJavob.status}). CORS va R2 ruxsatlarini tekshiring.`
          );
        }

        // 3. Yozuv metama'lumotini Supabase yozuvlar jadvaliga 30 kunlik muddat bilan saqlash
        const saqlashJavob = await fetch("/api/yozuvlar", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            xonaKod,
            faylKaliti: urlData.faylKaliti,
            faylNomi: urlData.faylNomi,
            hajmBayt: blob.size,
            davomiylikSoniya: davomiylik,
            mimeTuri: urlData.contentType ?? asosiyMime,
          }),
        });

        const saqlashData = (await saqlashJavob.json()) as {
          yozuv?: YozuvXonaBilan;
          xato?: string;
        };

        if (!saqlashJavob.ok || !saqlashData.yozuv) {
          throw new Error(
            saqlashData.xato ?? "Yozuv bazaga saqlanmadi."
          );
        }

        setSaqlanganYozuv(saqlashData.yozuv);
        setHolat("saqlandi");
        oxirgiBlobRef.current = null;
        return true;
      } catch (err) {
        const xabar =
          err instanceof Error
            ? err.message
            : "Videoni yuklashda kutilmagan xato yuz berdi.";
        xatoniQaydEt({
          manba: "video_yuklash",
          xabar,
          xonaKod,
          tafsilot: { hajmBayt: blob.size, davomiylik },
        });
        setXato(xabar);
        setHolat("xato");
        return false;
      }
    },
    [xonaKod]
  );

  const yozuvniBoshlash = useCallback(async () => {
    setXato(null);
    setSaqlanganYozuv(null);

    if (
      typeof navigator === "undefined" ||
      !navigator.mediaDevices?.getDisplayMedia ||
      typeof MediaRecorder === "undefined"
    ) {
      setXato(
        "Bu brauzerda video yozish (MediaRecorder) qo'llab-quvvatlanmaydi. Chrome yoki Edge dan foydalaning."
      );
      setHolat("xato");
      return;
    }

    try {
      const displayOptions = {
        video: {
          frameRate: { ideal: 15, max: 20 },
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
        audio: true,
        preferCurrentTab: true,
      } as DisplayMediaStreamOptions;

      const stream = await navigator.mediaDevices.getDisplayMedia(displayOptions);
      streamRef.current = stream;
      chunksRef.current = [];
      boshlanganVaqtRef.current = Date.now();
      setYozuvSoniya(0);

      const mimeType = engYaxshiMimeTuri();
      const recorder = new MediaRecorder(stream, {
        mimeType,
        videoBitsPerSecond: 1_200_000,
      });
      recorderRef.current = recorder;

      recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      recorder.onstop = () => {
        const davomiylik = Math.max(
          1,
          Math.round((Date.now() - boshlanganVaqtRef.current) / 1000)
        );
        const yakuniyBlob = new Blob(chunksRef.current, {
          type: mimeType.split(";")[0],
        });

        if (streamRef.current) {
          streamRef.current.getTracks().forEach((t) => t.stop());
          streamRef.current = null;
        }
        recorderRef.current = null;

        if (yakuniyBlob.size === 0) {
          setXato("Yozuv bo'sh chiqdi. Qayta urinib ko'ring.");
          setHolat("xato");
          return;
        }

        // Mahalliy zaxira nusxa (R2 xato bersa ham video yo'qolmaydi)
        setZaxiraFaylUrl((eski) => {
          if (eski) URL.revokeObjectURL(eski);
          return URL.createObjectURL(yakuniyBlob);
        });
        oxirgiBlobRef.current = { blob: yakuniyBlob, davomiylik };

        void r2GaYuklash(yakuniyBlob, davomiylik);
      };

      // Brauzerning o'zidan "Ulashishni to'xtatish" bosilsa
      const videoTrack = stream.getVideoTracks()[0];
      if (videoTrack) {
        videoTrack.onended = () => {
          if (recorderRef.current && recorderRef.current.state !== "inactive") {
            recorderRef.current.stop();
          }
        };
      }

      // DECISIONS.md: har 5 soniyada bo'laklab (timeslice) yig'ib borish
      recorder.start(5000);
      setHolat("yozmoqda");
    } catch (err) {
      const domErr = err as { name?: string };
      if (domErr?.name === "NotAllowedError") {
        setXato(
          "Ekran yozishga ruxsat berilmadi. Yozuvni boshlash uchun joriy dars oynasini tanlang."
        );
      } else {
        xatoniQaydEt({
          manba: "video_yozuv",
          xabar: err instanceof Error ? err.message : "MediaRecorder xatosi",
          xonaKod,
          tafsilot: { errorName: domErr?.name ?? "unknown" },
        });
        setXato("Video yozuvni boshlab bo'lmadi. Qayta urinib ko'ring.");
      }
      setHolat("xato");
    }
  }, [r2GaYuklash]);

  const yozuvniToxtatish = useCallback(() => {
    if (recorderRef.current && recorderRef.current.state !== "inactive") {
      recorderRef.current.stop();
    }
  }, []);

  const qaytaYuklash = useCallback(async () => {
    if (!oxirgiBlobRef.current) return;
    await r2GaYuklash(
      oxirgiBlobRef.current.blob,
      oxirgiBlobRef.current.davomiylik
    );
  }, [r2GaYuklash]);

  return {
    holat,
    yozuvSoniya,
    xato,
    saqlanganYozuv,
    zaxiraFaylUrl,
    qaytaYuklashMumkin: Boolean(oxirgiBlobRef.current),
    yozuvniBoshlash,
    yozuvniToxtatish,
    qaytaYuklash,
  };
}
