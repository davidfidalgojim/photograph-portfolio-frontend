
import {
    useCallback,
    useEffect,
    useRef,
    useState,
} from "react";

import type {
    FormEvent,
    TouchEvent,
} from "react";

import {
    FaInstagram,
    FaFacebookF,
    FaYoutube,
    FaTiktok,
} from "react-icons/fa6";

import {
    FiArrowLeft,
    FiArrowRight,
    FiMenu,
    FiSearch,
    FiX,
} from "react-icons/fi";
import "./Header.scss";
import {getHeroPhotos, type HeroPhoto} from "../../newServices/heroPhotos.service.ts";

export interface HeaderSocials {
    instagram?: string;
    facebook?: string;
    youtube?: string;
    tiktok?: string;
}

interface HeaderProps {
    socials?: HeaderSocials;
    activeHref?: string;
    autoPlay?: boolean;
    autoPlayInterval?: number;
}

const navigation = [
    { label: "Inicio", href: "/#inicio" },
    { label: "Portfolio", href: "/#categorias" },
    { label: "Reportajes", href: "/#reportajes" },
    { label: "Sobre mí", href: "/#sobre-mi" },
    { label: "Contacto", href: "/#contacto" },
];

const defaultSocials: HeaderSocials = {
    instagram: "https://www.instagram.com/javierfidalgo.photo/",
    tiktok: "https://www.tiktok.com/@javierfidalgo.photo",
};

const heroContent = {
    eyebrow: "Fotografía deportiva y editorial",
    title: "HISTORIAS\nCONTADAS\nEN IMÁGENES",
    description:
        "Deportes, motor, conciertos, personas y todo lo que ocurre en medio. Momentos que duran segundos para convertirse en imágenes que permanecen.",
    primaryButton: {
        label: "Ver portfolio",
        href: "/portfolio",
    },
    secondaryButton: {
        label: "Últimos reportajes",
        href: "/reportajes",
    },
};

