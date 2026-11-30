"use client";

import { useRef, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { useT } from "next-i18next/client";
import { ChevronLeft, ChevronRight, ArrowUpRight } from "lucide-react";
import { localizedHref } from "@/lib/utils";
import { TourCard } from "@/components/tours/TourCard";
import { SectionHeading } from "@/components/shared/section-heading";
import type { Tour } from "@/types";
import { Button } from "../ui/button";

export function PopularTours({ tours }: { tours: Tour[] }) {
    const { t } = useT("home");
    const params = useParams<{ lng: string }>();
    const lng = params.lng ?? "en";
    const scrollerRef = useRef<HTMLDivElement>(null);

    const isDragging = useRef(false);
    const wasDragged = useRef(false);
    const startX = useRef(0);
    const startScrollLeft = useRef(0);
    const [isMouseDown, setIsMouseDown] = useState(false);

    function scroll(direction: "left" | "right") {
        const el = scrollerRef.current;
        if (!el) return;
        const amount = el.clientWidth * 0.8;
        el.scrollBy({ left: direction === "left" ? -amount : amount, behavior: "smooth" });
    }

    function onMouseDown(e: React.MouseEvent) {
        const el = scrollerRef.current;
        if (!el) return;
        isDragging.current = true;
        wasDragged.current = false;
        setIsMouseDown(true);
        startX.current = e.pageX - el.offsetLeft;
        startScrollLeft.current = el.scrollLeft;
    }

    function endDrag() {
        isDragging.current = false;
        setIsMouseDown(false);
    }

    function onMouseMove(e: React.MouseEvent) {
        const el = scrollerRef.current;
        if (!el || !isDragging.current) return;
        e.preventDefault();
        const x = e.pageX - el.offsetLeft;
        const walk = x - startX.current;
        if (Math.abs(walk) > 5) wasDragged.current = true;
        el.scrollLeft = startScrollLeft.current - walk;
    }

    function onCardClick(e: React.MouseEvent) {
        if (wasDragged.current) {
            e.preventDefault();
        }
    }

    return (
        <section className="py-20 md:py-28 bg-background">
            <div className="mx-auto max-w-7xl px-4">
                <div className="flex items-end justify-between mb-10">
                    <SectionHeading eyebrow={t("popular.eyebrow")} title={t("popular.title")} />

                    <div className="hidden sm:flex items-center gap-2">
                        <Button
                            onClick={() => scroll("left")}
                            aria-label="Chapga"
                            className="h-12 w-12 rounded-full border border-border bg-white flex items-center justify-center text-primary hover:bg-primary hover:text-white hover:border-primary transition-colors cursor-pointer"
                        >
                            <ChevronLeft className="h-4 w-4" />
                        </Button>
                        <Button
                            onClick={() => scroll("right")}
                            aria-label="O'ngga"
                            className="h-12 w-12 rounded-full border border-border bg-white flex items-center justify-center text-primary hover:bg-primary hover:text-white hover:border-primary transition-colors cursor-pointer"
                        >
                            <ChevronRight className="h-4 w-4" />
                        </Button>
                    </div>
                </div>
            </div>

            <div
                ref={scrollerRef}
                onMouseDown={onMouseDown}
                onMouseMove={onMouseMove}
                onMouseUp={endDrag}
                onMouseLeave={endDrag}
                className={`flex gap-6 overflow-x-auto pt-2 pb-8 px-4 md:px-[max(1rem,calc((100vw-80rem)/2+1rem))] snap-x snap-mandatory scroll-smooth select-none [-ms-overflow-style:none] scrollbar-none [&::-webkit-scrollbar]:hidden ${isMouseDown ? "cursor-grabbing scroll-auto" : "cursor-grab"
                    }`}
            >
                {tours.map((tour) => (
                    <div
                        key={tour.id}
                        onClickCapture={onCardClick}
                        onDragStart={(e) => e.preventDefault()}
                        className="snap-start shrink-0 w-[85vw] sm:w-85 flex [&>a]:w-full"
                    >
                        <TourCard tour={tour} viewLabel={t("popular.view")} />
                    </div>
                ))}

                <Link
                    href={localizedHref(lng, "/tours")}
                    onClick={onCardClick}
                    draggable={false}
                    className="group snap-start shrink-0 w-[85vw] sm:w-85 rounded-3xl bg-primary text-white flex flex-col items-center justify-center gap-4 p-8 text-center hover:bg-primary/90 transition-colors"
                >
                    <span className="font-[family-name:var(--font-display)] text-2xl">{t("popular.view_all")}</span>
                    <span className="h-12 w-12 rounded-full bg-accent flex items-center justify-center group-hover:translate-x-1 transition-transform">
                        <ArrowUpRight className="h-4 w-4" />
                    </span>
                </Link>
            </div>
        </section>
    );
}