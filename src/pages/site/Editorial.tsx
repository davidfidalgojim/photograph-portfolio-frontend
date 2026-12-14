import { useEffect, useMemo, useState } from "react";

import { Navigate, useLocation } from "react-router-dom";

import Landing from "./Landing/Landing";

import { Resource } from "../../components/Resource";

import { getContact, sendContactRequest } from "../../services/site/editorial";

import { Meta } from "./EditorialContent";
import { homeCover, homeDescription, homeGraph, seoDescription } from "./seo";
import { portraitUrl } from "../../services/site/settings";

import About from "./About";

import { ContactForm } from "../../components/site/ContactForm/ContactForm";

import "./editorial.css";

const nav = [
    ["inicio", "Inicio"],
    ["categorias", "Categorías"],
    ["reportajes", "Reportajes"],
    ["sobre-mi", "Sobre mí"],
    ["contacto", "Contacto"],
];

function LandingPage() {
    const { hash } = useLocation();
    const [active, setActive] = useState("#inicio");
    const [contact, setContact] = useState<Awaited<ReturnType<typeof getContact>>>();
    useEffect(() => {
        const controller = new AbortController();
        getContact(controller.signal)
            .then((data) => {
                if (!controller.signal.aborted) setContact(data);
            })
            .catch(() => {});
        return () => controller.abort();
    }, []);
    useEffect(() => {
        if (!hash) return;
        const scroll = () => {
            const el = document.getElementById(hash.slice(1));
            if (!el) return false;
            el.scrollIntoView();
            return true;
        };
        if (scroll()) return;
        const observer = new MutationObserver(() => {
            if (scroll()) observer.disconnect();
        });
        observer.observe(document.querySelector("main")!, { subtree: true, childList: true });
        return () => observer.disconnect();
    }, [hash]);
    useEffect(() => {
        const update = () => {
            const sections = ["inicio", "categorias", "reportajes", "sobre-mi", "contacto"];
            const current =
                sections
                    .filter((id) => {
                        const el = document.getElementById(id);
                        return el && el.getBoundingClientRect().top <= 100;
                    })
                    .pop() || "inicio";
            setActive("#" + current);
        };
        update();
        window.addEventListener("scroll", update, { passive: true });
        window.addEventListener("resize", update);
        return () => {
            window.removeEventListener("scroll", update);
            window.removeEventListener("resize", update);
        };
    }, []);
    const socials = Object.fromEntries(
        (contact?.links || []).map((l) => [l.name.toLowerCase(), l.url]),
    );
    const description = seoDescription(contact?.editorial.seoDescription, homeDescription);
    const graph = useMemo(
        () =>
            homeGraph(description, {
                links: (contact?.links ?? []).map(({ url }) => url),
                email: contact?.email,
                portrait: contact?.editorial.portrait
                    ? portraitUrl(contact.editorial.portrait)
                    : undefined,
            }),
        [contact, description],
    );
    return (
        <div className="jf-site">
            <Meta
                title="Fotografía deportiva y editorial"
                canonicalPath="/"
                description={description}
                image={homeCover}
                imageAlt="Camiones de competición en circuito"
                graph={graph}
            />
            <main>
                <Landing socials={socials} activeHref={active} editorial={contact?.editorial} />
                <About />
                <section id="contacto" className="jf-landing-section">
                    <h2>Contacto</h2>
                    <div className="jf-contact">
                        <ContactForm
                            title={contact?.editorial.contactTitle || undefined}
                            subtitle={contact?.editorial.contactIntro || undefined}
                            onSubmit={async (values) => {
                                await sendContactRequest(values);
                            }}
                        />
                        <aside>
                            <h3>Otras vías de contacto</h3>
                            <Resource load={getContact}>
                                {({ email, links }) => (
                                    <>
                                        {email && <a href={"mailto:" + email}>{email}</a>}
                                        {links.map((l) => (
                                            <p key={l.id}>
                                                <a href={l.url}>{l.name}</a>
                                            </p>
                                        ))}
                                    </>
                                )}
                            </Resource>
                        </aside>
                    </div>
                </section>
            </main>
            <footer className="jf-bar">
                <span>© {new Date().getFullYear()} Javier Fidalgo Photography</span>
                <nav aria-label="Pie de página">
                    {nav.map(([id, label]) => (
                        <a href={"#" + id} key={id}>
                            {label}
                        </a>
                    ))}
                </nav>
                {contact?.links.map((l) => (
                    <a key={l.id} href={l.url}>
                        {l.name}
                    </a>
                ))}
            </footer>
        </div>
    );
}

export default function Editorial() {
    const { pathname, search, hash } = useLocation();
    if (
        ["/portfolio", "/buscar"].includes(pathname.replace(/\/$/, "")) ||
        (pathname === "/" && ["#portfolio", "#archivo"].includes(hash))
    ) {
        const params = new URLSearchParams(search);
        const category = params.get("tema") || params.get("categoria");
        return (
            <Navigate
                replace
                to={category && /^[1-9]\d*$/.test(category) ? "/topic/" + category : "/#categorias"}
            />
        );
    }
    if (pathname === "/") {
        const legacyReport = hash.match(/^#reportaje-(\d+)(?:-foto-(\d+))?$/);
        if (legacyReport) {
            const [, id, photoId] = legacyReport;
            return (
                <Navigate replace to={"/reportajes/" + id + (photoId ? "?foto=" + photoId : "")} />
            );
        }
        return <LandingPage />;
    }
    const section = pathname.slice(1).replace(/\/$/, "");
    const anchor = nav.some(([key]) => key === section) ? section : "inicio";
    return <Navigate replace to={{ pathname: "/", search, hash: "#" + anchor }} />;
}
