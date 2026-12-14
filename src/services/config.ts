export const backendOrigin = (import.meta.env.VITE_API_URL ?? "")
    .replace(/\/+$/, "")
    .replace(/\/api$/, "");
export const apiBase = backendOrigin + "/api";
