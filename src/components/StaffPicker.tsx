import { useId, useRef, useState, type ReactNode } from "react";
import { Check, ChevronDown, Search, X } from "lucide-react";
import "./staff-picker.css";

interface Option {
    value: string;
    label: string;
    image?: string;
    detail?: string;
}
interface Props {
    label: string;
    options: Option[];
    value?: string;
    defaultValue?: string;
    name?: string;
    onChange?: (value: string) => void;
    disabled?: boolean;
    placeholder?: string;
    trigger?: ReactNode;
    className?: string;
    id?: string;
}

export default function StaffPicker({
    label,
    options,
    value,
    defaultValue = "",
    name,
    onChange,
    disabled,
    placeholder,
    trigger,
    className = "",
    id,
}: Props) {
    const dialog = useRef<HTMLDialogElement>(null);
    const heading = useId();
    const [local, setLocal] = useState(defaultValue);
    const [query, setQuery] = useState("");
    const current = value ?? local;
    const visible = options.filter((option) =>
        option.label.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()),
    );
    return (
        <>
            {name && <input type="hidden" name={name} value={current} />}
            <button
                id={id}
                type="button"
                className={"staff-pick-trigger " + className}
                disabled={disabled}
                aria-haspopup="dialog"
                onClick={() => {
                    setQuery("");
                    dialog.current?.showModal();
                }}
            >
                {trigger ?? (
                    <>
                        <span>
                            {options.find((option) => option.value === current)?.label ??
                                placeholder ??
                                label}
                        </span>
                        <ChevronDown size={16} />
                    </>
                )}
            </button>
            <dialog
                className="staff-picker"
                ref={dialog}
                aria-labelledby={heading}
                onClick={(event) => {
                    if (event.target === event.currentTarget) dialog.current?.close();
                }}
            >
                <div className="staff-picker-body">
                    <header>
                        <h2 id={heading}>{label}</h2>
                        <button
                            type="button"
                            aria-label="Cerrar"
                            onClick={() => dialog.current?.close()}
                        >
                            <X size={18} />
                        </button>
                    </header>
                    {options.length > 5 && (
                        <label className="staff-picker-search">
                            <Search size={16} />
                            <input
                                aria-label="Buscar opciones"
                                placeholder="Buscar…"
                                value={query}
                                onChange={(event) => setQuery(event.target.value)}
                            />
                        </label>
                    )}
                    <div className="staff-picker-options">
                        {visible.map((option) => (
                            <button
                                type="button"
                                key={option.value}
                                aria-pressed={option.value === current}
                                onClick={() => {
                                    setLocal(option.value);
                                    onChange?.(option.value);
                                    dialog.current?.close();
                                }}
                            >
                                {option.image && <img src={option.image} alt="" loading="lazy" />}
                                <span>
                                    {option.label}
                                    {option.detail && <small>{option.detail}</small>}
                                </span>
                                {option.value === current && <Check size={17} />}
                            </button>
                        ))}
                        {!visible.length && <p>Sin resultados.</p>}
                    </div>
                </div>
            </dialog>
        </>
    );
}
