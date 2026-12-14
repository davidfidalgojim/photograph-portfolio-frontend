import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { trackPageView } from "../services/site/traffic";

export default function PublicTraffic() {
    const { pathname, search } = useLocation();
    const cleanPath = pathname.replace(/\/+$/, "") || "/";
    const detail = cleanPath.match(/^\/(topic|event|reportajes)\/([1-9]\d{0,9})(?:\/[^/]+)?$/);
    const path = detail
        ? "/" + detail[1] + "/" + detail[2]
        : ["/", "/clasica", "/events"].includes(cleanPath)
          ? cleanPath
          : null;

    useEffect(() => {
        if (!path) return;
        let recorded = false;
        function record() {
            if (recorded || document.visibilityState !== "visible") return;
            recorded = true;
            trackPageView(path!, search);
        }
        const timer = window.setTimeout(record, 0);
        document.addEventListener("visibilitychange", record);
        return () => {
            window.clearTimeout(timer);
            document.removeEventListener("visibilitychange", record);
        };
    }, [path, search]);

    return null;
}
