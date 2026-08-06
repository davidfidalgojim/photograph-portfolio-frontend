import type { HTMLAttributes, ReactNode } from "react";
import "./card.css";

interface CardProps extends HTMLAttributes<HTMLDivElement> {
    children: ReactNode;
    variant?: "default" | "elevated" | "outlined";
    padding?: "sm" | "md" | "lg";
}

export function Card({
                         children,
                         variant = "default",
                         padding = "md",
                         className = "",
                         ...props
                     }: CardProps) {
    return (
        <div
            className={[
                "portfolio-card",
                `portfolio-card--${variant}`,
                `portfolio-card--padding-${padding}`,
                className,
            ]
                .filter(Boolean)
                .join(" ")}
            {...props}
        >
            {children}
        </div>
    );
}