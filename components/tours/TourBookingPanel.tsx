"use client";

import { useState } from "react";
import { PricingOptions } from "./PricingOptions";
import { BookingCard } from "./BookingCard";
import { partySize, pickOption } from "@/lib/pricing";
import type { Tour, TourPricingOption } from "@/types";

const DEFAULT_ADULTS = 2;

interface TourBookingPanelProps {
    tour: Tour;
    lng: string;
    usdRate: number;
    pricingLabels: {
        title: string;
        from: string;
        min_people: string;
        max_people: string;
        som_currency: string;
        for_people: string;
    };
    bookingLabels: {
        from: string;
        per_person: string;
        date: string;
        adults: string;
        children: string;
        book_now: string;
        booking: string;
        total: string;
        full_name: string;
        email: string;
        phone: string;
        success: string;
        som_currency: string;
        promo_code: string;
        promo_apply: string;
        promo_applied: string;
        promo_invalid: string;
        discount: string;
        no_fit: string;
        confirmed: string;
    };
}

export function TourBookingPanel({ tour, lng, usdRate, pricingLabels, bookingLabels }: TourBookingPanelProps) {
    const options = tour.pricing_options ?? [];
    const hasPricingOptions = options.length > 0;

    const [adults, setAdults] = useState(DEFAULT_ADULTS);
    const [children, setChildren] = useState(0);
    // Sahifa ochilganda ham odam soniga mos narx turi tanlanadi
    const [selected, setSelected] = useState<TourPricingOption | null>(() =>
        hasPricingOptions ? pickOption(options, DEFAULT_ADULTS, null) : null,
    );

    const people = partySize(adults, children);

    function changeParty(nextAdults: number, nextChildren: number) {
        setAdults(nextAdults);
        setChildren(nextChildren);
        if (hasPricingOptions) {
            setSelected((current) => pickOption(options, partySize(nextAdults, nextChildren), current) ?? current);
        }
    }

    const fits =
        !hasPricingOptions ||
        (selected !== null && pickOption([selected], people, null) !== null);
    const activePrice = selected ? Number(selected.price) : Number(tour.price);
    const activeCurrency = selected ? selected.currency : tour.currency;

    return (
        <div className="space-y-5">
            {hasPricingOptions && (
                <PricingOptions
                    options={options}
                    selectedId={selected?.id ?? null}
                    onSelect={setSelected}
                    people={people}
                    lng={lng}
                    usdRate={usdRate}
                    labels={pricingLabels}
                />
            )}
            <BookingCard
                tourId={tour.id}
                lng={lng}
                price={activePrice}
                currency={activeCurrency}
                usdRate={usdRate}
                pricingOptionId={selected?.id}
                adults={adults}
                childrenCount={children}
                onPartyChange={changeParty}
                blockedReason={fits ? null : bookingLabels.no_fit.replace("{{count}}", String(people))}
                labels={bookingLabels}
            />
        </div>
    );
}
