import {
    forwardRef,
    useId,
    type TextareaHTMLAttributes,
} from "react";

import "./textarea.css";

interface TextAreaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
    label?: string;
    error?: string;
    hint?: string;
    fullWidth?: boolean;
}

export const TextArea = forwardRef<HTMLTextAreaElement, TextAreaProps>(
    (
        {
            label,
            error,
            hint,
            fullWidth = true,
            className = "",
            id,
            name,
            ...props
        },
        ref,
    ) => {
        const generatedId = useId();
        const textareaId = id ?? name ?? generatedId;

        const descriptionId = error
            ? `${textareaId}-error`
            : hint
                ? `${textareaId}-hint`
                : undefined;

        return (
            <div
                className={[
                    "portfolio-textarea-field",
                    fullWidth && "portfolio-textarea-field--full",
                ]
                    .filter(Boolean)
                    .join(" ")}
            >
                {label && (
                    <label
                        className="portfolio-textarea-label"
                        htmlFor={textareaId}
                    >
                        {label}
                    </label>
                )}

                <textarea
                    ref={ref}
                    id={textareaId}
                    name={name}
                    className={[
                        "portfolio-textarea",
                        error && "portfolio-textarea--error",
                        className,
                    ]
                        .filter(Boolean)
                        .join(" ")}
                    aria-invalid={Boolean(error)}
                    aria-describedby={descriptionId}
                    {...props}
                />

                {error && (
                    <p
                        id={`${textareaId}-error`}
                        className="portfolio-textarea-error"
                    >
                        {error}
                    </p>
                )}

                {!error && hint && (
                    <p
                        id={`${textareaId}-hint`}
                        className="portfolio-textarea-hint"
                    >
                        {hint}
                    </p>
                )}
            </div>
        );
    },
);

TextArea.displayName = "TextArea";