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
    type ReactNode,
} from "react";

import {
    AdminButton,
} from "../Button/AdminButton.tsx";

import "./alert.css";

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

const variantIcons: Record<
    AlertVariant,
    LucideIcon
> = {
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
    const Icon =
        icon ?? variantIcons[variant];

    useEffect(() => {
        if (!isOpen) {
            return;
        }

        const handleKeyDown = (
            event: KeyboardEvent,
        ) => {
            if (
                event.key === "Escape" &&
                !loading
            ) {
                onCancel();
            }
        };

        document.addEventListener(
            "keydown",
            handleKeyDown,
        );

        return () => {
            document.removeEventListener(
                "keydown",
                handleKeyDown,
            );
        };
    }, [
        isOpen,
        loading,
        onCancel,
    ]);

    if (!isOpen) {
        return null;
    }

    const handleOverlayClick = () => {
        if (
            closeOnOverlayClick &&
            !loading
        ) {
            onCancel();
        }
    };

    return (
        <div
            className="adminAlert__overlay"
            role="presentation"
            onMouseDown={
                handleOverlayClick
            }
        >
            <section
                className={`adminAlert adminAlert--${variant}`}
                role="alertdialog"
                aria-modal="true"
                aria-labelledby="admin-alert-title"
                aria-describedby={
                    description
                        ? "admin-alert-description"
                        : undefined
                }
                onMouseDown={(event) =>
                    event.stopPropagation()
                }
            >
                <button
                    type="button"
                    className="adminAlert__close"
                    aria-label="Cerrar"
                    onClick={onCancel}
                    disabled={loading}
                >
                    <X
                        size={18}
                        strokeWidth={2}
                    />
                </button>

                <div
                    className="adminAlert__icon"
                    aria-hidden="true"
                >
                    <Icon
                        size={26}
                        strokeWidth={2}
                    />
                </div>

                <div className="adminAlert__content">
                    <h2
                        id="admin-alert-title"
                        className="adminAlert__title"
                    >
                        {title}
                    </h2>

                    {description && (
                        <p
                            id="admin-alert-description"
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
                        showCancel
                            ? "adminAlert__actions--two"
                            : ""
                    }`}
                >
                    {showCancel && (
                        <AdminButton
                            variant="secondary"
                            onClick={
                                onCancel
                            }
                            disabled={
                                loading
                            }
                        >
                            {
                                cancelLabel
                            }
                        </AdminButton>
                    )}

                    {onConfirm && (
                        <AdminButton
                            variant={
                                variant ===
                                "danger"
                                    ? "danger"
                                    : "primary"
                            }
                            loading={
                                loading
                            }
                            onClick={() =>
                                void onConfirm()
                            }
                        >
                            {
                                confirmLabel
                            }
                        </AdminButton>
                    )}

                    {!onConfirm && (
                        <AdminButton
                            variant="primary"
                            onClick={
                                onCancel
                            }
                        >
                            {
                                confirmLabel
                            }
                        </AdminButton>
                    )}
                </div>
            </section>
        </div>
    );
}