import Link from "next/link";
import { createClient } from "../lib/supabase/server";
import { markAllRead } from "../app/notifications/actions";

const TZ = "Asia/Kolkata";

type Note = {
  id: string;
  kind: string;
  event_id: string | null;
  title: string;
  body: string | null;
  created_at: string;
  read_at: string | null;
};
type Rem = { id: string; title: string; starts_at: string; place: string; cancelled: boolean };

export default async function Bell({ userId }: { userId: string }) {
  const supabase = await createClient();

  const { data: notes } = await supabase
    .from("notifications")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(15);
  const { data: regs } = await supabase
    .from("registrations")
    .select("events(id,title,starts_at,place,cancelled)")
    .eq("user_id", userId);

  const day = (d: Date) => d.toLocaleDateString("en-CA", { timeZone: TZ });
  const now = new Date();
  const today = day(now);
  const tomorrow = day(new Date(now.getTime() + 86400000));

  const reminders = ((regs ?? []) as unknown as { events: Rem | null }[])
    .map((r) => r.events)
    .filter(
      (e): e is Rem =>
        !!e &&
        !e.cancelled &&
        new Date(e.starts_at) > now &&
        [today, tomorrow].includes(day(new Date(e.starts_at)))
    )
    .sort((a, b) => a.starts_at.localeCompare(b.starts_at));

  const list = (notes ?? []) as Note[];
  const unread = list.filter((n) => !n.read_at).length;
  const count = unread + reminders.length;
  const timeOf = (iso: string) =>
    new Date(iso).toLocaleTimeString("en-IN", { timeZone: TZ, hour: "numeric", minute: "2-digit" });
  const dateOf = (iso: string) =>
    new Date(iso).toLocaleDateString("en-IN", { timeZone: TZ, day: "numeric", month: "short" });

  return (
    <details className="bell">
      <summary aria-label={count ? `Notifications, ${count} new` : "Notifications"}>
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
          <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
        </svg>
        {count > 0 && <span className="bell-badge">{count > 9 ? "9+" : count}</span>}
      </summary>

      <div className="bell-panel">
        <div className="bell-head">
          <b>Notifications</b>
          {unread > 0 && (
            <form action={markAllRead}>
              <button className="bell-link">Mark all read</button>
            </form>
          )}
        </div>

        {reminders.length === 0 && list.length === 0 && (
          <p className="bell-empty">
            Nothing new. Reminders for your events and updates from NGOs you follow will show up here.
          </p>
        )}

        {reminders.map((e) => (
          <Link key={e.id} href={`/events/${e.id}`} className="bell-item unread">
            <span className="bell-tag">
              Reminder: {day(new Date(e.starts_at)) === today ? "Today" : "Tomorrow"}, {timeOf(e.starts_at)}
            </span>
            <b>{e.title}</b>
            <span>{e.place}</span>
          </Link>
        ))}

        {list.map((n) => {
          const inner = (
            <>
              <b>{n.title}</b>
              {n.body && <span>{n.body}</span>}
              <span className="bell-when">{dateOf(n.created_at)}</span>
            </>
          );
          return n.event_id ? (
            <Link
              key={n.id}
              href={`/events/${n.event_id}`}
              className={`bell-item ${n.read_at ? "" : "unread"}`}
            >
              {inner}
            </Link>
          ) : (
            <div key={n.id} className={`bell-item ${n.read_at ? "" : "unread"}`}>
              {inner}
            </div>
          );
        })}
      </div>
    </details>
  );
}