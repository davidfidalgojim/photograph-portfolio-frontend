
import {
    AlertTriangle,
    CheckCircle2,
    CircleAlert,
    Info,
    X,
    type LucideIcon,
} from "lucide-react";

import {
    useEffect,
    useId,
    useRef,
    type ReactNode,
} from "react";

import { createPortal } from "react-dom";

import {
    AdminButton,
} from "../Button/AdminButton.tsx";

import "./Alert.scss";

export type AlertVariant =
    | "info"
    | "success"
    | "warning"
    | "danger";

interface AlertProps {
    isOpen: boolean;
    title: string;
    description?: string;
    children?: ReactNode;
    variant?: AlertVariant;
    icon?: LucideIcon;
    confirmLabel?: string;
    cancelLabel?: string;
    showCancel?: boolean;
    loading?: boolean;
    closeOnOverlayClick?: boolean;
    onConfirm?: () => void | Promise<void>;
    onCancel: () => void;
}

const variantIcons: Record<AlertVariant, LucideIcon> = {
    info: Info,
    success: CheckCircle2,
    warning: AlertTriangle,
    danger: CircleAlert,
};

export function Alert({
                          isOpen,
                          title,
                          description,
                          children,
                          variant = "info",
                          icon,
                          confirmLabel = "Aceptar",
                          cancelLabel = "Cancelar",
                          showCancel = false,
                          loading = false,
                          closeOnOverlayClick = true,
                          onConfirm,
                          onCancel,
                      }: AlertProps) {
    const Icon = icon ?? variantIcons[variant];

    const generatedId = useId();
    const titleId = `${generatedId}-title`;
    const descriptionId = `${generatedId}-description`;

    const dialogRef = useRef<HTMLElement>(null);

    useEffect(() => {
        if (!isOpen) return;

        const previousFocus = document.activeElement;
        const previousOverflow = document.body.style.overflow;

        document.body.style.overflow = "hidden";

        const focusableElements = dialogRef.current?.querySelectorAll<
            HTMLButtonElement
        >("button:not(:disabled)");

        focusableElements?.[0]?.focus();

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape" && !loading) {
                event.preventDefault();
                onCancel();
            }

            if (event.key !== "Tab") return;

            const elements = Array.from(
                dialogRef.current?.querySelectorAll<HTMLElement>(
                    'button:not(:disabled), a[href], input:not(:disabled), textarea:not(:disabled), select:not(:disabled), [tabindex]:not([tabindex="-1"])'
                ) ?? []
            );

            if (elements.length === 0) {
                event.preventDefault();
                return;
            }

            const first = elements[0];
            const last = elements[elements.length - 1];

            if (event.shiftKey && document.activeElement === first) {
                event.preventDefault();
                last.focus();
            } else if (
                !event.shiftKey &&
                document.activeElement === last
            ) {
                event.preventDefault();
                first.focus();
            }
        };

        document.addEventListener("keydown", handleKeyDown);

        return () => {
            document.body.style.overflow = previousOverflow;
            document.removeEventListener("keydown", handleKeyDown);

            if (previousFocus instanceof HTMLElement) {
                previousFocus.focus();
            }
        };
    }, [isOpen, loading, onCancel]);

    if (!isOpen) return null;

    return createPortal(
        <div
            className="adminAlert__overlay"
            role="presentation"
            onMouseDown={(event) => {
                if (
                    event.target === event.currentTarget &&
                    closeOnOverlayClick &&
                    !loading
                ) {
                    onCancel();
                }
            }}
        >
            <section
                ref={dialogRef}
                className={`adminAlert adminAlert--${variant}`}
                role="alertdialog"
                aria-modal="true"
                aria-labelledby={titleId}
                aria-describedby={
                    description ? descriptionId : undefined
                }
            >
                <button
                    type="button"
                    className="adminAlert__close"
                    aria-label="Cerrar"
                    onClick={onCancel}
                    disabled={loading}
                >
                    <X size={18} strokeWidth={2} />
                </button>

                <div
                    className="adminAlert__icon"
                    aria-hidden="true"
                >
                    <Icon size={26} strokeWidth={1.8} />
                </div>

                <div className="adminAlert__content">
                    <h2
                        id={titleId}
                        className="adminAlert__title"
                    >
                        {title}
                    </h2>

                    {description && (
                        <p
                            id={descriptionId}
                            className="adminAlert__description"
                        >
                            {description}
                        </p>
                    )}

                    {children && (
                        <div className="adminAlert__body">
                            {children}
                        </div>
                    )}
                </div>

                <div
                    className={`adminAlert__actions ${
                        showCancel ? "adminAlert__actions--two" : ""
                    }`}
                >
                    {showCancel && (
                        <AdminButton
                            variant="secondary"
                            onClick={onCancel}
                            disabled={loading}
                            fullWidth
                        >
                            {cancelLabel}
                        </AdminButton>
                    )}

                    {onConfirm ? (
                        <AdminButton
                            variant={
                                variant === "danger" ? "danger" : "primary"
                            }
                            loading={loading}
                            onClick={() => void onConfirm()}
                            fullWidth
                        >
                            {confirmLabel}
                        </AdminButton>
                    ) : (
                        <AdminButton
                            variant="primary"
                            onClick={onCancel}
                            disabled={loading}
                            fullWidth
                        >
                            {confirmLabel}
                        </AdminButton>
                    )}
                </div>
            </section>
        </div>,
        document.body
    );
}
