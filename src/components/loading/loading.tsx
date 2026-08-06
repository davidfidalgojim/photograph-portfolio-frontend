import "./loading.css";

type LoadingSize = "sm" | "md" | "lg";

interface LoadingProps {
    text?: string;
    size?: LoadingSize;
    fullPage?: boolean;
}

export function Loading({
                            text = "Cargando...",
                            size = "md",
                            fullPage = false,
                        }: LoadingProps) {
    return (
        <div className={fullPage ? "loading loading--fullPage" : "loading"}>
            <div className={`loading__spinner loading__spinner--${size}`} />
            {text && <p className="loading__text">{text}</p>}
        </div>
    );
}