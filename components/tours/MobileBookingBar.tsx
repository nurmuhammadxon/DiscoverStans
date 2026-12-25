"use client";

import { useEffect, useState } from "react";

declare global {
    interface Window {
        Tawk_API?: { hideWidget?: () => void; showWidget?: () => void };
    }
}

interface MobileBookingBarProps {
    /** Eng arzon narx (narx turlari bo'lsa - ularning eng kichigi) */
    priceFrom: number;
    currency: string;
    targetId: string;
    labels: { from: string; per_person: string; book_now: string };
}

/**
 * Telefonda (lg dan kichik) ekran pastida doim turadigan "From $80 · Book now" paneli.
 * Bron formasi ekranda ko'ringanda panel va tawk.to chat tugmasi yashiriladi,
 * shunda ular formadagi jami narxni yopmaydi.
 */
export function MobileBookingBar({ priceFrom, currency, targetId, labels }: MobileBookingBarProps) {
    const [formVisible, setFormVisible] = useState(false);

    useEffect(() => {
        const target = document.getElementById(targetId);
        if (!target) return;
        const mobile = window.matchMedia("(max-width: 1023px)");
        const observer = new IntersectionObserver(
            ([entry]) => {
                const visible = entry.isIntersecting;
                setFormVisible(visible);
                if (!mobile.matches) return;
                if (visible) window.Tawk_API?.hideWidget?.();
                else window.Tawk_API?.showWidget?.();
            },
            { rootMargin: "0px 0px -15% 0px" },
        );
        observer.observe(target);
        return () => {
            observer.disconnect();
            window.Tawk_API?.showWidget?.();
        };
    }, [targetId]);

    function scrollToForm() {
        const target = document.getElementById(targetId);
        if (!target) return;
        target.scrollIntoView({ behavior: "smooth", block: "start" });
    }

    const price = Number.isFinite(priceFrom) ? priceFrom.toFixed(0) : "";

    return (
        <div
            className={`lg:hidden fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/95 backdrop-blur supports-backdrop-filter:bg-background/80 px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-[0_-4px_16px_rgba(0,0,0,0.08)] transition-transform duration-300 ${
                formVisible ? "translate-y-full" : "translate-y-0"
            }`}
            aria-hidden={formVisible}
        >
            <div className="mx-auto flex max-w-xl items-center justify-between gap-3">
                <div className="leading-tight">
                    <span className="text-xs text-muted-foreground">{labels.from} </span>
                    <span className="text-lg font-bold text-primary">
                        ${price} <span className="text-xs font-medium">{currency}</span>
                    </span>
                    <span className="block text-xs text-muted-foreground">{labels.per_person}</span>
                </div>
                <button
                    type="button"
                    onClick={scrollToForm}
                    tabIndex={formVisible ? -1 : 0}
                    className="rounded-full bg-accent px-6 py-3 text-sm font-bold text-accent-foreground shadow-md active:scale-95 transition-transform"
                >
                    {labels.book_now}
                </button>
            </div>
        </div>
    );
}
