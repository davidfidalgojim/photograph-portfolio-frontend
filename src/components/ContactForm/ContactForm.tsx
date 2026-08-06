import {
    useState,
    type FormEvent,
    type FormHTMLAttributes,
} from "react";
import "./contact-form.css";
import {Card} from "../Card/Card.tsx";
import {H2} from "../Heading/Heading.tsx";
import {Input} from "../Input/Input.tsx";
import {TextArea} from "../TextArea/TextArea.tsx";

export interface ContactFormValues {
    name: string;
    email: string;
    subject: string;
    message: string;
}

type ContactFormErrors = Partial<Record<keyof ContactFormValues, string>>;

interface ContactFormProps
    extends Omit<FormHTMLAttributes<HTMLFormElement>, "onSubmit"> {
    title?: string;
    subtitle?: string;
    submitLabel?: string;
    loadingLabel?: string;
    showSubject?: boolean;
    onSubmit?: (values: ContactFormValues) => void | Promise<void>;
}

const INITIAL_VALUES: ContactFormValues = {
    name: "",
    email: "",
    subject: "",
    message: "",
};

function validateContactForm(
    values: ContactFormValues,
    showSubject: boolean,
): ContactFormErrors {
    const errors: ContactFormErrors = {};

    if (!values.name.trim()) {
        errors.name = "Name is required.";
    }

    if (!values.email.trim()) {
        errors.email = "Email is required.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) {
        errors.email = "Enter a valid email address.";
    }

    if (showSubject && !values.subject.trim()) {
        errors.subject = "Subject is required.";
    }

    if (!values.message.trim()) {
        errors.message = "Message is required.";
    } else if (values.message.trim().length < 10) {
        errors.message = "Message must be at least 10 characters.";
    }

    return errors;
}

export function ContactForm({
                                title = "Contact",
                                subtitle = "Tell me about your project, idea or collaboration proposal.",
                                submitLabel = "Send message",
                                loadingLabel = "Sending...",
                                showSubject = true,
                                className = "",
                                onSubmit,
                                ...props
                            }: ContactFormProps) {
    const [values, setValues] = useState<ContactFormValues>(INITIAL_VALUES);
    const [errors, setErrors] = useState<ContactFormErrors>({});
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [successMessage, setSuccessMessage] = useState<string | null>(null);

    const updateField = (
        field: keyof ContactFormValues,
        value: string,
    ) => {
        setValues((currentValues) => ({
            ...currentValues,
            [field]: value,
        }));

        setErrors((currentErrors) => ({
            ...currentErrors,
            [field]: undefined,
        }));

        setSuccessMessage(null);
    };

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        const validationErrors = validateContactForm(values, showSubject);
        setErrors(validationErrors);

        if (Object.keys(validationErrors).length > 0) {
            return;
        }

        try {
            setIsSubmitting(true);

            await onSubmit?.(values);

            setValues(INITIAL_VALUES);
            setSuccessMessage("Message sent successfully.");
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
        <Card
            variant="elevated"
            padding="lg"
            className={`portfolio-contact-form-card ${className}`.trim()}
        >
            <form
                className="portfolio-contact-form"
                onSubmit={handleSubmit}
                noValidate
                {...props}
            >
                <div className="portfolio-contact-form__header">
                    <H2>{title}</H2>

                    {subtitle && (
                        <p className="portfolio-contact-form__subtitle">
                            {subtitle}
                        </p>
                    )}
                </div>

                <div className="portfolio-contact-form__grid">
                    <Input
                        label="Name"
                        name="name"
                        type="text"
                        placeholder="Your name"
                        value={values.name}
                        error={errors.name}
                        autoComplete="name"
                        onChange={(event) =>
                            updateField("name", event.target.value)
                        }
                    />

                    <Input
                        label="Email"
                        name="email"
                        type="email"
                        placeholder="you@example.com"
                        value={values.email}
                        error={errors.email}
                        autoComplete="email"
                        onChange={(event) =>
                            updateField("email", event.target.value)
                        }
                    />
                </div>

                {showSubject && (
                    <Input
                        label="Subject"
                        name="subject"
                        type="text"
                        placeholder="Project proposal"
                        value={values.subject}
                        error={errors.subject}
                        onChange={(event) =>
                            updateField("subject", event.target.value)
                        }
                    />
                )}

                <TextArea
                    label="Message"
                    name="message"
                    placeholder="Tell me a little bit about your project..."
                    value={values.message}
                    error={errors.message}
                    rows={6}
                    onChange={(event) =>
                        updateField("message", event.target.value)
                    }
                />

                <div className="portfolio-contact-form__footer">
                    {successMessage && (
                        <p className="portfolio-contact-form__success">
                            {successMessage}
                        </p>
                    )}

                    <button
                        className="portfolio-contact-form__button"
                        type="submit"
                        disabled={isSubmitting}
                    >
                        {isSubmitting ? loadingLabel : submitLabel}
                    </button>
                </div>
            </form>
        </Card>
    );
}