import { createElement, type ComponentPropsWithoutRef, type ReactNode } from "react";
import "./heading.css";

type HeadingLevel = 1 | 2 | 3;
type HeadingTag = "h1" | "h2" | "h3";

interface HeadingProps extends ComponentPropsWithoutRef<"h1"> {
    level?: HeadingLevel;
    children: ReactNode;
}

const HEADING_TAGS: Record<HeadingLevel, HeadingTag> = {
    1: "h1",
    2: "h2",
    3: "h3",
};

export function Heading({
                            level = 1,
                            children,
                            className = "",
                            ...props
                        }: HeadingProps) {
    const tag = HEADING_TAGS[level];

    return createElement(
        tag,
        {
            className: `portfolio-heading portfolio-heading--h${level} ${className}`.trim(),
            ...props,
        },
        children,
    );
}

export function H1(props: Omit<HeadingProps, "level">) {
    return <Heading level={1} {...props} />;
}

export function H2(props: Omit<HeadingProps, "level">) {
    return <Heading level={2} {...props} />;
}

export function H3(props: Omit<HeadingProps, "level">) {
    return <Heading level={3} {...props} />;
}