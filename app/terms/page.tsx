import { SITE } from "../../lib/site";

export const metadata = { title: `Terms | ${SITE.name}` };

export default function TermsPage() {
  return (
    <main className="prose">
      <h1>Terms of use</h1>
      <p className="updated">Last updated: December 2026</p>
      <p className="lead">
        By using {SITE.name} you agree to these terms. {SITE.operator} runs the service.
      </p>

      <h2>What EcoConnect is</h2>
      <p>
        EcoConnect is a platform that connects volunteers with NGOs. We do not organise the events. Each
        event is organised and run by the NGO that posted it.
      </p>

      <h2>Accounts</h2>
      <p>
        Give correct details and keep your password safe. You are responsible for activity on your
        account.
      </p>

      <h2>Volunteers</h2>
      <ul>
        <li>You take part in events at your own risk and should follow the NGO&rsquo;s instructions.</li>
        <li>Check the event details, location and what to bring before you go.</li>
        <li>Cancel your registration early if you cannot attend.</li>
      </ul>

      <h2>NGOs</h2>
      <ul>
        <li>Give accurate information, including your registration details.</li>
        <li>
          You are responsible for your events, including safety, required permissions from authorities and
          your volunteers&rsquo; wellbeing.
        </li>
        <li>Use volunteers&rsquo; names and phone numbers only to organise and communicate about your events.</li>
        <li>Upload only photos and logos you have the right to use.</li>
      </ul>

      <h2>Verification is not an endorsement</h2>
      <p>
        We review documents before approving an NGO. This does not guarantee any NGO or event, and we
        are not responsible for what NGOs do.
      </p>

      <h2>Removing content and accounts</h2>
      <p>
        We may remove content, cancel events or suspend accounts that break these terms, give false
        information or put people at risk.
      </p>

      <h2>Liability</h2>
      <p>
        To the extent allowed by law, {SITE.operator} is not liable for loss or injury arising from
        events organised by NGOs or from your use of the service.
      </p>

      <h2>Changes and law</h2>
      <p>
        We may update these terms. Continued use means you accept the changes. These terms are governed
        by the laws of India.
      </p>

      <h2>Contact</h2>
      <p>
        <a href={`mailto:${SITE.contactEmail}`}>{SITE.contactEmail}</a>
      </p>
    </main>
  );
}