export default function Header({
                                   socials = defaultSocials,
                                   activeHref = "/",
                                   autoPlay = true,
                                   autoPlayInterval = 7000,
                               }: HeaderProps) {
    const [photos, setPhotos] = useState<HeroPhoto[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const [activeIndex, setActiveIndex] = useState(0);
    const [menuOpen, setMenuOpen] = useState(false);
    const [searchOpen, setSearchOpen] = useState(false);
    const [searchValue, setSearchValue] = useState("");
    const [isPaused, setIsPaused] = useState(false);

    const touchStartX = useRef<number | null>(null);
    const menuButtonRef = useRef<HTMLButtonElement | null>(null);

    const slideCount = photos.length;

    const currentIndex = Math.min(
        activeIndex,
        Math.max(slideCount - 1, 0)
    );

    const loadPhotos = useCallback(
        async (signal: AbortSignal) => {
            try {
                setLoading(true);
                setError(null);

                const data = await getHeroPhotos(signal);

                if (signal.aborted) return;

                setPhotos(data);
                setActiveIndex(0);
            } catch (err) {
                if (signal.aborted) return;

                setError(
                    err instanceof Error
                        ? err.message
                        : "No se pudieron cargar las fotografías."
                );
            } finally {
                if (!signal.aborted) {
                    setLoading(false);
                }
            }
        },
        []
    );

    useEffect(() => {
        const controller = new AbortController();

        void loadPhotos(controller.signal);

        return () => controller.abort();
    }, [loadPhotos]);

    useEffect(() => {
        if (
            !autoPlay ||
            isPaused ||
            menuOpen ||
            searchOpen ||
            slideCount <= 1
        ) {
            return;
        }

        const interval = window.setInterval(() => {
            setActiveIndex(
                (previous) => (previous + 1) % slideCount
            );
        }, Math.max(autoPlayInterval, 1000));

        return () => window.clearInterval(interval);
    }, [
        autoPlay,
        autoPlayInterval,
        isPaused,
        menuOpen,
        searchOpen,
        slideCount,
    ]);

    useEffect(() => {
        function handleKeyDown(event: KeyboardEvent) {
            if (event.key === "Escape") {
                setMenuOpen(false);
                setSearchOpen(false);
            }
        }

        window.addEventListener("keydown", handleKeyDown);

        return () => {
            window.removeEventListener("keydown", handleKeyDown);
        };
    }, []);

    useEffect(() => {
        if (!menuOpen) return;

        function handleResize() {
            if (window.innerWidth > 1024) {
                setMenuOpen(false);
            }
        }

        window.addEventListener("resize", handleResize);

        return () => {
            window.removeEventListener("resize", handleResize);
        };
    }, [menuOpen]);

    const goToSlide = useCallback(
        (index: number) => {
            if (slideCount <= 0) return;

            setActiveIndex(
                ((index % slideCount) + slideCount) % slideCount
            );
        },
        [slideCount]
    );

    const nextSlide = () => {
        goToSlide(currentIndex + 1);
    };

    const previousSlide = () => {
        goToSlide(currentIndex - 1);
    };

    const closeMenu = () => {
        setMenuOpen(false);
    };

    const toggleMenu = () => {
        setMenuOpen((previous) => !previous);
        setSearchOpen(false);
    };

    const toggleSearch = () => {
        setSearchOpen((previous) => !previous);
        setMenuOpen(false);
    };

    const handleSearch = (
        event: FormEvent<HTMLFormElement>
    ) => {
        event.preventDefault();

        const query = searchValue.trim();

        if (!query) return;

        window.location.assign(
            `/buscar?q=${encodeURIComponent(query)}`
        );
    };

    const handleTouchStart = (
        event: TouchEvent<HTMLElement>
    ) => {
        touchStartX.current = event.touches[0].clientX;
    };

    const handleTouchEnd = (
        event: TouchEvent<HTMLElement>
    ) => {
        if (touchStartX.current === null) return;

        const difference =
            touchStartX.current -
            event.changedTouches[0].clientX;

        touchStartX.current = null;

        if (Math.abs(difference) < 50) return;

        if (difference > 0) {
            nextSlide();
        } else {
            previousSlide();
        }
    };

    const socialItems = [
        {
            name: "Instagram",
            href: socials.instagram,
            icon: <FaInstagram />,
        },
        {
            name: "Facebook",
            href: socials.facebook,
            icon: <FaFacebookF />,
        },
        {
            name: "YouTube",
            href: socials.youtube,
            icon: <FaYoutube />,
        },
        {
            name: "TikTok",
            href: socials.tiktok,
            icon: <FaTiktok />,
        },
    ].filter(
        (
            social
        ): social is typeof social & { href: string } =>
            Boolean(social.href)
    );

    return (
        <header className="photo-header">
            <nav
                className="photo-header__navbar"
                aria-label="Navegación principal"
            >
                <div className="photo-header__nav-inner">
                    <a
                        href="/"
                        className="photo-header__logo"
                        aria-label="Javier Fidalgo Photography - Inicio"
                        onClick={() => {
                            closeMenu();
                            setSearchOpen(false);
                        }}
                    >
            <span className="photo-header__logo-name">
              JAVIER FIDALGO
            </span>

                        <span className="photo-header__logo-subtitle">
              PHOTOGRAPHY
            </span>
                    </a>

                    <div
                        id="photo-header-navigation"
                        className={`photo-header__navigation ${
                            menuOpen
                                ? "photo-header__navigation--open"
                                : ""
                        }`}
                    >
                        <ul className="photo-header__nav-list">
                            {navigation.map((item) => (
                                <li
                                    key={item.href}
                                    className="photo-header__nav-item"
                                >
                                    <a
                                        href={item.href}
                                        className={`photo-header__nav-link ${
                                            activeHref === item.href
                                                ? "photo-header__nav-link--active"
                                                : ""
                                        }`}
                                        aria-current={
                                            activeHref === item.href
                                                ? "page"
                                                : undefined
                                        }
                                        onClick={closeMenu}
                                    >
                                        {item.label}
                                    </a>
                                </li>
                            ))}
                        </ul>

                        <div className="photo-header__mobile-socials">
                            {socialItems.map((social) => (
                                <a
                                    key={social.name}
                                    href={social.href}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    aria-label={social.name}
                                    onClick={closeMenu}
                                >
                                    {social.icon}
                                </a>
                            ))}
                        </div>
                    </div>

                    <div className="photo-header__actions">
                        <div className="photo-header__socials">
                            {socialItems.map((social) => (
                                <a
                                    key={social.name}
                                    href={social.href}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    aria-label={social.name}
                                    title={social.name}
                                    className="photo-header__social-link"
                                >
                                    {social.icon}
                                </a>
                            ))}
                        </div>

                        <button
                            type="button"
                            className="photo-header__icon-button photo-header__search-toggle"
                            onClick={toggleSearch}
                            aria-label={
                                searchOpen
                                    ? "Cerrar buscador"
                                    : "Abrir buscador"
                            }
                            aria-expanded={searchOpen}
                            aria-controls="photo-header-search"
                        >
                            {searchOpen ? (
                                <FiX />
                            ) : (
                                <FiSearch />
                            )}
                        </button>

                        <button
                            ref={menuButtonRef}
                            type="button"
                            className={`photo-header__icon-button photo-header__menu-toggle ${
                                menuOpen
                                    ? "photo-header__menu-toggle--open"
                                    : ""
                            }`}
                            onClick={toggleMenu}
                            aria-label={
                                menuOpen
                                    ? "Cerrar menú de navegación"
                                    : "Abrir menú de navegación"
                            }
                            aria-expanded={menuOpen}
                            aria-controls="photo-header-navigation"
                        >
                            {menuOpen ? (
                                <FiX />
                            ) : (
                                <FiMenu />
                            )}
                        </button>
                    </div>
                </div>

                {searchOpen && (
                    <form
                        id="photo-header-search"
                        className="photo-header__search"
                        onSubmit={handleSearch}
                        role="search"
                    >
                        <input
                            type="search"
                            value={searchValue}
                            onChange={(event) =>
                                setSearchValue(event.target.value)
                            }
                            placeholder="Buscar reportajes..."
                            aria-label="Buscar reportajes"
                            autoFocus
                            required
                        />

                        <button
                            type="submit"
                            aria-label="Realizar búsqueda"
                        >
                            <FiArrowRight />
                        </button>
                    </form>
                )}
            </nav>

            <section
                className="photo-header__hero"
                aria-label="Fotografías destacadas"
                onMouseEnter={() => setIsPaused(true)}
                onMouseLeave={() => setIsPaused(false)}
                onTouchStart={handleTouchStart}
                onTouchEnd={handleTouchEnd}
            >
                <div className="photo-header__slides">
                    {photos.map((photo, index) => (
                        <div
                            key={photo.id}
                            className={`photo-header__slide ${
                                index === currentIndex
                                    ? "photo-header__slide--active"
                                    : ""
                            }`}
                            aria-hidden={index !== currentIndex}
                        >
                            <img
                                src={photo.imageUrl}
                                alt=""
                                className="photo-header__image"
                                loading={index === 0 ? "eager" : "lazy"}
                                fetchPriority={
                                    index === 0 ? "high" : "auto"
                                }
                                decoding="async"
                            />
                        </div>
                    ))}
                </div>

                <div className="photo-header__overlay" />

                <div className="photo-header__hero-inner">
                    <div className="photo-header__content">
            <span className="photo-header__eyebrow">
              {heroContent.eyebrow}
            </span>

                        <h1 className="photo-header__title">
                            {heroContent.title}
                        </h1>

                        <p className="photo-header__description">
                            {heroContent.description}
                        </p>

                        <div className="photo-header__buttons">
                            <a
                                href={heroContent.primaryButton.href}
                                className="photo-header__button photo-header__button--primary"
                            >
                <span>
                  {heroContent.primaryButton.label}
                </span>

                                <FiArrowRight aria-hidden="true" />
                            </a>

                            <a
                                href={heroContent.secondaryButton.href}
                                className="photo-header__button photo-header__button--secondary"
                            >
                                {heroContent.secondaryButton.label}
                            </a>
                        </div>

                        {!loading && error && (
                            <span
                                className="photo-header__status"
                                role="status"
                            >
                No se pudieron cargar las fotografías.
              </span>
                        )}

                        {!loading &&
                            !error &&
                            slideCount === 0 && (
                                <span
                                    className="photo-header__status"
                                    role="status"
                                >
                  Próximamente, nuevas fotografías.
                </span>
                            )}
                    </div>
                </div>

                {slideCount > 1 && (
                    <div className="photo-header__footer">
                        <div className="photo-header__counter">
              <span>
                {String(currentIndex + 1).padStart(
                    2,
                    "0"
                )}
              </span>

                            <span className="photo-header__counter-muted">
                /
              </span>

                            <span className="photo-header__counter-muted">
                {String(slideCount).padStart(
                    2,
                    "0"
                )}
              </span>
                        </div>

                        <div
                            className="photo-header__indicators"
                            aria-label="Seleccionar fotografía"
                        >
                            {photos.map((photo, index) => (
                                <button
                                    key={photo.id}
                                    type="button"
                                    className={`photo-header__indicator ${
                                        index === currentIndex
                                            ? "photo-header__indicator--active"
                                            : ""
                                    }`}
                                    onClick={() => goToSlide(index)}
                                    aria-label={`Mostrar fotografía ${index + 1}: ${
                                        photo.alt ?? "Sin descripción"
                                    }`}
                                    aria-current={
                                        index === currentIndex
                                            ? "true"
                                            : undefined
                                    }
                                />
                            ))}
                        </div>

                        <div className="photo-header__arrows">
                            <button
                                type="button"
                                onClick={previousSlide}
                                aria-label="Fotografía anterior"
                            >
                                <FiArrowLeft />
                            </button>

                            <button
                                type="button"
                                onClick={nextSlide}
                                aria-label="Fotografía siguiente"
                            >
                                <FiArrowRight />
                            </button>
                        </div>
                    </div>
                )}
            </section>
        </header>
    );
}
