"use client";

import { useEffect, useRef, useState } from "react";
import { Snowflake } from "lucide-react";
import { useT } from "next-i18next/client";
import { SNOW_PREF_KEY } from "@/lib/season";
import { cn } from "@/lib/utils";

type Flake = { x: number; y: number; r: number; vy: number; vx: number; phase: number; alpha: number };

/**
 * Butun sahifa ustida yengil qor yog'ishi (canvas). Bosishlarga xalaqit bermaydi,
 * yashirin tabda to'xtaydi, "kamroq animatsiya" sozlamasini hurmat qiladi va
 * pastki chapdagi tugma bilan o'chirib qo'yish mumkin (tanlov brauzerda eslab qolinadi).
 */
export function Snowfall() {
    const { t } = useT("common");
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [enabled, setEnabled] = useState<boolean | null>(null);

    useEffect(() => {
        let off = false;
        try {
            off = localStorage.getItem(SNOW_PREF_KEY) === "1";
        } catch {}
        const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        // eslint-disable-next-line react-hooks/set-state-in-effect -- brauzer sozlamalarini faqat mount'dan keyin o'qish mumkin
        setEnabled(!off && !reduced);
    }, []);

    useEffect(() => {
        if (!enabled) return;
        const canvas = canvasRef.current;
        const ctx = canvas?.getContext("2d");
        if (!canvas || !ctx) return;

        let width = 0;
        let height = 0;
        let flakes: Flake[] = [];
        let raf = 0;
        let last = performance.now();

        const makeFlake = (anywhere: boolean): Flake => {
            const r = Math.random() < 0.15 ? 2.6 + Math.random() * 1.6 : 0.8 + Math.random() * 1.8;
            return {
                x: Math.random() * width,
                y: anywhere ? Math.random() * height : -10 - Math.random() * 40,
                r,
                vy: 18 + r * 14 + Math.random() * 10,
                vx: -6 + Math.random() * 12,
                phase: Math.random() * Math.PI * 2,
                alpha: 0.55 + Math.random() * 0.4,
            };
        };

        const resize = () => {
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            width = window.innerWidth;
            height = window.innerHeight;
            canvas.width = Math.round(width * dpr);
            canvas.height = Math.round(height * dpr);
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            // Ekran kengligiga qarab: telefonda ~45, katta ekranda ~130 ta
            const target = Math.round(Math.min(130, Math.max(45, width / 12)));
            flakes = Array.from({ length: target }, () => makeFlake(true));
        };

        const draw = (now: number) => {
            const dt = Math.min((now - last) / 1000, 0.05);
            last = now;
            ctx.clearRect(0, 0, width, height);
            ctx.fillStyle = "#fff";
            for (const f of flakes) {
                f.phase += dt * 1.3;
                f.y += f.vy * dt;
                f.x += (f.vx + Math.sin(f.phase) * 14) * dt;
                if (f.y > height + 10 || f.x < -20 || f.x > width + 20) Object.assign(f, makeFlake(false));
                ctx.globalAlpha = f.alpha;
                ctx.beginPath();
                ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
                ctx.fill();
            }
            ctx.globalAlpha = 1;
            raf = requestAnimationFrame(draw);
        };

        const onVisibility = () => {
            cancelAnimationFrame(raf);
            if (!document.hidden) {
                last = performance.now();
                raf = requestAnimationFrame(draw);
            }
        };

        resize();
        raf = requestAnimationFrame(draw);
        window.addEventListener("resize", resize);
        document.addEventListener("visibilitychange", onVisibility);
        return () => {
            cancelAnimationFrame(raf);
            window.removeEventListener("resize", resize);
            document.removeEventListener("visibilitychange", onVisibility);
            ctx.clearRect(0, 0, width, height);
        };
    }, [enabled]);

    function toggle() {
        const next = !enabled;
        setEnabled(next);
        try {
            if (next) localStorage.removeItem(SNOW_PREF_KEY);
            else localStorage.setItem(SNOW_PREF_KEY, "1");
        } catch {}
    }

    if (enabled === null) return null;

    return (
        <>
            {enabled && (
                <canvas
                    ref={canvasRef}
                    aria-hidden="true"
                    className="pointer-events-none fixed inset-0 z-40 h-full w-full"
                />
            )}
            <button
                type="button"
                onClick={toggle}
                aria-pressed={enabled}
                aria-label={enabled ? t("winter.snow_off") : t("winter.snow_on")}
                title={enabled ? t("winter.snow_off") : t("winter.snow_on")}
                className={cn(
                    "fixed bottom-25 left-7 z-40 h-10 w-10 rounded-full hidden sm:flex items-center justify-center",
                    "bg-white/80 backdrop-blur-md shadow-lg ring-1 ring-black/5 transition-all hover:scale-105",
                    enabled ? "text-sky-500" : "text-muted-foreground"
                )}
            >
                <Snowflake className={cn("h-5 w-5", enabled && "animate-[spin_8s_linear_infinite]")} />
            </button>
        </>
    );
}
