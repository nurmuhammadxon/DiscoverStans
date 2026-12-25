"use client";

import { useState } from "react";
import { Users, Calendar, Loader2, Tag, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { createBooking, validatePromoCode } from "@/lib/api";
import { getRefCode } from "@/lib/ref";
import { trackBooking } from "@/lib/analytics";
import { showSuccess, showError } from "@/lib/toast";
import { formatSom } from "@/lib/currency";

interface BookingCardProps {
    tourId: string;
    lng: string;
    price: number;
    currency: string;
    usdRate: number;
    labels: {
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
    pricingOptionId?: string;
    adults: number;
    childrenCount: number;
    onPartyChange: (adults: number, children: number) => void;
    /** Tanlangan narx turi odam soniga mos kelmasa - sabab; bron tugmasi o'chadi */
    blockedReason: string | null;
}

function todayIso(): string {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function BookingCard({
    tourId,
    lng,
    price,
    currency,
    usdRate,
    labels,
    pricingOptionId,
    adults,
    childrenCount: children,
    onPartyChange,
    blockedReason,
}: BookingCardProps) {
    const [date, setDate] = useState("");
    const [confirmed, setConfirmed] = useState<string | null>(null);
    const [fullName, setFullName] = useState("");
    const [email, setEmail] = useState("");
    const [phone, setPhone] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [promoInput, setPromoInput] = useState("");
    const [promo, setPromo] = useState<{ code: string; percent: number } | null>(null);
    const [promoError, setPromoError] = useState<string | null>(null);
    const [isCheckingPromo, setIsCheckingPromo] = useState(false);

    const unitPrice = Number(price);
    const subtotal = unitPrice * adults + unitPrice * 0.5 * children;
    // Faqat ko'rsatish uchun - haqiqiy chegirmani backend bazadagi foiz bo'yicha hisoblaydi
    const discount = promo ? Math.round(subtotal * promo.percent) / 100 : 0;
    const total = subtotal - discount;

    async function handleApplyPromo() {
        const code = promoInput.trim();
        if (!code) return;
        setIsCheckingPromo(true);
        setPromoError(null);
        try {
            const res = await validatePromoCode(code);
            setPromo({ code: res.code, percent: Number(res.discount_percent) });
            setPromoInput(res.code);
        } catch {
            setPromo(null);
            setPromoError(labels.promo_invalid);
        } finally {
            setIsCheckingPromo(false);
        }
    }

    function clearPromo() {
        setPromo(null);
        setPromoInput("");
        setPromoError(null);
    }

    async function handleBook(e: React.FormEvent) {
        e.preventDefault();
        if (blockedReason) return;
        setIsSubmitting(true);
        setConfirmed(null);
        const refCode = getRefCode();
        // "Qo'llash" bosilmagan bo'lsa ham kiritilgan kod yuboriladi - backend uni tekshiradi
        const promoCode = promo?.code ?? (promoInput.trim().toUpperCase() || undefined);
        try {
            const booking = await createBooking({
                tour_id: tourId,
                full_name: fullName,
                email,
                phone,
                tour_date: date,
                num_adults: adults,
                num_children: children,
                lang: lng,
                ...(pricingOptionId ? { pricing_option_id: pricingOptionId } : {}),
                ...(refCode ? { ref_code: refCode } : {}),
                ...(promoCode ? { promo_code: promoCode } : {}),
            });
            trackBooking({
                bookingNumber: booking.booking_number,
                tourId,
                value: Number(booking.total_price),
                refCode: booking.ref_code,
                promoCode: booking.promo_code,
            });
            showSuccess(labels.success);
            // Yakuniy summa - backend hisoblagan total_price (sahifadagi hisob emas)
            setConfirmed(
                labels.confirmed
                    .replace("{{number}}", booking.booking_number)
                    .replace("{{total}}", `$${Number(booking.total_price).toFixed(0)} ${booking.currency ?? currency}`),
            );
            clearPromo();
            setFullName("");
            setEmail("");
            setPhone("");
            setDate("");
        } catch (err) {
            showError(err instanceof Error ? err.message : "Xatolik yuz berdi");
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
        <div className="sticky top-28 rounded-2xl border border-border p-6 bg-card">
            <div className="mb-5">
                <span className="text-xs text-muted-foreground">{labels.from}</span>
                <div className="flex items-baseline gap-1">
                    <span className="text-3xl font-bold text-primary">${unitPrice}</span>
                    <span className="text-sm text-muted-foreground">/ {labels.per_person}</span>
                </div>
                <p className="text-sm text-muted-foreground mt-0.5">
                    ≈ {formatSom(unitPrice, usdRate)} {labels.som_currency}
                </p>
            </div>

            <form onSubmit={handleBook} className="space-y-3">
                <Input
                    placeholder={labels.full_name}
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required
                />
                <Input
                    type="email"
                    placeholder={labels.email}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                />
                <Input
                    type="tel"
                    placeholder={labels.phone}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    required
                />

                <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                        type="date"
                        value={date}
                        onChange={(e) => setDate(e.target.value)}
                        min={todayIso()}
                        className="pl-9"
                        required
                    />
                </div>

                <div className="grid grid-cols-2 gap-3">
                    <div>
                        <label className="text-xs text-muted-foreground flex items-center gap-1 mb-1.5">
                            <Users className="h-3.5 w-3.5" />
                            {labels.adults}
                        </label>
                        <Input
                            type="number"
                            min={1}
                            value={adults}
                            onFocus={(e) => e.target.select()}
                            onChange={(e) => onPartyChange(e.target.value === "" ? 0 : Number(e.target.value), children)}
                        />
                    </div>
                    <div>
                        <label className="text-xs text-muted-foreground block mb-1.5">{labels.children}</label>
                        <Input
                            type="number"
                            min={0}
                            value={children}
                            onFocus={(e) => e.target.select()}
                            onChange={(e) => onPartyChange(adults, e.target.value === "" ? 0 : Number(e.target.value))}
                        />
                    </div>
                </div>

                <div>
                    <label className="text-xs text-muted-foreground flex items-center gap-1 mb-1.5">
                        <Tag className="h-3.5 w-3.5" />
                        {labels.promo_code}
                    </label>
                    {promo ? (
                        <div className="flex items-center justify-between rounded-md border border-border bg-muted/40 px-3 h-9 text-sm">
                            <span className="font-medium">{promo.code}</span>
                            <span className="flex items-center gap-2 text-muted-foreground">
                                {labels.promo_applied.replace("{{percent}}", String(promo.percent))}
                                <button type="button" onClick={clearPromo} aria-label="×">
                                    <X className="h-3.5 w-3.5" />
                                </button>
                            </span>
                        </div>
                    ) : (
                        <div className="flex gap-2">
                            <Input
                                value={promoInput}
                                onChange={(e) => {
                                    setPromoInput(e.target.value);
                                    setPromoError(null);
                                }}
                                onKeyDown={(e) => {
                                    if (e.key === "Enter") {
                                        e.preventDefault();
                                        handleApplyPromo();
                                    }
                                }}
                                maxLength={40}
                                autoCapitalize="characters"
                                aria-invalid={!!promoError}
                            />
                            <Button
                                type="button"
                                variant="outline"
                                onClick={handleApplyPromo}
                                disabled={isCheckingPromo || !promoInput.trim()}
                            >
                                {isCheckingPromo ? <Loader2 className="h-4 w-4 animate-spin" /> : labels.promo_apply}
                            </Button>
                        </div>
                    )}
                    {promoError && <p className="text-xs text-destructive mt-1">{promoError}</p>}
                </div>

                {promo && discount > 0 && (
                    <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">{labels.discount}</span>
                        <span className="text-primary">−${discount.toFixed(0)}</span>
                    </div>
                )}

                <div className="flex items-center justify-between text-sm pt-2 border-t border-border">
                    <span className="text-muted-foreground">{labels.total}</span>
                    <div className="text-right">
                        {blockedReason ? (
                            <span className="font-bold text-muted-foreground block">—</span>
                        ) : (
                            <>
                                <span className="font-bold text-primary block">
                                    ${total.toFixed(0)} {currency}
                                </span>
                                <span className="text-xs text-muted-foreground">
                                    ≈ {formatSom(total, usdRate)} {labels.som_currency}
                                </span>
                            </>
                        )}
                    </div>
                </div>

                {blockedReason && (
                    <p role="alert" className="text-sm text-destructive">
                        {blockedReason}
                    </p>
                )}

                <Button
                    type="submit"
                    disabled={isSubmitting || !!blockedReason}
                    className="w-full rounded-full bg-accent text-accent-foreground hover:bg-accent/90 gap-2"
                >
                    {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
                    {isSubmitting ? labels.booking : labels.book_now}
                </Button>

                {confirmed && (
                    <p role="status" className="rounded-lg bg-primary/5 px-3 py-2 text-sm text-primary">
                        {confirmed}
                    </p>
                )}
            </form>
        </div>
    );
}