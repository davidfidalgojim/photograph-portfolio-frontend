import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";

import "./i18n";

import { AuthProvider } from "./context/AuthProvider";
import App from "./App";

import "./App.css";
import "./index.css";

const rootElement =
    document.getElementById("root");

if (!rootElement) {
    throw new Error(
        'No existe el elemento con id "root".',
    );
}

createRoot(rootElement).render(
    <StrictMode>
        <BrowserRouter>
            <AuthProvider>
                <App />
            </AuthProvider>
        </BrowserRouter>
    </StrictMode>,
);