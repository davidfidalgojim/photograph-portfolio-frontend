import "./contact-view.css";
import {ContactForm, type ContactFormValues} from "../../components/ContactForm/ContactForm.tsx";
import {H1, H3} from "../../components/Heading/Heading.tsx";
import {Card} from "../../components/Card/Card.tsx";

export function ContactView() {

    async function handleSubmit(values: ContactFormValues) {
        console.log("Contact form submitted:", values);
    }

    return (
        <main className="portfolio-contact-view">
            <section className="portfolio-contact-view__section">
                <div className="portfolio-contact-view__container">
                    <div className="portfolio-contact-view__content">
                        <div className="portfolio-contact-view__intro">
                            <span className="portfolio-contact-view__eyebrow">
                                Contact
                            </span>

                            <H1>
                                Let’s Build Something Great
                            </H1>

                            <p className="portfolio-contact-view__description">
                                Have a project in mind, a collaboration proposal,
                                or simply want to say hello? Send a message and
                                I’ll get back to you as soon as possible.
                            </p>
                        </div>

                        <div className="portfolio-contact-view__info">
                            <Card variant="outlined" padding="md">
                                <div className="portfolio-contact-view__info-item">
                                    <H3>Email</H3>

                                    <a
                                        className="portfolio-contact-view__link"
                                        href="mailto:hello@example.com"
                                    >
                                        hello@example.com
                                    </a>
                                </div>
                            </Card>

                            <Card variant="outlined" padding="md">
                                <div className="portfolio-contact-view__info-item">
                                    <H3>Location</H3>

                                    <p>
                                        Madrid, Spain
                                    </p>
                                </div>
                            </Card>

                            <Card variant="outlined" padding="md">
                                <div className="portfolio-contact-view__info-item">
                                    <H3>Availability</H3>

                                    <p>
                                        Open to freelance work, collaborations
                                        and selected full-time opportunities.
                                    </p>
                                </div>
                            </Card>
                        </div>
                    </div>

                    <div className="portfolio-contact-view__form-wrapper">
                        <ContactForm
                            title="Send a Message"
                            subtitle="Tell me about your project, timeline and goals."
                            submitLabel="Send message"
                            loadingLabel="Sending..."
                            onSubmit={handleSubmit}
                        />
                    </div>
                </div>
            </section>
        </main>
    );
}