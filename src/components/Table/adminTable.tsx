import {
    Inbox,
    LoaderCircle,
    type LucideIcon,
} from "lucide-react";
import type {
    CSSProperties,
    ReactNode,
} from "react";

import "./adminTable.css";

export type AdminTableAlign =
    | "left"
    | "center"
    | "right";

export interface AdminTableColumn<T> {
    id: string;

    header: string;

    render: (
        item: T,
        index: number,
    ) => ReactNode;

    width?: string;

    align?: AdminTableAlign;

    hideOnTablet?: boolean;

    hideOnMobile?: boolean;
}

interface AdminTableProps<T> {
    columns: AdminTableColumn<T>[];

    data: T[];

    getRowKey: (
        item: T,
        index: number,
    ) => string | number;

    loading?: boolean;

    emptyTitle?: string;

    emptyDescription?: string;

    emptyIcon?: LucideIcon;

    ariaLabel?: string;

    onRowClick?: (
        item: T,
    ) => void;
}

export function AdminTable<T>({
                                  columns,
                                  data,
                                  getRowKey,
                                  loading = false,
                                  emptyTitle = "No hay datos",
                                  emptyDescription = "Todavía no hay elementos que mostrar.",
                                  emptyIcon: EmptyIcon = Inbox,
                                  ariaLabel = "Tabla de administración",
                                  onRowClick,
                              }: AdminTableProps<T>) {
    const getColumnClassName = (
        column: AdminTableColumn<T>,
    ) => {
        return [
            "adminTable__cell",
            `adminTable__cell--${column.align ?? "left"}`,
            column.hideOnTablet
                ? "adminTable__cell--hideTablet"
                : "",
            column.hideOnMobile
                ? "adminTable__cell--hideMobile"
                : "",
        ]
            .filter(Boolean)
            .join(" ");
    };

    if (loading) {
        return (
            <div className="adminTable__state">
                <span
                    className="adminTable__stateIcon adminTable__stateIcon--loading"
                    aria-hidden="true"
                >
                    <LoaderCircle
                        size={24}
                        strokeWidth={2}
                    />
                </span>

                <strong className="adminTable__stateTitle">
                    Cargando...
                </strong>

                <span className="adminTable__stateDescription">
                    Estamos obteniendo los datos.
                </span>
            </div>
        );
    }

    if (data.length === 0) {
        return (
            <div className="adminTable__state">
                <span
                    className="adminTable__stateIcon"
                    aria-hidden="true"
                >
                    <EmptyIcon
                        size={25}
                        strokeWidth={1.9}
                    />
                </span>

                <strong className="adminTable__stateTitle">
                    {emptyTitle}
                </strong>

                <span className="adminTable__stateDescription">
                    {emptyDescription}
                </span>
            </div>
        );
    }

    return (
        <div className="adminTable">
            <div className="adminTable__scroll">
                <table
                    className="adminTable__table"
                    aria-label={ariaLabel}
                >
                    <thead className="adminTable__head">
                    <tr>
                        {columns.map((column) => {
                            const style: CSSProperties | undefined =
                                column.width
                                    ? {
                                        width: column.width,
                                    }
                                    : undefined;

                            return (
                                <th
                                    key={column.id}
                                    scope="col"
                                    style={style}
                                    className={getColumnClassName(
                                        column,
                                    )}
                                >
                                    {column.header}
                                </th>
                            );
                        })}
                    </tr>
                    </thead>

                    <tbody className="adminTable__body">
                    {data.map(
                        (
                            item,
                            rowIndex,
                        ) => (
                            <tr
                                key={getRowKey(
                                    item,
                                    rowIndex,
                                )}
                                className={`adminTable__row ${
                                    onRowClick
                                        ? "adminTable__row--clickable"
                                        : ""
                                }`}
                                onClick={
                                    onRowClick
                                        ? () =>
                                            onRowClick(
                                                item,
                                            )
                                        : undefined
                                }
                                tabIndex={
                                    onRowClick
                                        ? 0
                                        : undefined
                                }
                                onKeyDown={
                                    onRowClick
                                        ? (
                                            event,
                                        ) => {
                                            if (
                                                event.key ===
                                                "Enter" ||
                                                event.key ===
                                                " "
                                            ) {
                                                event.preventDefault();

                                                onRowClick(
                                                    item,
                                                );
                                            }
                                        }
                                        : undefined
                                }
                            >
                                {columns.map(
                                    (
                                        column,
                                    ) => (
                                        <td
                                            key={
                                                column.id
                                            }
                                            className={getColumnClassName(
                                                column,
                                            )}
                                        >
                                            {column.render(
                                                item,
                                                rowIndex,
                                            )}
                                        </td>
                                    ),
                                )}
                            </tr>
                        ),
                    )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}