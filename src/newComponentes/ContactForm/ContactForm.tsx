
import {
    useState,
    type FormEvent,
    type FormHTMLAttributes,
} from "react";

import {
    ArrowUpRight,
    CheckCircle2,
    CircleAlert,
    LoaderCircle,
} from "lucide-react";

import { Input } from "../Input/Input";
import { TextArea } from "../TextArea/TextArea";

import "./ContactForm.scss";

export interface ContactFormValues {
    name: string;
    email: string;
    subject: string;
    message: string;
}

type ContactFormErrors = Partial<
    Record<keyof ContactFormValues, string>
>;

interface ContactFormProps
    extends Omit<
        FormHTMLAttributes<HTMLFormElement>,
        "onSubmit"
    > {
    title?: string;
    subtitle?: string;
    submitLabel?: string;
    loadingLabel?: string;
    showSubject?: boolean;
    onSubmit?: (
        values: ContactFormValues
    ) => void | Promise<void>;
}

const INITIAL_VALUES: ContactFormValues = {
    name: "",
    email: "",
    subject: "",
    message: "",
};

function validateContactForm(
    values: ContactFormValues,
    showSubject: boolean
): ContactFormErrors {
    const errors: ContactFormErrors = {};

    if (!values.name.trim()) {
        errors.name = "El nombre es obligatorio.";
    }

    if (!values.email.trim()) {
        errors.email = "El correo electrónico es obligatorio.";
    } else if (
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)
    ) {
        errors.email = "Introduce un correo electrónico válido.";
    }

    if (showSubject && !values.subject.trim()) {
        errors.subject = "El asunto es obligatorio.";
    }

    if (!values.message.trim()) {
        errors.message = "El mensaje es obligatorio.";
    } else if (values.message.trim().length < 10) {
        errors.message =
            "El mensaje debe tener al menos 10 caracteres.";
    }

    if (values.name.trim() && (values.name.trim().length<2 || values.name.trim().length>100)) errors.name="Introduce entre 2 y 100 caracteres.";
    if (values.email.trim().length>254) errors.email="Introduce un correo de hasta 254 caracteres.";
    if (showSubject && (values.subject.trim().length<3 || values.subject.trim().length>150)) errors.subject="Introduce entre 3 y 150 caracteres.";
    if (values.message.trim().length>5000) errors.message="El mensaje admite hasta 5000 caracteres.";
    return errors;
}

