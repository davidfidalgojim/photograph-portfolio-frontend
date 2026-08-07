import {
    CalendarDays,
} from "lucide-react";

import "./date-selector.css";


interface DateSelectorProps {
    id: string;

    name?: string;

    label: string;

    value: string;

    onChange: (
        value: string,
    ) => void;

    error?: string;

    hint?: string;

    disabled?: boolean;

    required?: boolean;

    min?: string;

    max?: string;
}


export function DateSelector({
                                 id,
                                 name,
                                 label,
                                 value,
                                 onChange,
                                 error,
                                 hint,
                                 disabled = false,
                                 required = false,
                                 min,
                                 max,
                             }: DateSelectorProps) {
    const descriptionId =
        error
            ? `${id}-error`
            : hint
                ? `${id}-hint`
                : undefined;


    return (
        <div
            className={`dateSelector ${
                error
                    ? "dateSelector--error"
                    : ""
            }`}
        >
            <label
                className="dateSelector__label"
                htmlFor={id}
            >
                {label}

                {required && (
                    <span
                        className="dateSelector__required"
                        aria-hidden="true"
                    >
                        *
                    </span>
                )}
            </label>

            <div className="dateSelector__control">
                <CalendarDays
                    className="dateSelector__icon"
                    size={18}
                    strokeWidth={1.9}
                    aria-hidden="true"
                />

                <input
                    id={id}
                    name={
                        name ?? id
                    }
                    type="date"
                    className="dateSelector__input"
                    value={value}
                    min={min}
                    max={max}
                    required={required}
                    disabled={disabled}
                    aria-invalid={
                        error
                            ? "true"
                            : undefined
                    }
                    aria-describedby={
                        descriptionId
                    }
                    onChange={(event) =>
                        onChange(
                            event.target.value,
                        )
                    }
                />
            </div>

            {error ? (
                <span
                    id={`${id}-error`}
                    className="dateSelector__message dateSelector__message--error"
                    role="alert"
                >
                    {error}
                </span>
            ) : hint ? (
                <span
                    id={`${id}-hint`}
                    className="dateSelector__message"
                >
                    {hint}
                </span>
            ) : null}
        </div>
    );
}