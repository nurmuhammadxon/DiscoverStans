import notes from "@/content/tour-notes.json";

/**
 * "Tour operator's note" matnlari: content/tour-notes.json
 * Format: { "<tur slug'i yoki ID>": "Inglizcha matn. Bo'sh qator (\n\n) yangi xatboshi." }
 * Bu mijoz sharhi emas: reyting, sharhlar soni va Review/AggregateRating JSON-LD ga qo'shilmaydi.
 */
const NOTES = notes as Record<string, string>;

export function getTourOperatorNote(tour: { slug: string; id: string }): string | null {
    const note = NOTES[tour.slug] ?? NOTES[tour.id];
    return typeof note === "string" && note.trim() ? note.trim() : null;
}
