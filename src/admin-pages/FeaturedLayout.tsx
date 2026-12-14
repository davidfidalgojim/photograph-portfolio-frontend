import { useRef, useState } from "react";
import { Eye, Pencil, Save, X } from "lucide-react";
import type { IEvent } from "../services/events/IEvent.interfaces.ts";
import { getSettings, saveSettings } from "../services/site/settings";
import { featuredWorkSlots, landingReportCards } from "../services/site/landingReports";
import { Resource } from "../components/Resource";
import StaffPicker from "../components/StaffPicker";
import { AdminButton } from "../components/Button/AdminButton";
import FeaturedWorksSection from "../components/site/FeaturedWorksSection/FeaturedWorksSection";

const positions = [
    "Principal izquierda",
    "Centro superior",
    "Centro inferior izquierda",
    "Centro inferior derecha",
    "Derecha superior",
    "Derecha inferior",
];

function Editor({
    cards,
    initial,
}: {
    cards: ReturnType<typeof landingReportCards>;
    initial: number[];
}) {
    const preview = useRef<HTMLDialogElement>(null);
    const [saved, setSaved] = useState(initial);
    const [slots, setSlots] = useState(initial);
    const [busy, setBusy] = useState(false);
    const [status, setStatus] = useState("");
    const dirty = slots.some((id, index) => id !== saved[index]);
    const items = slots.flatMap((id, index) => {
        const card = cards.find((item) => item.id === String(id));
        return card ? [{ ...card, slot: featuredWorkSlots[index] }] : [];
    });

    function select(index: number, id: number) {
        const next = [...slots];
        const previous = id ? slots.indexOf(id) : -1;
        if (previous >= 0) next[previous] = slots[index];
        next[index] = id;
        setSlots(next);
        setStatus("");
    }

    async function save() {
        setBusy(true);
        try {
            await saveSettings({ featuredSlots: slots });
            setSaved(slots);
            setStatus("Collage guardado.");
        } catch {
            setStatus("No se pudo guardar. Puedes volver a intentarlo.");
        } finally {
            setBusy(false);
        }
    }

    return (
        <section className="staff-collage-editor">
            <p>
                Pulsa una portada para cambiarla. Si el reportaje ya está en el collage, las dos
                posiciones se intercambiarán.
            </p>
            <FeaturedWorksSection
                title="Editar posiciones"
                items={items}
                renderSlot={(slot, className, item) => {
                    const index = featuredWorkSlots.indexOf(slot);
                    const label = positions[index];
                    const options = cards.map((card) => ({
                        value: card.id,
                        label: card.title,
                        image: card.imageUrl,
                        detail: positions[slots.indexOf(Number(card.id))],
                    }));
                    return (
                        <StaffPicker
                            className={`featuredWorks__card ${className} staff-tile`}
                            label={label}
                            value={String(slots[index])}
                            disabled={busy}
                            options={[{ value: "0", label: "Posición vacía" }, ...options]}
                            onChange={(value) => select(index, Number(value))}
                            trigger={
                                <>
                                    {item && (
                                        <img
                                            className="featuredWorks__image"
                                            src={item.imageUrl}
                                            alt=""
                                        />
                                    )}
                                    <span className="staff-tile-label">
                                        <Pencil size={14} />
                                        <span>
                                            <small>{label}</small>
                                            {item?.title ?? "Elegir reportaje"}
                                        </span>
                                    </span>
                                </>
                            }
                        />
                    );
                }}
            />
            <div className="staff-action-row">
                <AdminButton icon={Save} loading={busy} onClick={() => void save()}>
                    {busy ? "Guardando…" : "Guardar collage"}
                </AdminButton>
                <AdminButton
                    variant="secondary"
                    disabled={busy || !dirty}
                    onClick={() => {
                        setSlots(saved);
                        setStatus("");
                    }}
                >
                    Descartar cambios
                </AdminButton>
                <AdminButton
                    variant="secondary"
                    icon={Eye}
                    onClick={() => preview.current?.showModal()}
                >
                    Vista previa a tamaño real
                </AdminButton>
                <span role="status">{status || (dirty ? "Cambios sin guardar" : "")}</span>
            </div>
            <dialog
                ref={preview}
                className="staff-collage-preview"
                aria-label="Vista previa del collage a tamaño real"
            >
                <div className="staff-preview-toolbar">
                    <AdminButton
                        variant="secondary"
                        icon={X}
                        onClick={() => preview.current?.close()}
                    >
                        Cerrar vista previa
                    </AdminButton>
                </div>
                {items.length ? (
                    <div inert>
                        <FeaturedWorksSection items={items} />
                    </div>
                ) : (
                    <p>El collage está vacío.</p>
                )}
            </dialog>
        </section>
    );
}

export default function FeaturedLayout({ events }: { events: IEvent[] }) {
    const cards = landingReportCards(events);
    const previous = cards.filter((card) => card.selected).sort((a, b) => a.order - b.order);
    return (
        <Resource load={getSettings}>
            {({ editorial }) => (
                <Editor
                    cards={cards}
                    initial={positions.map(
                        (_, index) =>
                            editorial.featuredSlots?.[index] ?? Number(previous[index]?.id ?? 0),
                    )}
                />
            )}
        </Resource>
    );
}
