"use client";

import { useEffect, useState } from "react";
import { Loader2, Plus, Trash2 } from "lucide-react";
import { useT } from "next-i18next/client";
import {
    Table,
    TableHeader,
    TableBody,
    TableRow,
    TableHead,
    TableCell,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Loading } from "@/components/_components/loading";
import { createPromoCode, deletePromoCode, getPromoCodes, updatePromoCode } from "@/lib/api";
import { siteConfig } from "@/lib/site-config";
import { showError, showSuccess } from "@/lib/toast";
import type { PromoCode } from "@/types";

const CODE_PATTERN = /^[A-Z0-9_-]{3,40}$/;

export default function AdminPromoCodesPage() {
    const { t } = useT("admin");

    const [promoCodes, setPromoCodes] = useState<PromoCode[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [loadError, setLoadError] = useState<string | null>(null);
    const [busyId, setBusyId] = useState<string | null>(null);

    const [code, setCode] = useState("");
    const [discount, setDiscount] = useState("10");
    const [partner, setPartner] = useState("");
    const [isCreating, setIsCreating] = useState(false);

    useEffect(() => {
        let cancelled = false;
        getPromoCodes()
            .then((data) => {
                if (!cancelled) setPromoCodes(data);
            })
            .catch((err) => {
                if (!cancelled) setLoadError(err instanceof Error ? err.message : t("promo_codes.load_error"));
            })
            .finally(() => {
                if (!cancelled) setIsLoading(false);
            });
        return () => {
            cancelled = true;
        };
    }, [t]);

    const normalizedCode = code.trim().toUpperCase();
    const discountValue = Number(discount);
    const canCreate =
        CODE_PATTERN.test(normalizedCode) && Number.isFinite(discountValue) && discountValue >= 0 && discountValue < 100;

    async function handleCreate(e: React.FormEvent) {
        e.preventDefault();
        if (!canCreate) return;
        setIsCreating(true);
        try {
            const created = await createPromoCode({
                code: normalizedCode,
                discount_percent: discountValue,
                partner: partner.trim() || null,
            });
            setPromoCodes((prev) => [created, ...prev]);
            setCode("");
            setPartner("");
            showSuccess(t("promo_codes.created_ok"));
        } catch (err) {
            showError(err instanceof Error ? err.message : t("promo_codes.load_error"));
        } finally {
            setIsCreating(false);
        }
    }

    async function handleToggle(promo: PromoCode, isActive: boolean) {
        setBusyId(promo.id);
        try {
            const updated = await updatePromoCode(promo.id, { is_active: isActive });
            setPromoCodes((prev) => prev.map((p) => (p.id === promo.id ? updated : p)));
            showSuccess(t("promo_codes.updated_ok"));
        } catch (err) {
            showError(err instanceof Error ? err.message : t("promo_codes.load_error"));
        } finally {
            setBusyId(null);
        }
    }

    async function handleDelete(promo: PromoCode) {
        if (!window.confirm(t("promo_codes.delete_confirm", { code: promo.code }))) return;
        setBusyId(promo.id);
        try {
            await deletePromoCode(promo.id);
            setPromoCodes((prev) => prev.filter((p) => p.id !== promo.id));
            showSuccess(t("promo_codes.deleted_ok"));
        } catch (err) {
            showError(err instanceof Error ? err.message : t("promo_codes.load_error"));
        } finally {
            setBusyId(null);
        }
    }

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold">{t("promo_codes.title")}</h1>
                <p className="text-sm text-muted-foreground mt-1">{t("promo_codes.subtitle")}</p>
            </div>

            <form onSubmit={handleCreate} className="flex flex-wrap items-end gap-3 rounded-xl border border-border bg-card p-4">
                <label className="flex flex-col gap-1 text-xs text-muted-foreground">
                    {t("promo_codes.code")}
                    <Input
                        value={code}
                        onChange={(e) => setCode(e.target.value.toUpperCase())}
                        placeholder="OLDRADIO15"
                        maxLength={40}
                        className="w-44 uppercase"
                        title={t("promo_codes.code_hint")}
                    />
                </label>
                <label className="flex flex-col gap-1 text-xs text-muted-foreground">
                    {t("promo_codes.discount")}
                    <Input
                        type="number"
                        min={0}
                        max={99}
                        step="0.01"
                        value={discount}
                        onChange={(e) => setDiscount(e.target.value)}
                        className="w-28"
                    />
                </label>
                <label className="flex flex-col gap-1 text-xs text-muted-foreground">
                    {t("promo_codes.partner")}
                    <Input
                        value={partner}
                        onChange={(e) => setPartner(e.target.value)}
                        placeholder="oldradio"
                        maxLength={100}
                        className="w-44"
                    />
                </label>
                <Button type="submit" disabled={!canCreate || isCreating} className="gap-1.5">
                    {isCreating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
                    {isCreating ? t("promo_codes.adding") : t("promo_codes.add")}
                </Button>
                <p className="w-full text-xs text-muted-foreground">
                    {t("promo_codes.code_hint")}
                    {partner.trim() && (
                        <>
                            {" · "}
                            {t("promo_codes.link_hint", {
                                url: `${siteConfig.siteUrl}/?ref=${encodeURIComponent(partner.trim().toLowerCase())}`,
                                interpolation: { escapeValue: false },
                            })}
                        </>
                    )}
                </p>
            </form>

            {isLoading ? (
                <div className="flex justify-center py-16">
                    <Loading className="h-8 w-8 text-muted-foreground" />
                </div>
            ) : loadError ? (
                <p className="text-destructive text-sm">{loadError}</p>
            ) : (
                <div className="rounded-xl border border-border overflow-x-auto bg-card">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>{t("promo_codes.code")}</TableHead>
                                <TableHead>{t("promo_codes.discount")}</TableHead>
                                <TableHead>{t("promo_codes.partner")}</TableHead>
                                <TableHead>{t("promo_codes.active")}</TableHead>
                                <TableHead>{t("promo_codes.created")}</TableHead>
                                <TableHead />
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {promoCodes.map((promo) => (
                                <TableRow key={promo.id}>
                                    <TableCell className="font-medium">{promo.code}</TableCell>
                                    <TableCell>{Number(promo.discount_percent)}%</TableCell>
                                    <TableCell>{promo.partner ?? "—"}</TableCell>
                                    <TableCell>
                                        {busyId === promo.id ? (
                                            <Loader2 className="h-4 w-4 animate-spin" />
                                        ) : (
                                            <Switch
                                                checked={promo.is_active}
                                                onCheckedChange={(v) => handleToggle(promo, v)}
                                            />
                                        )}
                                    </TableCell>
                                    <TableCell>{promo.created_at.slice(0, 10)}</TableCell>
                                    <TableCell className="text-right">
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            disabled={busyId === promo.id}
                                            onClick={() => handleDelete(promo)}
                                            aria-label={t("promo_codes.delete")}
                                        >
                                            <Trash2 className="h-4 w-4 text-destructive" />
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                            {promoCodes.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
                                        {t("promo_codes.empty")}
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </div>
            )}
        </div>
    );
}
