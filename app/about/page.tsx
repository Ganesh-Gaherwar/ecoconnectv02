import Link from "next/link";
import { SITE } from "../../lib/site";

export const metadata = { title: `About | ${SITE.name}` };

export default function AboutPage() {
  return (
    <main className="prose">
      <h1>About EcoConnect</h1>
      <p className="lead">
        Pune has many NGOs running clean-ups, plantation drives and beach trips. Most of them announce
        events in separate WhatsApp groups and social media pages. EcoConnect puts them in one place, so
        a volunteer can open one website and see what is happening this weekend.
      </p>

      <h2>What we do</h2>
      <ul>
        <li>NGOs post their events, with date, place, what to bring and how many volunteers they need.</li>
        <li>Volunteers browse events, join with one tap and see everything they have joined in one list.</li>
        <li>NGOs see who is coming, so they can plan and contact their volunteers.</li>
      </ul>

      <h2>How we check NGOs</h2>
      <p>
        An NGO cannot post events until our team approves it. Each NGO submits its registration number and
        a copy of its registration certificate. We review these before approval. This is a check of
        documents. It is not a guarantee about any event, so please read the event details and use your
        own judgement.
      </p>

      <h2>Who runs EcoConnect</h2>
      <p>EcoConnect is run by {SITE.operator}.</p>

      <h2>Get involved</h2>
      <p>
        <Link href="/#events">Find an event</Link> or{" "}
        <Link href="/register-ngo">register your NGO</Link>. Questions? See the{" "}
        <Link href="/faq">FAQ</Link> or <Link href="/contact">contact us</Link>.
      </p>
    </main>
  );
}