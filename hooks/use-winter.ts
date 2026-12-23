"use client";

import { useSyncExternalStore } from "react";
import { isWinterSeason } from "@/lib/season";

const subscribe = () => () => {};

/**
 * Qishki bezak hozir yoqilganmi. Sana brauzerda tekshiriladi (sahifa keshlangan bo'lsa ham
 * 16-yanvardan keyin bezak o'zi yo'qoladi). Serverda false - gidratsiyadan keyin paydo bo'ladi.
 */
export function useWinter(): boolean {
    return useSyncExternalStore(subscribe, () => isWinterSeason(), () => false);
}
