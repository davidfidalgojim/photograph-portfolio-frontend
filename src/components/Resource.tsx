import { Loading } from "./loading/loading";
import { useEffect, useState, type ReactNode } from "react";

export function Resource<T>({
    load,
    children,
    fullPage = false,
    errorMetadata,
}: {
    load: (signal: AbortSignal) => Promise<T>;
    fullPage?: boolean;
    children: (value: T) => ReactNode;
    errorMetadata?: (error: unknown) => ReactNode;
}) {
    const [attempt, setAttempt] = useState(0);
    const [state, setState] = useState<{ value?: T; failure?: { error: unknown } }>({});
    useEffect(() => {
        const controller = new AbortController();
        load(controller.signal)
            .then((value) => {
                if (!controller.signal.aborted) setState({ value });
            })
            .catch((error: unknown) => {
                if (!controller.signal.aborted) setState({ failure: { error } });
            });
        return () => controller.abort();
    }, [load, attempt]);
    if (state.failure)
        return (
            <>
                {errorMetadata?.(state.failure.error)}
                <p role="alert">
                    No se pudo cargar el contenido.{" "}
                    <button
                        onClick={() => {
                            setState({});
                            setAttempt((a) => a + 1);
                        }}
                    >
                        Reintentar
                    </button>
                </p>
            </>
        );
    if (state.value === undefined) return <Loading fullPage={fullPage} />;
    return children(state.value);
}
