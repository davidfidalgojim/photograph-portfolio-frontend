
import Header from "../../newComponentes/Header/Header.tsx";

import CategoriesSection, {
    type CategoryCardItem,
} from "../../newComponentes/CategoriesSection/CategoriesSection.tsx";

import FeaturedWorksSection, {
    type FeaturedWorkItem,
} from "../../newComponentes/FeaturedWorksSection/FeaturedWorksSection.tsx";

import LatestReportsSection, {
    type LatestReportItem,
} from "../../newComponentes/LatestReportsSection/LatestReportsSection.tsx";

import AboutSection from "../../newComponentes/AboutSection/AboutSection.tsx";

import type {
    ContactFormValues,
} from "../../newComponentes/ContactForm/ContactForm.tsx";
import ContactSection from "../../newComponentes/ContactSection/ContactSection.tsx";

interface LandingProps {
    onContactSubmit: (
        values: ContactFormValues
    ) => void | Promise<void>;
}

const CLOUDINARY_IMAGE =
    "https://res.cloudinary.com/uooyw7c7/image/upload/f_auto,q_auto,c_limit,w_900/v1791803462/portfolio/events/16/ixufqlwylerbwzuua7lb.webp";

const categories: CategoryCardItem[] = [
    {
        id: "camiones",
        name: "Camiones y circuitos",
        imageUrl: CLOUDINARY_IMAGE,
        href: "/categorias/camiones-y-circuitos",
    },
    {
        id: "rallyes",
        name: "Rallyes",
        imageUrl:
            "https://images.unsplash.com/photo-1514316454349-750a7fd3da3a?auto=format&fit=crop&w=900&q=80",
        href: "/categorias/rallyes",
    },
    {
        id: "conciertos",
        name: "Conciertos",
        imageUrl:
            "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?auto=format&fit=crop&w=900&q=80",
        href: "/categorias/conciertos",
    },
    {
        id: "tauromaquia",
        name: "Tauromaquia",
        imageUrl:
            "https://images.unsplash.com/photo-1517466787929-bc90951d0974?auto=format&fit=crop&w=900&q=80",
        href: "/categorias/tauromaquia",
    },
    {
        id: "otros-eventos",
        name: "Otros eventos",
        imageUrl:
            "https://images.unsplash.com/photo-1505236858219-8359eb29e329?auto=format&fit=crop&w=900&q=80",
        href: "/categorias/otros-eventos",
    },
];

const latestReportsMock: LatestReportItem[] = [
    {
        id: "1",
        title: "39º Gran Premio de España de Camiones – Jarama 2024",
        imageUrl: CLOUDINARY_IMAGE,
        href: "/reportajes/gran-premio-camiones-jarama",
        date: "12 OCT 2024",
        excerpt:
            "El Jarama volvió a rugir con un fin de semana inolvidable de camiones, velocidad y espectáculo.",
    },
    {
        id: "2",
        title: "II Rallye Comunidad de Madrid – El Molar 2026",
        imageUrl:
            "https://images.unsplash.com/photo-1514316454349-750a7fd3da3a?auto=format&fit=crop&w=1200&q=80",
        href: "/reportajes/rallye-comunidad-de-madrid",
        date: "28 SEP 2024",
        excerpt:
            "El Jarama volvió a rugir con un fin de semana cargado de emoción, velocidad y polvo en cada tramo.",
    },
    {
        id: "3",
        title: "Concierto Tere! – Sala Galileo Galilei",
        imageUrl:
            "https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&w=1200&q=80",
        href: "/reportajes/concierto-tere-galileo",
        date: "25 SEP 2024",
        excerpt:
            "El directo ofreció una atmósfera eléctrica, cercana y emotiva, con momentos intensos durante todo el concierto.",
    },
    {
        id: "4",
        title: "Certamen ‘Camino hacia Las Ventas’ 2026",
        imageUrl:
            "https://images.unsplash.com/photo-1517466787929-bc90951d0974?auto=format&fit=crop&w=1200&q=80",
        href: "/reportajes/camino-hacia-las-ventas",
        date: "02 OCT 2024",
        excerpt:
            "El ruedo acogió una cita marcada por la emoción, la tradición y una puesta en escena llena de fuerza visual.",
    },
];

const featuredWorksMock: FeaturedWorkItem[] = [
    {
        id: "1",
        title: "II Rallye Comunidad de Madrid",
        imageUrl:
            "https://images.unsplash.com/photo-1514316454349-750a7fd3da3a?auto=format&fit=crop&w=1400&q=80",
        href: "/reportajes/rallye-comunidad-madrid",
        slot: "main",
    },
    {
        id: "2",
        title: "Concierto en directo",
        imageUrl:
            "https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&w=1200&q=80",
        href: "/reportajes/concierto-directo",
        slot: "middleTop",
    },
    {
        id: "3",
        title: "Sesión acústica",
        imageUrl:
            "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?auto=format&fit=crop&w=1000&q=80",
        href: "/reportajes/sesion-acustica",
        slot: "middleBottomLeft",
    },
    {
        id: "4",
        title: "Tauromaquia",
        imageUrl:
            "https://images.unsplash.com/photo-1517466787929-bc90951d0974?auto=format&fit=crop&w=1000&q=80",
        href: "/reportajes/tauromaquia",
        slot: "middleBottomRight",
    },
    {
        id: "5",
        title: "Camiones y circuitos",
        imageUrl: CLOUDINARY_IMAGE,
        href: "/reportajes/camiones-circuitos",
        slot: "rightTop",
    },
    {
        id: "6",
        title: "Otros eventos",
        imageUrl:
            "https://images.unsplash.com/photo-1505236858219-8359eb29e329?auto=format&fit=crop&w=1200&q=80",
        href: "/reportajes/otros-eventos",
        slot: "rightBottom",
    },
];

export default function Landing({
                                    onContactSubmit,
                                }: LandingProps) {
    return (
        <main className="landing">
            <div id="inicio">
                <Header />
            </div>

            <div id="categorias">
                <CategoriesSection
                    categories={categories}
                    viewAllHref="/categorias"
                />
            </div>

            <div id="destacados">
                <FeaturedWorksSection
                    items={featuredWorksMock}
                    viewAllHref="/reportajes"
                />
            </div>

            <div id="reportajes">
                <LatestReportsSection
                    items={latestReportsMock}
                    viewAllHref="/reportajes"
                />
            </div>

            <AboutSection
                imageUrl="https://thumbs.dreamstime.com/b/coches-de-carreras-derrapando-en-la-pista-con-un-fot%C3%B3grafo-capturando-acci%C3%B3n-454372081.jpg"
            />

            <ContactSection
                onSubmit={onContactSubmit}
                location="Madrid, España"
                instagramUrl="https://www.instagram.com/javierfidalgo.photo/"
            />
        </main>
    );
}
