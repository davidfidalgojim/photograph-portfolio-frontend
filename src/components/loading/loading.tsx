export function Loading({ fullPage = false }: { fullPage?: boolean }) {
    return (
        <div className={fullPage ? "loading loading--full-page" : "loading"} role="status" aria-label="Cargando">
            <div className="loading__mark" aria-hidden="true">
                <img src="/icons/portfolio-logo.png" alt="" width="150" height="150" />
            </div>
        </div>
    );
}
