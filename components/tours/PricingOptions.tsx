"use client";

import { Users, Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { localizedText } from "@/lib/utils";
import { formatSom } from "@/lib/currency";
import { optionFits, peopleRange } from "@/lib/pricing";
import type { TourPricingOption } from "@/types";

interface PricingOptionsProps {
    options: TourPricingOption[];
    selectedId: string | null;
    onSelect: (option: TourPricingOption) => void;
    /** Formadagi odam soni (kattalar + bolalar): mos kelmagan narx turi tanlanmaydi */
    people: number;
    lng: string;
    usdRate: number;
    labels: {
        title: string;
        from: string;
        min_people: string;
        max_people: string;
        som_currency: string;
        for_people: string;
    };
}

export function PricingOptions({ options, selectedId, onSelect, people, lng, usdRate, labels }: PricingOptionsProps) {
    if (!options || options.length === 0) return null;

    return (
        <div className="space-y-3">
            <h3 className="text-sm font-semibold text-foreground">{labels.title}</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {options.map((option) => {
                    const isSelected = option.id === selectedId;
                    const label = localizedText(option.label, lng);
                    const fits = optionFits(option, people);
                    const range = peopleRange(option);

                    return (
                        <button
                            key={option.id}
                            type="button"
                            onClick={() => fits && onSelect(option)}
                            disabled={!fits}
                            aria-pressed={isSelected}
                            className={cn(
                                "relative block h-auto w-full text-left rounded-xl border-2 p-4 whitespace-normal transition-colors",
                                isSelected
                                    ? "border-primary bg-primary/5"
                                    : fits
                                      ? "border-border hover:border-primary/40 cursor-pointer"
                                      : "border-border opacity-50 cursor-not-allowed"
                            )}
                        >
                            {isSelected && (
                                <span className="absolute top-3 right-3 h-5 w-5 rounded-full bg-primary text-white flex items-center justify-center">
                                    <Check className="h-3 w-3" />
                                </span>
                            )}
                            <div className="flex items-center gap-1.5 text-xs text-muted-foreground uppercase font-semibold mb-2">
                                <Users className="h-3.5 w-3.5" />
                                {option.type}
                            </div>
                            <p className="font-bold text-foreground text-sm mb-1">{label}</p>
                            <p className="text-lg font-bold text-primary">
                                {labels.from} ${option.price}
                            </p>
                            <p className="text-xs text-muted-foreground">
                                ≈ {formatSom(Number(option.price), usdRate)} {labels.som_currency}
                            </p>
                            {range && (
                                <p className="text-xs text-muted-foreground mt-1">
                                    {labels.for_people.replace("{{range}}", range)}
                                </p>
                            )}
                        </button>
                    );
                })}
            </div>
        </div>
    );
}