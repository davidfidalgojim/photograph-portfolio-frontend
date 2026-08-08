import {
    ArrowLeft,
    Check,
    CircleAlert,
    CircleHelp,
    ExternalLink,
    LoaderCircle,
    Mail,
    Pencil,
    Plus,
    RefreshCcw,
    Save,
    Share2,
    Trash2,
    X,
} from "lucide-react";

import {
    type FormEvent,
    useCallback,
    useState,
} from "react";

import {
    useNavigate,
} from "react-router-dom";

import {
    AdminButton,
} from "../../components/Button/AdminButton.tsx";

import {
    Alert,
} from "../../components/Alert/Alert.tsx";

import type {
    ISocialLink,
} from "../../services/social-link/ISocialLink.interfaces.ts";

import {
    useContactSettings,
} from "../../hooks/contact-settings/useContactSettings.ts";

import {
    useSocialLinks,
} from "../../hooks/social-links/useSocialLinks.ts";

import "./contact-settings-view.css";


/*
 * =========================================================
 * Lucide guide
 * =========================================================
 *
 * Está dentro de:
 *
 * public/documents/guia_nombre_icono_lucide.pdf
 *
 * En Vite, public se sirve desde "/".
 */

const LUCIDE_GUIDE_URL =
    "/documents/guia_nombre_icono_lucide.pdf";


/*
 * =========================================================
 * Social form
 * =========================================================
 */

interface SocialFormValues {
    name: string;

    lucide_icon: string;

    url: string;
}


const EMPTY_SOCIAL_FORM:
    SocialFormValues = {
    name:
        "",

    lucide_icon:
        "",

    url:
        "",
};


/*
 * =========================================================
 * Helpers
 * =========================================================
 */

function getErrorMessage(
    error:
    unknown,
): string {
    if (
        error instanceof
        Error
    ) {
        return error.message;
    }


    if (
        typeof error ===
        "string"
    ) {
        return error;
    }


    return (
        "Ha ocurrido un error inesperado."
    );
}


function isValidEmail(
    email:
    string,
): boolean {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
        email,
    );
}


function isValidHttpUrl(
    value:
    string,
): boolean {
    try {
        const url =
            new URL(
                value,
            );


        return (
            url.protocol ===
            "http:" ||
            url.protocol ===
            "https:"
        );
    } catch {
        return false;
    }
}


/*
 * =========================================================
 * Component
 * =========================================================
 */

