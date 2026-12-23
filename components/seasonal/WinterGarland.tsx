"use client";

import { useEffect, useState } from "react";

// Chiroqlar ranglari: qizil, oltin (sayt aksenti), yashil, havorang
const COLORS = ["#ff4d4f", "#f5b13d", "#34d399", "#60a5fa"];
const PER_SWAG = 4;

/**
 * Header ostida osilib turadigan Yangi yil gulchambari (milt-milt qiluvchi chiroqlar).
 * Ekran kengligiga qarab chiroqlar soni moslashadi; bosishlarga xalaqit bermaydi.
 */
export function WinterGarland() {
    const [swags, setSwags] = useState(6);

    useEffect(() => {
        const update = () => setSwags(window.innerWidth < 640 ? 3 : window.innerWidth < 1024 ? 5 : 7);
        update();
        window.addEventListener("resize", update);
        return () => window.removeEventListener("resize", update);
    }, []);

    const sag = 14; // px, egilish chuqurligi
    const bulbs = swags * PER_SWAG;
    const wire = Array.from({ length: swags }, (_, k) => {
        const x0 = (k / swags) * 1000;
        const x1 = ((k + 1) / swags) * 1000;
        return `M${x0} 2 Q${(x0 + x1) / 2} ${2 + sag * 2} ${x1} 2`;
    }).join(" ");

    return (
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-full h-10 overflow-visible">
            <svg className="absolute inset-x-0 top-0 h-9 w-full" viewBox={`0 0 1000 ${sag * 2 + 6}`} preserveAspectRatio="none">
                <path d={wire} fill="none" stroke="rgb(30 41 59 / 0.55)" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
            </svg>
            {Array.from({ length: bulbs }, (_, i) => {
                const t = ((i % PER_SWAG) + 0.5) / PER_SWAG; // swag ichidagi joyi (0..1)
                const y = 2 + 4 * sag * t * (1 - t);
                const color = COLORS[i % COLORS.length];
                return (
                    <span
                        key={i}
                        className="winter-bulb absolute block"
                        style={{
                            left: `${((i + 0.5) / bulbs) * 100}%`,
                            top: `${(y / (sag * 2 + 6)) * 36}px`,
                            ["--bulb" as string]: color,
                            animationDelay: `${(i * 0.37) % 2.4}s`,
                        }}
                    />
                );
            })}
        </div>
    );
}
