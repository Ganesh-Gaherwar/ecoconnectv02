import { SITE } from "../../lib/site";

export const metadata = { title: `Contact | ${SITE.name}` };

export default function ContactPage() {
  return (
    <main className="prose">
      <h1>Contact us</h1>
      <p className="lead">
        Email us at <a href={`mailto:${SITE.contactEmail}`}>{SITE.contactEmail}</a>.
      </p>

      <h2>NGO verification</h2>
      <p>Include your NGO name and registration number so we can find your application quickly.</p>

      <h2>Problem with an event</h2>
      <p>Send us the link to the event page and tell us what is wrong.</p>

      <h2>Privacy requests</h2>
      <p>
        To see, correct or delete the details we hold about you, email us from the address you used to
        sign up.
      </p>
    </main>
  );
}