import {
    forwardRef,
    type InputHTMLAttributes,
} from "react";
import "./input.css";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
    label?: string;
    error?: string;
    hint?: string;
    fullWidth?: boolean;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
    (
        {
            label,
            error,
            hint,
            fullWidth = true,
            className = "",
            id,
            ...props
        },
        ref,
    ) => {
        const inputId = id ?? props.name;

        return (
            <div
                className={[
                    "portfolio-input-field",
                    fullWidth && "portfolio-input-field--full",
                ]
                    .filter(Boolean)
                    .join(" ")}
            >
                {label && (
                    <label
                        className="portfolio-input-label"
                        htmlFor={inputId}
                    >
                        {label}
                    </label>
                )}

                <input
                    ref={ref}
                    id={inputId}
                    className={[
                        "portfolio-input",
                        error && "portfolio-input--error",
                        className,
                    ]
                        .filter(Boolean)
                        .join(" ")}
                    aria-invalid={Boolean(error)}
                    aria-describedby={
                        error
                            ? `${inputId}-error`
                            : hint
                                ? `${inputId}-hint`
                                : undefined
                    }
                    {...props}
                />

                {error && (
                    <p
                        id={`${inputId}-error`}
                        className="portfolio-input-error"
                    >
                        {error}
                    </p>
                )}

                {!error && hint && (
                    <p
                        id={`${inputId}-hint`}
                        className="portfolio-input-hint"
                    >
                        {hint}
                    </p>
                )}
            </div>
        );
    },
);

Input.displayName = "Input";