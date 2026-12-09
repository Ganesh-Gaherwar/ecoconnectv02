import Link from "next/link";
import { SITE } from "../../lib/site";

export const metadata = { title: `FAQ | ${SITE.name}` };

const volunteers: [string, string][] = [
  [
    "Do I need an account to join an event?",
    "You can browse events without an account. To join an event you need a free account, so the NGO knows who is coming. You add your name and phone number once, and after that joining takes one tap.",
  ],
  [
    "Who can see my phone number?",
    "The NGO organising an event you join can see your name and phone number so they can contact you about that event. EcoConnect administrators can also see registrations when needed to run the service. See our Privacy page for details.",
  ],
  [
    "How do I cancel my registration?",
    "Open My events and press Cancel my registration on the event. Please do this early so the NGO can plan.",
  ],
  [
    "The event is full. What can I do?",
    "The button shows Event full when all spots are taken. There is no waiting list yet, so check back later or look at other events.",
  ],
  [
    "What if an event is cancelled?",
        "A cancelled event is marked Cancelled and cannot be joined. If you had registered, you will see an alert under the bell icon on the website. We do not send emails or phone messages yet, so check the bell and My events before you leave for an event.",
  ],
  [
    "Does it cost anything?",
    "Joining events through EcoConnect is free. Each event page lists what to bring. If an NGO needs anything else, such as transport, it should say so in the event details.",
  ],
];

const ngos: [string, string][] = [
  [
    "How do I register my NGO?",
    "Create an account, open Register NGO, fill in your details and upload your registration certificate (PDF or photo, up to 5 MB). Your application shows as Pending on your dashboard until our team approves or rejects it.",
  ],
  [
    "What do I need to apply?",
    "Your registration number (Trust, Society or Section 8 company), a copy of the certificate, your office address and a contact person.",
  ],
  [
    "Who can see my certificate?",
    "Only you and EcoConnect administrators. It is never shown on your public profile.",
  ],
  [
    "Can one NGO run different kinds of events?",
    "Yes. The type of work is chosen for each event, so you can post a river clean-up one week and a plantation drive the next.",
  ],
  [
    "Can I change or cancel an event?",
    "Yes, from your dashboard. You can cancel an upcoming event so volunteers see it is off. You can delete an event only if nobody has signed up yet. Past events stay on your profile as your record.",
  ],
  [
    "My application was rejected. What now?",
    "Your dashboard shows the reason. Fix the problem and apply again, or contact us if you think we made a mistake.",
  ],
];

function Group({ title, items }: { title: string; items: [string, string][] }) {
  return (
    <>
      <h2>{title}</h2>
      {items.map(([q, a]) => (
        <details key={q} className="faq">
          <summary>{q}</summary>
          <p>{a}</p>
        </details>
      ))}
    </>
  );
}

export default function FaqPage() {
  return (
    <main className="prose">
      <h1>Frequently asked questions</h1>
      <p className="lead">
        Cannot find your answer? <Link href="/contact">Contact us</Link>.
      </p>
      <Group title="For volunteers" items={volunteers} />
      <Group title="For NGOs" items={ngos} />
    </main>
  );
}