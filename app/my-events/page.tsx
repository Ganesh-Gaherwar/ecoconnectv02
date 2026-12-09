import { Suspense } from "react";
import Link from "next/link";
import { createClient } from "../../lib/supabase/server";
import { isLive } from "../../lib/events";
import EventCard from "../../components/EventCard";
import Avatar from "../../components/Avatar";

type Ngo = { id: string; name: string; logo_url: string | null };
type Ev = {
  id: string;
  title: string;
  type: string;
  starts_at: string;
  ends_at: string | null;
  place: string;
  capacity: number;
  bring: string | null;
  cancelled: boolean;
  cover_url?: string | null;
  ngos: Ngo | null;
};

async function List() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user)
    return (
      <div className="ev">
        <b>Log in to see your events.</b>
        <div style={{ marginTop: 12 }}>
          <Link href="/login?next=/my-events" className="btn btn-primary btn-sm">
            Log in
          </Link>
        </div>
      </div>
    );

  const { data: regs } = await supabase
    .from("registrations")
    .select("event_id, events(*, ngos(id,name,logo_url))")
    .eq("user_id", user.id);
  const events = ((regs ?? []) as unknown as { events: Ev | null }[])
    .map((r) => r.events)
    .filter((e): e is Ev => !!e);

  const { data: fol } = await supabase
    .from("follows")
    .select("ngos(id,name,logo_url)")
    .eq("user_id", user.id);
  const followed = ((fol ?? []) as unknown as { ngos: Ngo | null }[])
    .map((f) => f.ngos)
    .filter((n): n is Ngo => !!n);

  const joinedIds = new Set(events.map((e) => e.id));
  const { data: fevRaw } = followed.length
    ? await supabase
        .from("events")
        .select("*, ngos(id,name,logo_url)")
        .in("ngo_id", followed.map((n) => n.id))
        .order("starts_at")
        .limit(60)
    : { data: [] };
  const fromFollowed = ((fevRaw ?? []) as Ev[])
    .filter((e) => isLive(e) && !e.cancelled && !joinedIds.has(e.id))
    .slice(0, 6);

  const allIds = [...events.map((e) => e.id), ...fromFollowed.map((e) => e.id)];
  const { data: counts } = allIds.length
    ? await supabase.from("event_counts").select("*").in("event_id", allIds)
    : { data: [] };
  const joined = new Map((counts ?? []).map((c) => [c.event_id, c.joined]));

  const upcoming = events
    .filter((e) => isLive(e) && !e.cancelled)
    .sort((a, b) => a.starts_at.localeCompare(b.starts_at));
  const past = events
    .filter((e) => !isLive(e) || e.cancelled)
    .sort((a, b) => b.starts_at.localeCompare(a.starts_at));
  const attended = past.filter((e) => !e.cancelled).length;

  const sub = { fontSize: "1.25rem", fontWeight: 800, margin: "32px 0 14px" } as const;

  return (
    <>
      <div className="section-head">
        <h2>My events</h2>
        <p className="count">
          {events.length === 0
            ? "You have not joined any events yet."
            : `${upcoming.length} upcoming, ${attended} completed`}
        </p>
      </div>

      <h3 style={sub}>Upcoming</h3>
      {upcoming.length ? (
        <div className="egrid">
          {upcoming.map((e) => (
            <EventCard key={e.id} e={e} joined={joined.get(e.id) ?? 0} ngo={e.ngos} />
          ))}
        </div>
      ) : (
        <div className="ev">
          <b>Nothing coming up.</b>
          <p className="count">
            Find a drive near you in the{" "}
            <Link href="/#events" style={{ textDecoration: "underline" }}>
              events list
            </Link>
            .
          </p>
        </div>
      )}

      <h3 style={sub}>From NGOs you follow</h3>
      {followed.length === 0 ? (
        <div className="ev">
          <b>You are not following any NGO yet.</b>
          <p className="count">
            Open an NGO from the{" "}
            <Link href="/ngos" style={{ textDecoration: "underline" }}>
              NGOs page
            </Link>{" "}
            and press Follow to see its new events here.
          </p>
        </div>
      ) : (
        <>
          <div className="follow-pills">
            {followed.map((n) => (
              <Link key={n.id} href={`/ngos/${n.id}`} className="ngo-pill">
                <Avatar name={n.name} url={n.logo_url} size={28} />
                {n.name}
              </Link>
            ))}
          </div>
          {fromFollowed.length ? (
            <div className="egrid">
              {fromFollowed.map((e) => (
                <EventCard key={e.id} e={e} joined={joined.get(e.id) ?? 0} ngo={e.ngos} />
              ))}
            </div>
          ) : (
            <p className="count">No new events from these NGOs right now.</p>
          )}
        </>
      )}

      {past.length > 0 && (
        <>
          <h3 style={sub}>Past</h3>
          <div className="egrid">
            {past.map((e) => (
              <EventCard key={e.id} e={e} joined={joined.get(e.id) ?? 0} ngo={e.ngos} />
            ))}
          </div>
        </>
      )}
    </>
  );
}

export default function MyEventsPage() {
  return (
    <main className="container section">
      <Suspense fallback={<p>Loading your events...</p>}>
        <List />
      </Suspense>
    </main>
  );
}