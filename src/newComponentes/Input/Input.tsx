
import {
    forwardRef,
    useId,
    type InputHTMLAttributes,
} from "react";

import "./Input.scss";

export interface InputProps
    extends InputHTMLAttributes<HTMLInputElement> {
    label?: string;
    error?: string;
    helperText?: string;
    fullWidth?: boolean;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
    function Input(
        {
            label,
            error,
            helperText,
            fullWidth = true,
            className = "",
            id,
            required,
            disabled,
            ...props
        },
        ref
    ) {
        const generatedId = useId();
        const inputId = id ?? generatedId;
        const errorId = `${inputId}-error`;
        const helperId = `${inputId}-helper`;

        const describedBy = [
            props["aria-describedby"],
            error ? errorId : helperText ? helperId : undefined,
        ]
            .filter(Boolean)
            .join(" ");

        return (
            <div
                className={[
                    "photoInput",
                    fullWidth ? "photoInput--fullWidth" : "",
                    error ? "photoInput--error" : "",
                    disabled ? "photoInput--disabled" : "",
                    className,
                ]
                    .filter(Boolean)
                    .join(" ")}
            >
                {label && (
                    <label
                        htmlFor={inputId}
                        className="photoInput__label"
                    >
                        {label}

                        {required && (
                            <span
                                className="photoInput__required"
                                aria-hidden="true"
                            >
                *
              </span>
                        )}
                    </label>
                )}

                <input
                    {...props}
                    ref={ref}
                    id={inputId}
                    required={required}
                    disabled={disabled}
                    className="photoInput__field"
                    aria-invalid={Boolean(error)}
                    aria-describedby={describedBy || undefined}
                />

                {error ? (
                    <span
                        id={errorId}
                        className="photoInput__message photoInput__message--error"
                    >
            {error}
          </span>
                ) : helperText ? (
                    <span
                        id={helperId}
                        className="photoInput__message"
                    >
            {helperText}
          </span>
                ) : null}
            </div>
        );
    }
);
