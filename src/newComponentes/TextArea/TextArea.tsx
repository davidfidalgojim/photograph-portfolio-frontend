
import {
    forwardRef,
    useId,
    type TextareaHTMLAttributes,
} from "react";

import "./TextArea.scss";

export interface TextAreaProps
    extends TextareaHTMLAttributes<HTMLTextAreaElement> {
    label?: string;
    error?: string;
    helperText?: string;
    fullWidth?: boolean;
}

export const TextArea = forwardRef<
    HTMLTextAreaElement,
    TextAreaProps
>(function TextArea(
    {
        label,
        error,
        helperText,
        fullWidth = true,
        className = "",
        id,
        required,
        disabled,
        rows = 5,
        ...props
    },
    ref
) {
    const generatedId = useId();
    const textareaId = id ?? generatedId;
    const errorId = `${textareaId}-error`;
    const helperId = `${textareaId}-helper`;

    const describedBy = [
        props["aria-describedby"],
        error ? errorId : helperText ? helperId : undefined,
    ]
        .filter(Boolean)
        .join(" ");

    return (
        <div
            className={[
                "photoTextArea",
                fullWidth ? "photoTextArea--fullWidth" : "",
                error ? "photoTextArea--error" : "",
                disabled ? "photoTextArea--disabled" : "",
                className,
            ]
                .filter(Boolean)
                .join(" ")}
        >
            {label && (
                <label
                    htmlFor={textareaId}
                    className="photoTextArea__label"
                >
                    {label}

                    {required && (
                        <span
                            className="photoTextArea__required"
                            aria-hidden="true"
                        >
              *
            </span>
                    )}
                </label>
            )}

            <textarea
                {...props}
                ref={ref}
                id={textareaId}
                rows={rows}
                required={required}
                disabled={disabled}
                className="photoTextArea__field"
                aria-invalid={Boolean(error)}
                aria-describedby={describedBy || undefined}
            />

            {error ? (
                <span
                    id={errorId}
                    className="photoTextArea__message photoTextArea__message--error"
                >
          {error}
        </span>
            ) : helperText ? (
                <span
                    id={helperId}
                    className="photoTextArea__message"
                >
          {helperText}
        </span>
            ) : null}
        </div>
    );
});
