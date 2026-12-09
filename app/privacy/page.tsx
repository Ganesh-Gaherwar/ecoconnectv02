import { SITE } from "../../lib/site";

export const metadata = { title: `Privacy | ${SITE.name}` };

export default function PrivacyPage() {
  return (
    <main className="prose">
      <h1>Privacy policy</h1>
      <p className="updated">Last updated: December 2026</p>
      <p className="lead">
        This page explains what {SITE.name} collects, why, and who can see it. {SITE.operator} runs the
        service.
      </p>

      <h2>What we collect</h2>
      <ul>
        <li>
                    <b>Volunteers:</b> your name, email address, mobile number, the events you join and the NGOs you follow.
        </li>
        <li>
          <b>NGOs:</b> organisation name, description, address, phone, email, social links, registration
          number, a copy of your registration certificate and your logo and event photos.
        </li>
        <li>
          <b>Technical data:</b> cookies that keep you logged in.
        </li>
      </ul>

      <h2>Why we use it</h2>
      <ul>
        <li>To let volunteers join events and let NGOs organise them.</li>
        <li>To verify NGOs before they can post events.</li>
        <li>To run, secure and improve the service, and to answer your questions.</li>
      </ul>

      <h2>Who can see it</h2>
      <ul>
        <li>
          The NGO organising an event sees the name and phone number of volunteers who join that event.
        </li>
        <li>NGO profile details, logos and event photos are public.</li>
        <li>Registration certificates are visible only to the NGO that uploaded it and our administrators.</li>
        <li>EcoConnect administrators can see account and registration data when needed to run the service.</li>
        <li>We use third-party services to host the website, database and file storage.</li>
      </ul>

      <h2>Your choices</h2>
      <ul>
        <li>Change your name and phone number any time in My profile.</li>
        <li>Cancel a registration in My events.</li>
        <li>
          To see or delete your data, email <a href={`mailto:${SITE.contactEmail}`}>{SITE.contactEmail}</a>.
        </li>
      </ul>
      <p>
        A phone number you gave when joining an event stays with that registration until it is cancelled
        or deleted, even if you later change your profile number.
      </p>

      <h2>Cookies</h2>
      <p>We use cookies only to keep you logged in.</p>

      <h2>Changes</h2>
      <p>We may update this page. The date at the top shows when it last changed.</p>

      <h2>Contact</h2>
      <p>
        <a href={`mailto:${SITE.contactEmail}`}>{SITE.contactEmail}</a>
      </p>
    </main>
  );
}