export function ContactSettingsView() {
    const navigate =
        useNavigate();


    /*
     * =====================================================
     * Contact
     * =====================================================
     */

    const {
        settings,

        loading:
            contactLoading,

        saving:
            contactSaving,

        error:
            contactError,

        load:
            reloadContact,

        saveEmail,
    } =
        useContactSettings();


    /*
     * null significa:
     *
     * todavía estamos utilizando el valor
     * recibido desde settings.
     *
     * En cuanto el usuario escribe,
     * pasamos a utilizar el draft.
     */

    const [
        emailDraft,
        setEmailDraft,
    ] =
        useState<
            string |
            null
        >(
            null,
        );


    const [
        emailError,
        setEmailError,
    ] =
        useState<
            string |
            null
        >(
            null,
        );


    const [
        emailSaved,
        setEmailSaved,
    ] =
        useState(
            false,
        );


    const email =
        emailDraft ??
        settings?.email ??
        "";


    /*
     * =====================================================
     * Social links
     * =====================================================
     */

    const {
        socialLinks,

        loading:
            socialLinksLoading,

        creating,

        updatingId,

        deletingId,

        error:
            socialLinksError,

        load:
            reloadSocialLinks,

        createSocialLink,

        updateSocialLink,

        deleteSocialLink,
    } =
        useSocialLinks();


    /*
     * =====================================================
     * Create social
     * =====================================================
     */

    const [
        newSocial,
        setNewSocial,
    ] =
        useState<SocialFormValues>(
            EMPTY_SOCIAL_FORM,
        );


    const [
        newSocialError,
        setNewSocialError,
    ] =
        useState<
            string |
            null
        >(
            null,
        );


    /*
     * =====================================================
     * Edit social
     * =====================================================
     */

    const [
        editingId,
        setEditingId,
    ] =
        useState<
            number |
            null
        >(
            null,
        );


    const [
        editSocial,
        setEditSocial,
    ] =
        useState<SocialFormValues>(
            EMPTY_SOCIAL_FORM,
        );


    const [
        editSocialError,
        setEditSocialError,
    ] =
        useState<
            string |
            null
        >(
            null,
        );


    /*
     * =====================================================
     * Delete social
     * =====================================================
     */

    const [
        socialLinkToDelete,
        setSocialLinkToDelete,
    ] =
        useState<
            ISocialLink |
            null
        >(
            null,
        );


    /*
     * =====================================================
     * Derived
     * =====================================================
     */

    const generalLoading =
        contactLoading ||
        socialLinksLoading;


    /*
     * =====================================================
     * Reload
     * =====================================================
     */

    const handleReload =
        useCallback(
            async () => {
                await Promise.allSettled([
                    reloadContact(),
                    reloadSocialLinks(),
                ]);
            },
            [
                reloadContact,
                reloadSocialLinks,
            ],
        );


    /*
     * =====================================================
     * Save email
     * =====================================================
     */

    async function handleEmailSubmit(
        event:
        FormEvent<HTMLFormElement>,
    ) {
        event.preventDefault();


        const normalizedEmail =
            email.trim();


        setEmailSaved(
            false,
        );


        if (
            !normalizedEmail
        ) {
            setEmailError(
                "Introduce una dirección de correo electrónico.",
            );

            return;
        }


        if (
            !isValidEmail(
                normalizedEmail,
            )
        ) {
            setEmailError(
                "La dirección de correo electrónico no es válida.",
            );

            return;
        }


        setEmailError(
            null,
        );


        try {
            const updated =
                await saveEmail(
                    normalizedEmail,
                );


            setEmailDraft(
                updated.email,
            );


            setEmailSaved(
                true,
            );
        } catch {
            /*
             * El hook ya almacena
             * el error del servidor.
             */
        }
    }


    /*
     * =====================================================
     * Create social
     * =====================================================
     */

    async function handleCreateSocial(
        event:
        FormEvent<HTMLFormElement>,
    ) {
        event.preventDefault();


        const name =
            newSocial.name.trim();


        const lucideIcon =
            newSocial.lucide_icon.trim();


        const url =
            newSocial.url.trim();


        if (
            !name
        ) {
            setNewSocialError(
                "Introduce el nombre de la red social.",
            );

            return;
        }


        if (
            !lucideIcon
        ) {
            setNewSocialError(
                "Introduce el nombre del icono de Lucide.",
            );

            return;
        }


        if (
            !url ||
            !isValidHttpUrl(
                url,
            )
        ) {
            setNewSocialError(
                "Introduce un enlace válido que empiece por http:// o https://.",
            );

            return;
        }


        setNewSocialError(
            null,
        );


        try {
            const nextSortOrder =
                socialLinks.length ===
                0
                    ? 0
                    : Math.max(
                        ...socialLinks.map(
                            (
                                socialLink,
                            ) =>
                                socialLink.sort_order,
                        ),
                    ) +
                    1;


            await createSocialLink({
                name,

                lucide_icon:
                lucideIcon,

                url,

                is_active:
                    true,

                sort_order:
                nextSortOrder,
            });


            setNewSocial({
                ...EMPTY_SOCIAL_FORM,
            });
        } catch {
            /*
             * Error almacenado por hook.
             */
        }
    }


    /*
     * =====================================================
     * Start edit
     * =====================================================
     */

    function handleStartEdit(
        socialLink:
        ISocialLink,
    ) {
        setEditingId(
            socialLink.id,
        );


        setEditSocial({
            name:
            socialLink.name,

            lucide_icon:
            socialLink.lucide_icon,

            url:
            socialLink.url,
        });


        setEditSocialError(
            null,
        );
    }


    /*
     * =====================================================
     * Cancel edit
     * =====================================================
     */

    function handleCancelEdit() {
        if (
            updatingId !==
            null
        ) {
            return;
        }


        setEditingId(
            null,
        );


        setEditSocial({
            ...EMPTY_SOCIAL_FORM,
        });


        setEditSocialError(
            null,
        );
    }


    /*
     * =====================================================
     * Save edit
     * =====================================================
     */

    async function handleSaveEdit(
        event:
        FormEvent<HTMLFormElement>,
    ) {
        event.preventDefault();


        if (
            editingId ===
            null ||
            updatingId !==
            null
        ) {
            return;
        }


        const name =
            editSocial.name.trim();


        const lucideIcon =
            editSocial.lucide_icon.trim();


        const url =
            editSocial.url.trim();


        if (
            !name
        ) {
            setEditSocialError(
                "Introduce el nombre de la red social.",
            );

            return;
        }


        if (
            !lucideIcon
        ) {
            setEditSocialError(
                "Introduce el nombre del icono de Lucide.",
            );

            return;
        }


        if (
            !url ||
            !isValidHttpUrl(
                url,
            )
        ) {
            setEditSocialError(
                "Introduce un enlace válido que empiece por http:// o https://.",
            );

            return;
        }


        setEditSocialError(
            null,
        );


        try {
            await updateSocialLink(
                editingId,
                {
                    name,

                    lucide_icon:
                    lucideIcon,

                    url,
                },
            );


            setEditingId(
                null,
            );


            setEditSocial({
                ...EMPTY_SOCIAL_FORM,
            });
        } catch {
            /*
             * Error almacenado por hook.
             */
        }
    }


    /*
     * =====================================================
     * Delete alert
     * =====================================================
     */

    function openDeleteAlert(
        socialLink:
        ISocialLink,
    ) {
        setSocialLinkToDelete(
            socialLink,
        );
    }


    function closeDeleteAlert() {
        if (
            deletingId !==
            null
        ) {
            return;
        }


        setSocialLinkToDelete(
            null,
        );
    }


    async function handleConfirmDelete() {
        if (
            !socialLinkToDelete ||
            deletingId !==
            null
        ) {
            return;
        }


        try {
            await deleteSocialLink(
                socialLinkToDelete.id,
            );


            if (
                editingId ===
                socialLinkToDelete.id
            ) {
                setEditingId(
                    null,
                );


                setEditSocial({
                    ...EMPTY_SOCIAL_FORM,
                });
            }


            setSocialLinkToDelete(
                null,
            );
        } catch {
            /*
             * Error almacenado por hook.
             */
        }
    }


    /*
     * =====================================================
     * Render
     * =====================================================
     */

    return (
        <>
            {/* =================================================
                Delete alert
            ================================================= */}

            <Alert
                isOpen={
                    socialLinkToDelete !==
                    null
                }
                variant="danger"
                title="Eliminar red social"
                description={
                    socialLinkToDelete
                        ? `¿Seguro que quieres eliminar «${socialLinkToDelete.name}»? Esta acción no se puede deshacer.`
                        : undefined
                }
                confirmLabel="Eliminar red"
                cancelLabel="Cancelar"
                showCancel
                loading={
                    socialLinkToDelete !==
                    null &&
                    deletingId ===
                    socialLinkToDelete.id
                }
                closeOnOverlayClick={
                    deletingId ===
                    null
                }
                onCancel={
                    closeDeleteAlert
                }
                onConfirm={
                    handleConfirmDelete
                }
            >
                {socialLinksError && (
                    <div className="contactSettingsAdmin__deleteAlertError">
                        {getErrorMessage(
                            socialLinksError,
                        )}
                    </div>
                )}
            </Alert>


            <main className="contactSettingsAdmin">

                <div className="contactSettingsAdmin__container">

                    {/* =================================================
                        Back
                    ================================================= */}

                    <div className="contactSettingsAdmin__back">

                        <AdminButton
                            variant="secondary"
                            icon={
                                ArrowLeft
                            }
                            onClick={() =>
                                navigate(
                                    "/admin",
                                )
                            }
                        >
                            Volver al menú principal
                        </AdminButton>

                    </div>


                    {/* =================================================
                        Header
                    ================================================= */}

                    <header className="contactSettingsAdmin__header">

                        <div className="contactSettingsAdmin__heading">

                            <span className="contactSettingsAdmin__eyebrow">
                                Administración
                            </span>


                            <h1 className="contactSettingsAdmin__title">
                                Contacto y redes sociales
                            </h1>


                            <p className="contactSettingsAdmin__description">
                                Configura el correo electrónico
                                de contacto y las redes sociales
                                que aparecerán en la landing.
                            </p>

                        </div>


                        <div
                            className="contactSettingsAdmin__headerIcon"
                            aria-hidden="true"
                        >
                            <Share2
                                size={25}
                                strokeWidth={1.9}
                            />
                        </div>

                    </header>


                    {/* =================================================
                        Navigation
                    ================================================= */}

                    <nav
                        className="contactSettingsAdmin__navigation"
                        aria-label="Opciones de contacto"
                    >

                        <AdminButton
                            variant="secondary"
                            icon={
                                RefreshCcw
                            }
                            loading={
                                generalLoading
                            }
                            onClick={() =>
                                void handleReload()
                            }
                        >
                            Recargar datos
                        </AdminButton>

                    </nav>


                    {/* =================================================
                        Email
                    ================================================= */}

                    <section className="contactSettingsAdmin__section">

                        <div className="contactSettingsAdmin__sectionHeader">

                            <div className="contactSettingsAdmin__sectionHeading">

                                <div className="contactSettingsAdmin__sectionIcon">

                                    <Mail
                                        size={20}
                                        strokeWidth={1.9}
                                        aria-hidden="true"
                                    />

                                </div>


                                <div>

                                    <h2 className="contactSettingsAdmin__sectionTitle">
                                        Correo electrónico
                                    </h2>


                                    <p className="contactSettingsAdmin__sectionDescription">
                                        Dirección principal que
                                        utilizará la landing para
                                        contactar contigo.
                                    </p>

                                </div>

                            </div>

                        </div>


                        {contactLoading
                            ? (
                                <div className="contactSettingsAdmin__loading">

                                    <LoaderCircle
                                        size={20}
                                        className="contactSettingsAdmin__spinner"
                                        aria-hidden="true"
                                    />


                                    <span>
                                        Cargando configuración...
                                    </span>

                                </div>
                            )
                            : (
                                <form
                                    className="contactSettingsAdmin__emailForm"
                                    onSubmit={
                                        handleEmailSubmit
                                    }
                                    noValidate
                                >

                                    <div className="contactSettingsAdmin__field">

                                        <label htmlFor="contact-email">
                                            Email de contacto
                                        </label>


                                        <input
                                            id="contact-email"
                                            type="email"
                                            value={
                                                email
                                            }
                                            placeholder="hola@ejemplo.com"
                                            autoComplete="email"
                                            disabled={
                                                contactSaving
                                            }
                                            onChange={
                                                (
                                                    event,
                                                ) => {
                                                    setEmailDraft(
                                                        event.target.value,
                                                    );


                                                    setEmailError(
                                                        null,
                                                    );


                                                    setEmailSaved(
                                                        false,
                                                    );
                                                }
                                            }
                                        />


                                        {emailError && (
                                            <span
                                                className="contactSettingsAdmin__fieldError"
                                                role="alert"
                                            >
                                                {
                                                    emailError
                                                }
                                            </span>
                                        )}

                                    </div>


                                    <div className="contactSettingsAdmin__emailAction">

                                        <AdminButton
                                            type="submit"
                                            variant="primary"
                                            icon={
                                                Save
                                            }
                                            loading={
                                                contactSaving
                                            }
                                        >
                                            Guardar email
                                        </AdminButton>

                                    </div>


                                    {emailSaved && (
                                        <div className="contactSettingsAdmin__success">

                                            <Check
                                                size={16}
                                                strokeWidth={2.2}
                                                aria-hidden="true"
                                            />


                                            <span>
                                                Email actualizado correctamente
                                            </span>

                                        </div>
                                    )}

                                </form>
                            )}


                        {contactError && (
                            <div
                                className="contactSettingsAdmin__error"
                                role="alert"
                            >

                                <div className="contactSettingsAdmin__errorContent">

                                    <strong>
                                        No se ha podido cargar
                                        o guardar el correo
                                    </strong>


                                    <span>
                                        {getErrorMessage(
                                            contactError,
                                        )}
                                    </span>

                                </div>


                                <AdminButton
                                    variant="secondary"
                                    size="sm"
                                    icon={
                                        RefreshCcw
                                    }
                                    onClick={() =>
                                        void reloadContact()
                                    }
                                >
                                    Reintentar
                                </AdminButton>

                            </div>
                        )}

                    </section>


                    {/* =================================================
                        Social links
                    ================================================= */}

                    <section className="contactSettingsAdmin__section">

                        <div className="contactSettingsAdmin__sectionHeader">

                            <div className="contactSettingsAdmin__sectionHeading">

                                <div className="contactSettingsAdmin__sectionIcon">

                                    <Share2
                                        size={20}
                                        strokeWidth={1.9}
                                        aria-hidden="true"
                                    />

                                </div>


                                <div>

                                    <h2 className="contactSettingsAdmin__sectionTitle">
                                        Redes sociales
                                    </h2>


                                    <p className="contactSettingsAdmin__sectionDescription">
                                        Añade tantas redes como
                                        necesites indicando su nombre,
                                        icono Lucide y enlace.
                                    </p>

                                </div>

                            </div>


                            {!socialLinksLoading &&
                                !socialLinksError && (
                                    <span className="contactSettingsAdmin__counter">

                                        {
                                            socialLinks.length
                                        }

                                        {socialLinks.length ===
                                        1
                                            ? " red"
                                            : " redes"}

                                    </span>
                                )}

                        </div>


                        {/* =============================================
                            Create
                        ============================================= */}

                        <div className="contactSettingsAdmin__createBlock">

                            <div className="contactSettingsAdmin__subsectionHeader">

                                <div>

                                    <h3>
                                        Añadir red social
                                    </h3>


                                    <p>
                                        Completa los datos para
                                        añadir una nueva red.
                                    </p>

                                </div>

                            </div>


                            <form
                                className="contactSettingsAdmin__socialForm"
                                onSubmit={
                                    handleCreateSocial
                                }
                                noValidate
                            >

                                <div className="contactSettingsAdmin__field">

                                    <label htmlFor="new-social-name">
                                        Nombre
                                    </label>


                                    <input
                                        id="new-social-name"
                                        type="text"
                                        value={
                                            newSocial.name
                                        }
                                        placeholder="Instagram"
                                        maxLength={100}
                                        disabled={
                                            creating
                                        }
                                        onChange={
                                            (
                                                event,
                                            ) => {
                                                setNewSocial(
                                                    (
                                                        current,
                                                    ) => ({
                                                        ...current,

                                                        name:
                                                        event.target.value,
                                                    }),
                                                );


                                                setNewSocialError(
                                                    null,
                                                );
                                            }
                                        }
                                    />

                                </div>


                                <div className="contactSettingsAdmin__field">

                                    <div className="contactSettingsAdmin__labelRow">

                                        <label htmlFor="new-social-icon">
                                            Icono Lucide
                                        </label>


                                        <a
                                            href={
                                                LUCIDE_GUIDE_URL
                                            }
                                            target="_blank"
                                            rel="noreferrer"
                                            className="contactSettingsAdmin__help"
                                            aria-label="Abrir guía de nombres de iconos Lucide"
                                            title="Abrir guía de iconos Lucide"
                                        >
                                            <CircleHelp
                                                size={17}
                                                strokeWidth={2}
                                                aria-hidden="true"
                                            />
                                        </a>

                                    </div>


                                    <input
                                        id="new-social-icon"
                                        type="text"
                                        value={
                                            newSocial.lucide_icon
                                        }
                                        placeholder="Instagram"
                                        maxLength={100}
                                        disabled={
                                            creating
                                        }
                                        onChange={
                                            (
                                                event,
                                            ) => {
                                                setNewSocial(
                                                    (
                                                        current,
                                                    ) => ({
                                                        ...current,

                                                        lucide_icon:
                                                        event.target.value,
                                                    }),
                                                );


                                                setNewSocialError(
                                                    null,
                                                );
                                            }
                                        }
                                    />

                                </div>


                                <div className="contactSettingsAdmin__field">

                                    <label htmlFor="new-social-url">
                                        Enlace
                                    </label>


                                    <input
                                        id="new-social-url"
                                        type="url"
                                        value={
                                            newSocial.url
                                        }
                                        placeholder="https://instagram.com/usuario"
                                        disabled={
                                            creating
                                        }
                                        onChange={
                                            (
                                                event,
                                            ) => {
                                                setNewSocial(
                                                    (
                                                        current,
                                                    ) => ({
                                                        ...current,

                                                        url:
                                                        event.target.value,
                                                    }),
                                                );


                                                setNewSocialError(
                                                    null,
                                                );
                                            }
                                        }
                                    />

                                </div>


                                <div className="contactSettingsAdmin__createAction">

                                    <AdminButton
                                        type="submit"
                                        variant="primary"
                                        icon={
                                            Plus
                                        }
                                        loading={
                                            creating
                                        }
                                    >
                                        Añadir red
                                    </AdminButton>

                                </div>

                            </form>


                            {newSocialError && (
                                <div
                                    className="contactSettingsAdmin__validationError"
                                    role="alert"
                                >

                                    <CircleAlert
                                        size={17}
                                        aria-hidden="true"
                                    />


                                    <span>
                                        {
                                            newSocialError
                                        }
                                    </span>

                                </div>
                            )}

                        </div>


                        {/* =============================================
                            API error
                        ============================================= */}

                        {socialLinksError && (
                            <div
                                className="contactSettingsAdmin__error"
                                role="alert"
                            >

                                <div className="contactSettingsAdmin__errorContent">

                                    <strong>
                                        No se han podido gestionar
                                        las redes sociales
                                    </strong>


                                    <span>
                                        {getErrorMessage(
                                            socialLinksError,
                                        )}
                                    </span>

                                </div>


                                <AdminButton
                                    variant="secondary"
                                    size="sm"
                                    icon={
                                        RefreshCcw
                                    }
                                    onClick={() =>
                                        void reloadSocialLinks()
                                    }
                                >
                                    Reintentar
                                </AdminButton>

                            </div>
                        )}


                        {/* =============================================
                            List heading
                        ============================================= */}

                        <div className="contactSettingsAdmin__listHeader">

                            <div>

                                <h3>
                                    Redes configuradas
                                </h3>


                                <p>
                                    Edita el nombre, el icono
                                    o el enlace de cualquier red.
                                </p>

                            </div>

                        </div>


                        {/* =============================================
                            Loading
                        ============================================= */}

                        {socialLinksLoading && (
                            <div className="contactSettingsAdmin__loading">

                                <LoaderCircle
                                    size={20}
                                    className="contactSettingsAdmin__spinner"
                                    aria-hidden="true"
                                />


                                <span>
                                    Cargando redes sociales...
                                </span>

                            </div>
                        )}


                        {/* =============================================
                            Empty
                        ============================================= */}

                        {!socialLinksLoading &&
                            !socialLinksError &&
                            socialLinks.length ===
                            0 && (
                                <div className="contactSettingsAdmin__empty">

                                    <div className="contactSettingsAdmin__emptyIcon">

                                        <Share2
                                            size={24}
                                            strokeWidth={1.8}
                                            aria-hidden="true"
                                        />

                                    </div>


                                    <strong>
                                        No hay redes sociales
                                    </strong>


                                    <span>
                                        Utiliza el formulario superior
                                        para añadir la primera.
                                    </span>

                                </div>
                            )}


                        {/* =============================================
                            Social list
                        ============================================= */}

                        {!socialLinksLoading &&
                            socialLinks.length >
                            0 && (
                                <div className="contactSettingsAdmin__socialList">

                                    {socialLinks.map(
                                        (
                                            socialLink,
                                        ) => {
                                            const isEditing =
                                                editingId ===
                                                socialLink.id;


                                            const isUpdating =
                                                updatingId ===
                                                socialLink.id;


                                            const isDeleting =
                                                deletingId ===
                                                socialLink.id;


                                            /*
                                             * =================================
                                             * Edit mode
                                             * =================================
                                             */

                                            if (
                                                isEditing
                                            ) {
                                                return (
                                                    <form
                                                        key={
                                                            socialLink.id
                                                        }
                                                        className="contactSettingsAdmin__editCard"
                                                        onSubmit={
                                                            handleSaveEdit
                                                        }
                                                        noValidate
                                                    >

                                                        <div className="contactSettingsAdmin__editHeader">

                                                            <div>

                                                                <span className="contactSettingsAdmin__editEyebrow">
                                                                    Editando
                                                                </span>


                                                                <strong>
                                                                    {
                                                                        socialLink.name
                                                                    }
                                                                </strong>

                                                            </div>

                                                        </div>


                                                        <div className="contactSettingsAdmin__editFields">

                                                            <div className="contactSettingsAdmin__field">

                                                                <label>
                                                                    Nombre
                                                                </label>


                                                                <input
                                                                    type="text"
                                                                    value={
                                                                        editSocial.name
                                                                    }
                                                                    maxLength={100}
                                                                    disabled={
                                                                        isUpdating
                                                                    }
                                                                    onChange={
                                                                        (
                                                                            event,
                                                                        ) => {
                                                                            setEditSocial(
                                                                                (
                                                                                    current,
                                                                                ) => ({
                                                                                    ...current,

                                                                                    name:
                                                                                    event.target.value,
                                                                                }),
                                                                            );


                                                                            setEditSocialError(
                                                                                null,
                                                                            );
                                                                        }
                                                                    }
                                                                />

                                                            </div>


                                                            <div className="contactSettingsAdmin__field">

                                                                <div className="contactSettingsAdmin__labelRow">

                                                                    <label>
                                                                        Icono Lucide
                                                                    </label>


                                                                    <a
                                                                        href={
                                                                            LUCIDE_GUIDE_URL
                                                                        }
                                                                        target="_blank"
                                                                        rel="noreferrer"
                                                                        className="contactSettingsAdmin__help"
                                                                        aria-label="Abrir guía de nombres de iconos Lucide"
                                                                        title="Abrir guía de iconos Lucide"
                                                                    >
                                                                        <CircleHelp
                                                                            size={17}
                                                                            strokeWidth={2}
                                                                            aria-hidden="true"
                                                                        />
                                                                    </a>

                                                                </div>


                                                                <input
                                                                    type="text"
                                                                    value={
                                                                        editSocial.lucide_icon
                                                                    }
                                                                    maxLength={100}
                                                                    disabled={
                                                                        isUpdating
                                                                    }
                                                                    onChange={
                                                                        (
                                                                            event,
                                                                        ) => {
                                                                            setEditSocial(
                                                                                (
                                                                                    current,
                                                                                ) => ({
                                                                                    ...current,

                                                                                    lucide_icon:
                                                                                    event.target.value,
                                                                                }),
                                                                            );


                                                                            setEditSocialError(
                                                                                null,
                                                                            );
                                                                        }
                                                                    }
                                                                />

                                                            </div>


                                                            <div className="contactSettingsAdmin__field">

                                                                <label>
                                                                    Enlace
                                                                </label>


                                                                <input
                                                                    type="url"
                                                                    value={
                                                                        editSocial.url
                                                                    }
                                                                    disabled={
                                                                        isUpdating
                                                                    }
                                                                    onChange={
                                                                        (
                                                                            event,
                                                                        ) => {
                                                                            setEditSocial(
                                                                                (
                                                                                    current,
                                                                                ) => ({
                                                                                    ...current,

                                                                                    url:
                                                                                    event.target.value,
                                                                                }),
                                                                            );


                                                                            setEditSocialError(
                                                                                null,
                                                                            );
                                                                        }
                                                                    }
                                                                />

                                                            </div>

                                                        </div>


                                                        {editSocialError && (
                                                            <div
                                                                className="contactSettingsAdmin__validationError"
                                                                role="alert"
                                                            >

                                                                <CircleAlert
                                                                    size={17}
                                                                    aria-hidden="true"
                                                                />


                                                                <span>
                                                                    {
                                                                        editSocialError
                                                                    }
                                                                </span>

                                                            </div>
                                                        )}


                                                        <div className="contactSettingsAdmin__editActions">

                                                            <AdminButton
                                                                type="button"
                                                                variant="secondary"
                                                                size="sm"
                                                                icon={
                                                                    X
                                                                }
                                                                disabled={
                                                                    isUpdating
                                                                }
                                                                onClick={
                                                                    handleCancelEdit
                                                                }
                                                            >
                                                                Cancelar
                                                            </AdminButton>


                                                            <AdminButton
                                                                type="submit"
                                                                variant="primary"
                                                                size="sm"
                                                                icon={
                                                                    Save
                                                                }
                                                                loading={
                                                                    isUpdating
                                                                }
                                                            >
                                                                Guardar cambios
                                                            </AdminButton>

                                                        </div>

                                                    </form>
                                                );
                                            }


                                            /*
                                             * =================================
                                             * Normal mode
                                             * =================================
                                             */

                                            return (
                                                <article
                                                    key={
                                                        socialLink.id
                                                    }
                                                    className="contactSettingsAdmin__socialCard"
                                                >

                                                    <div className="contactSettingsAdmin__socialIcon">

                                                        <Share2
                                                            size={20}
                                                            strokeWidth={1.8}
                                                            aria-hidden="true"
                                                        />

                                                    </div>


                                                    <div className="contactSettingsAdmin__socialInfo">

                                                        <div className="contactSettingsAdmin__socialHeading">

                                                            <strong>
                                                                {
                                                                    socialLink.name
                                                                }
                                                            </strong>


                                                            <span className="contactSettingsAdmin__lucideBadge">
                                                                {
                                                                    socialLink.lucide_icon
                                                                }
                                                            </span>

                                                        </div>


                                                        <a
                                                            href={
                                                                socialLink.url
                                                            }
                                                            target="_blank"
                                                            rel="noreferrer"
                                                            className="contactSettingsAdmin__socialUrl"
                                                        >

                                                            <span>
                                                                {
                                                                    socialLink.url
                                                                }
                                                            </span>


                                                            <ExternalLink
                                                                size={14}
                                                                strokeWidth={1.9}
                                                                aria-hidden="true"
                                                            />

                                                        </a>

                                                    </div>


                                                    <div className="contactSettingsAdmin__rowActions">

                                                        <AdminButton
                                                            variant="secondary"
                                                            size="sm"
                                                            icon={
                                                                Pencil
                                                            }
                                                            disabled={
                                                                isDeleting
                                                            }
                                                            aria-label={
                                                                `Editar ${socialLink.name}`
                                                            }
                                                            title={
                                                                `Editar ${socialLink.name}`
                                                            }
                                                            onClick={() =>
                                                                handleStartEdit(
                                                                    socialLink,
                                                                )
                                                            }
                                                        />


                                                        <AdminButton
                                                            variant="danger"
                                                            size="sm"
                                                            icon={
                                                                Trash2
                                                            }
                                                            loading={
                                                                isDeleting
                                                            }
                                                            disabled={
                                                                deletingId !==
                                                                null &&
                                                                !isDeleting
                                                            }
                                                            aria-label={
                                                                `Eliminar ${socialLink.name}`
                                                            }
                                                            title={
                                                                `Eliminar ${socialLink.name}`
                                                            }
                                                            onClick={() =>
                                                                openDeleteAlert(
                                                                    socialLink,
                                                                )
                                                            }
                                                        />

                                                    </div>

                                                </article>
                                            );
                                        },
                                    )}

                                </div>
                            )}

                    </section>

                </div>

            </main>
        </>
    );
}