export function ContactForm({
                                title = "Hablemos de tu proyecto",
                                subtitle = "Cuéntame tu idea y te responderé lo antes posible.",
                                submitLabel = "Enviar mensaje",
                                loadingLabel = "Enviando...",
                                showSubject = true,
                                className = "",
                                onSubmit,
                                ...props
                            }: ContactFormProps) {
    const [values, setValues] =
        useState<ContactFormValues>({ ...INITIAL_VALUES });

    const [errors, setErrors] =
        useState<ContactFormErrors>({});

    const [isSubmitting, setIsSubmitting] =
        useState(false);

    const [successMessage, setSuccessMessage] =
        useState<string | null>(null);

    const [submitError, setSubmitError] =
        useState<string | null>(null);

    function updateField(
        field: keyof ContactFormValues,
        value: string
    ) {
        setValues((current) => ({
            ...current,
            [field]: value,
        }));

        setErrors((current) => ({
            ...current,
            [field]: undefined,
        }));

        setSuccessMessage(null);
        setSubmitError(null);
    }

    async function handleSubmit(
        event: FormEvent<HTMLFormElement>
    ) {
        event.preventDefault();

        if (isSubmitting) return;

        const validationErrors = validateContactForm(
            values,
            showSubject
        );

        setErrors(validationErrors);
        setSuccessMessage(null);
        setSubmitError(null);

        if (Object.keys(validationErrors).length > 0) {
            return;
        }

        if (!onSubmit) {
            setSubmitError(
                "El servicio de contacto no está configurado."
            );
            return;
        }

        try {
            setIsSubmitting(true);

            await onSubmit({
                name: values.name.trim(),
                email: values.email.trim(),
                subject: showSubject
                    ? values.subject.trim()
                    : "",
                message: values.message.trim(),
            });

            setValues({ ...INITIAL_VALUES });
            setErrors({});
            setSuccessMessage(
                "¡Mensaje enviado correctamente! Gracias por contactar."
            );
        } catch (error) {
            setSubmitError(
                error instanceof Error && error.message
                    ? error.message
                    : "No se ha podido enviar el mensaje. Inténtalo de nuevo."
            );
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
        <div
            className={[
                "portfolio-contact-form-card",
                className,
            ]
                .filter(Boolean)
                .join(" ")}
        >
            <form
                {...props}
                className="portfolio-contact-form"
                onSubmit={handleSubmit}
                noValidate
                aria-busy={isSubmitting}
            >
                <div className="portfolio-contact-form__header">
                    <div className="portfolio-contact-form__headerTop">
                        <span className="portfolio-contact-form__headerLine" />

                        <span className="portfolio-contact-form__eyebrow">
              ENVÍA TU PROPUESTA
            </span>
                    </div>

                    <h3 className="portfolio-contact-form__title">
                        {title}
                    </h3>

                    {subtitle && (
                        <p className="portfolio-contact-form__subtitle">
                            {subtitle}
                        </p>
                    )}
                </div>

                <div className="portfolio-contact-form__fields">
                    <div className="portfolio-contact-form__grid">
                        <Input
                            label="Nombre"
                            name="name"
                            type="text"
                            placeholder="Tu nombre"
                            autoComplete="name"
                            value={values.name}
                            error={errors.name}
                            maxLength={120}
                            required
                            disabled={isSubmitting}
                            onChange={(event) =>
                                updateField("name", event.target.value)
                            }
                        />

                        <Input
                            label="Correo electrónico"
                            name="email"
                            type="email"
                            placeholder="tu@email.com"
                            autoComplete="email"
                            value={values.email}
                            error={errors.email}
                            maxLength={254}
                            required
                            disabled={isSubmitting}
                            onChange={(event) =>
                                updateField("email", event.target.value)
                            }
                        />
                    </div>

                    {showSubject && (
                        <Input
                            label="Asunto"
                            name="subject"
                            type="text"
                            placeholder="¿En qué puedo ayudarte?"
                            value={values.subject}
                            error={errors.subject}
                            maxLength={200}
                            required
                            disabled={isSubmitting}
                            onChange={(event) =>
                                updateField(
                                    "subject",
                                    event.target.value
                                )
                            }
                        />
                    )}

                    <TextArea
                        label="Tu mensaje"
                        name="message"
                        placeholder="Cuéntame los detalles de tu evento, sesión o propuesta de colaboración..."
                        rows={5}
                        value={values.message}
                        error={errors.message}
                        maxLength={10000}
                        required
                        disabled={isSubmitting}
                        onChange={(event) =>
                            updateField(
                                "message",
                                event.target.value
                            )
                        }
                    />
                </div>

                {successMessage && (
                    <div
                        className="portfolio-contact-form__feedback portfolio-contact-form__feedback--success"
                        role="status"
                    >
                        <CheckCircle2
                            size={18}
                            aria-hidden="true"
                        />

                        <span>{successMessage}</span>
                    </div>
                )}

                {submitError && (
                    <div
                        className="portfolio-contact-form__feedback portfolio-contact-form__feedback--error"
                        role="alert"
                    >
                        <CircleAlert
                            size={18}
                            aria-hidden="true"
                        />

                        <span>{submitError}</span>
                    </div>
                )}

                <div className="portfolio-contact-form__footer">
                    <button
                        className="portfolio-contact-form__button"
                        type="submit"
                        disabled={isSubmitting}
                    >
            <span>
              {isSubmitting
                  ? loadingLabel
                  : submitLabel}
            </span>

                        {isSubmitting ? (
                            <LoaderCircle
                                size={18}
                                className="portfolio-contact-form__spinner"
                                aria-hidden="true"
                            />
                        ) : (
                            <ArrowUpRight
                                size={19}
                                strokeWidth={1.8}
                                aria-hidden="true"
                            />
                        )}
                    </button>

                    <span className="portfolio-contact-form__footnote">
            Todos los campos son obligatorios.
          </span>
                </div>
            </form>
        </div>
    );
}
