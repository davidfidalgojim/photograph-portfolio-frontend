import {
    LoaderCircle,
    type LucideIcon,
} from "lucide-react";
import type {
    ButtonHTMLAttributes,
    ReactNode,
} from "react";

import "./adminButton.css";

export type AdminButtonVariant =
    | "primary"
    | "secondary"
    | "danger"
    | "ghost";

export type AdminButtonSize =
    | "sm"
    | "md"
    | "lg";

export type AdminButtonIconPosition =
    | "left"
    | "right";

interface AdminButtonProps
    extends ButtonHTMLAttributes<HTMLButtonElement> {
    children?: ReactNode;

    icon?: LucideIcon;

    iconPosition?: AdminButtonIconPosition;

    variant?: AdminButtonVariant;

    size?: AdminButtonSize;

    loading?: boolean;

    fullWidth?: boolean;
}

export function AdminButton({
                                children,
                                icon: Icon,
                                iconPosition = "left",
                                variant = "primary",
                                size = "md",
                                loading = false,
                                fullWidth = false,
                                disabled,
                                className = "",
                                type = "button",
                                ...props
                            }: AdminButtonProps) {
    const isDisabled =
        disabled || loading;

    const classes = [
        "adminButton",
        `adminButton--${variant}`,
        `adminButton--${size}`,
        fullWidth
            ? "adminButton--fullWidth"
            : "",
        loading
            ? "adminButton--loading"
            : "",
        !children
            ? "adminButton--iconOnly"
            : "",
        className,
    ]
        .filter(Boolean)
        .join(" ");

    const iconSize =
        size === "sm"
            ? 16
            : size === "lg"
                ? 20
                : 18;

    const renderIcon = () => {
        if (loading) {
            return (
                <LoaderCircle
                    className="adminButton__spinner"
                    size={iconSize}
                    strokeWidth={2}
                    aria-hidden="true"
                />
            );
        }

        if (!Icon) {
            return null;
        }

        return (
            <Icon
                className="adminButton__icon"
                size={iconSize}
                strokeWidth={2}
                aria-hidden="true"
            />
        );
    };

    return (
        <button
            {...props}
            type={type}
            className={classes}
            disabled={isDisabled}
            aria-busy={
                loading
                    ? true
                    : undefined
            }
        >
            {iconPosition === "left" &&
                renderIcon()}

            {children && (
                <span className="adminButton__label">
                    {children}
                </span>
            )}

            {iconPosition === "right" &&
                renderIcon()}
        </button>
    );
}