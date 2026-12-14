import { Link, type LinkProps } from "react-router-dom";
import { trackTraffic } from "../services/site/traffic";

export default function ReportLink({
    reportId,
    ...props
}: LinkProps & { reportId: string | number }) {
    return (
        <Link
            {...props}
            onClick={(event) => {
                props.onClick?.(event);
                if (!event.defaultPrevented) trackTraffic("report_click", Number(reportId));
            }}
            onAuxClick={(event) => {
                props.onAuxClick?.(event);
                if (event.button === 1 && !event.defaultPrevented)
                    trackTraffic("report_click", Number(reportId));
            }}
        />
    );
}
