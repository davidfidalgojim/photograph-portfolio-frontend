import { Loading } from "./loading/loading";
import {useEffect, useState, type ReactNode} from "react";

export function Resource<T>({load, children, fullPage = false}: {
    load: (signal: AbortSignal) => Promise<T>;
    fullPage?: boolean;
    children: (value: T) => ReactNode;
}) {
    const [attempt, setAttempt] = useState(0);
    const [state, setState] = useState<{value?: T; error?: boolean}>({});
    useEffect(() => {
        const controller = new AbortController();
        load(controller.signal).then(value => {
            if (!controller.signal.aborted) setState({value});
        }).catch(() => {
            if (!controller.signal.aborted) setState({error: true});
        });
        return () => controller.abort();
    }, [load, attempt]);
    if (state.error) return <p role="alert">No se pudo cargar el contenido. <button onClick={() => {setState({}); setAttempt(a => a + 1);}}>Reintentar</button></p>;
    if (state.value === undefined) return <Loading fullPage={fullPage} />;
    return children(state.value);
}
