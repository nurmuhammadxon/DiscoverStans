import { Compass } from "lucide-react";

/** Discover Stans jamoasining turga oid maslahati. Mijoz sharhi emas: yulduzcha va schema yo'q. */
export function TourOperatorNote({ note }: { note: string }) {
    const paragraphs = note.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
    return (
        <aside
            aria-labelledby="tour-operator-note-title"
            className="rounded-2xl border border-accent/30 bg-accent/5 p-5 md:p-6"
        >
            <div className="flex items-center gap-3 mb-3">
                <div className="h-9 w-9 rounded-full bg-accent/15 text-accent flex items-center justify-center shrink-0">
                    <Compass className="h-4 w-4" />
                </div>
                <div>
                    <h2 id="tour-operator-note-title" className="text-lg font-bold text-primary leading-tight">
                        Tour operator&apos;s note
                    </h2>
                    <p className="text-xs text-muted-foreground">Discover Stans team</p>
                </div>
            </div>
            <div className="space-y-3 text-foreground/80 leading-relaxed">
                {paragraphs.map((p, i) => (
                    <p key={i} className="whitespace-pre-line">
                        {p}
                    </p>
                ))}
            </div>
        </aside>
    );
}
