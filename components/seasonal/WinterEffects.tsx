"use client";

import { useWinter } from "@/hooks/use-winter";
import { Snowfall } from "./Snowfall";

/** Sayt bo'ylab qishki effektlar (faqat mavsumda). */
export function WinterEffects() {
    const winter = useWinter();
    return winter ? <Snowfall /> : null;
}
