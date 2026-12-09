import { Suspense } from "react";
import Link from "next/link";
import { createClient } from "../../../lib/supabase/server";
import { dateParts, fmt, isLive, isToday } from "../../../lib/events";
import EventActions from "../../../components/EventActions";
import EventCover from "../../../components/EventCover";
import EventCard from "../../../components/EventCard";
import Avatar from "../../../components/Avatar";

type Ngo = {
  id: string;
  name: string;
  about: string | null;
  logo_url: string | null;
  phone: string | null;
  email: string | null;
};
type Ev = {
  id: string;
  ngo_id: string;
  title: string;
  type: string;
  starts_at: string;
  ends_at: string | null;
  place: string;
  capacity: number;
  bring: string | null;
  cancelled: boolean;
  cover_url: string | null;
  description: string | null;
  meeting_point: string | null;
  kg_waste: number | null;
  trees_planted: number | null;
  report_text: string | null;
  ngos: Ngo | null;
};

function calendarUrl(e: Ev) {
  const start = new Date(e.starts_at);
  const end = e.ends_at ? new Date(e.ends_at) : new Date(start.getTime() + 3 * 3600 * 1000);
  const f = (d: Date) => d.toISOString().replace(/[-:]|\.\d{3}/g, "");
  const details = [
    e.description,
    e.meeting_point ? `Meeting point: ${e.meeting_point}` : "",
    e.bring ? `Bring: ${e.bring}` : "",
    e.ngos ? `Organised by ${e.ngos.name} on EcoConnect` : "",
  ]
    .filter(Boolean)
    .join("\n\n");
  const p = new URLSearchParams({
    action: "TEMPLATE",
    text: e.title,
    dates: `${f(start)}/${f(end)}`,
    details,
    location: e.place,
  });
  return `https://calendar.google.com/calendar/render?${p.toString()}`;
}

async function Detail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();

  const { data } = await supabase
    .from("events")
    .select("*, ngos(id,name,about,logo_url,phone,email)")
    .eq("id", id)
    .maybeSingle();
  const e = data as Ev | null;

  if (!e)
    return (
      <div className="ev" style={{ marginTop: 20 }}>
        <b>This event was not found.</b>
        <p className="count">
          It may have been removed.{" "}
          <Link href="/#events" style={{ textDecoration: "underline" }}>
            See all events
          </Link>
          .
        </p>
      </div>
    );

  const { data: c } = await supabase
    .from("event_counts")
    .select("joined")
    .eq("event_id", id)
    .maybeSingle();
  const joined = c?.joined ?? 0;

  const { data: att } = await supabase
    .from("event_attended")
    .select("attended")
    .eq("event_id", id)
    .maybeSingle();
  const took = (att?.attended ?? 0) > 0 ? (att?.attended as number) : joined;

  const { data: moreRaw } = await supabase
    .from("events")
    .select("*, ngos(id,name,logo_url)")
    .eq("ngo_id", e.ngo_id)
    .neq("id", id)
    .order("starts_at")
    .limit(30);
  const more = (moreRaw ?? []).filter((x) => isLive(x) && !x.cancelled).slice(0, 3);
  const { data: moreCounts } = more.length
    ? await supabase
        .from("event_counts")
        .select("*")
        .in("event_id", more.map((x) => x.id))
    : { data: [] };
  const mj = new Map((moreCounts ?? []).map((x) => [x.event_id, x.joined]));

  const live = isLive(e);
  const hasReport = !!e.report_text || e.kg_waste != null || e.trees_planted != null;
  const today = live && !e.cancelled && isToday(e.starts_at);
  const open = live && !e.cancelled;
  const p = dateParts(e.starts_at);
  const when = fmt(e.starts_at);
  const left = e.capacity - joined;
  const pct = Math.min(100, Math.round((joined / e.capacity) * 100));
  const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(e.place)}`;
  const ngo = e.ngos;

  return (
    <>
      <div className="d-cover">
        <EventCover type={e.type} url={e.cover_url} />
      </div>

      <div className="d-grid">
        <div>
          <p className="etype" data-type={e.type}>
            {e.type}
          </p>
          <h1 className="d-title">{e.title}</h1>
          <div className="badges-row">
            {today && <span className="pill pill-today">Happening today</span>}
            {e.cancelled && <span className="pill pill-off">Cancelled</span>}
            {!e.cancelled && !live && <span className="pill pill-soft">Completed</span>}
          </div>

          {ngo && (
            <Link href={`/ngos/${ngo.id}`} className="engo d-ngo">
              <Avatar name={ngo.name} url={ngo.logo_url} size={32} />
              <span>
                Organised by {ngo.name} <b style={{ color: "var(--leaf)" }}>✔</b>
              </span>
            </Link>
          )}

          {!live && !e.cancelled && hasReport && (
            <section className="d-sec">
              <h2>Impact</h2>
              <div className="impact">
                <div>
                  <b>{took}</b>
                  <span>volunteers took part</span>
                </div>
                {e.kg_waste != null && (
                  <div>
                    <b>{e.kg_waste}</b>
                    <span>kg waste collected</span>
                  </div>
                )}
                {e.trees_planted != null && (
                  <div>
                    <b>{e.trees_planted}</b>
                    <span>trees planted</span>
                  </div>
                )}
              </div>
              {e.report_text && (
                <p className="d-text" style={{ marginTop: 14 }}>
                  {e.report_text}
                </p>
              )}
            </section>
          )}

          {e.description && (
            <section className="d-sec">
              <h2>About this event</h2>
              <p className="d-text">{e.description}</p>
            </section>
          )}

          <section className="d-sec">
            <h2>Good to know</h2>
            <dl className="facts">
              <div>
                <dt>When</dt>
                <dd>
                  {when}
                  {e.ends_at ? `, until ${fmt(e.ends_at)}` : ""}
                </dd>
              </div>
              <div>
                <dt>Where</dt>
                <dd>
                  {e.place}{" "}
                  <a href={mapUrl} target="_blank" rel="noreferrer" style={{ textDecoration: "underline" }}>
                    Open in Maps
                  </a>
                </dd>
              </div>
              {e.meeting_point && (
                <div>
                  <dt>Meeting point</dt>
                  <dd>{e.meeting_point}</dd>
                </div>
              )}
              {e.bring && (
                <div>
                  <dt>What to bring</dt>
                  <dd>{e.bring}</dd>
                </div>
              )}
              {ngo && (ngo.phone || ngo.email) && (
                <div>
                  <dt>Organiser contact</dt>
                  <dd>
                    {ngo.phone}
                    {ngo.phone && ngo.email ? ", " : ""}
                    {ngo.email}
                  </dd>
                </div>
              )}
            </dl>
          </section>

          {ngo?.about && (
            <section className="d-sec">
              <h2>About {ngo.name}</h2>
              <p className="d-text">{ngo.about}</p>
            </section>
          )}
        </div>

        <aside>
          <div className="d-card">
            <p className="big">
              {p.wd}, {p.day} {p.mon}
            </p>
            <p className="emeta">{p.time}</p>
            <p className="emeta" style={{ marginTop: 4 }}>
              {e.place}
            </p>

            {open ? (
              <>
                <div className={`bar ${left <= 5 ? "hot" : ""}`}>
                  <i style={{ width: `${pct}%` }} />
                </div>
                <p className="spots">
                  {joined} of {e.capacity} spots filled
                  {left > 0 && left <= 5 ? `, only ${left} left` : ""}
                </p>
              </>
            ) : (
              !e.cancelled && (
                <p className="spots" style={{ marginTop: 12 }}>
                  {took} volunteers took part
                </p>
              )
            )}

            <div style={{ marginTop: 16 }}>
              {open ? (
                <EventActions
                  eventId={e.id}
                  title={e.title}
                  when={when}
                  place={e.place}
                  full={joined >= e.capacity}
                />
              ) : (
                <button disabled className="btn btn-ghost">
                  {e.cancelled ? "Event cancelled" : "Event completed"}
                </button>
              )}
            </div>

            {open && (
              <div className="d-links">
                <a href={calendarUrl(e)} target="_blank" rel="noreferrer" className="btn btn-ghost btn-sm">
                  Add to Google Calendar
                </a>
                <a href={mapUrl} target="_blank" rel="noreferrer" className="btn btn-ghost btn-sm">
                  Open in Maps
                </a>
              </div>
            )}
          </div>
        </aside>
      </div>

      {more.length > 0 && ngo && (
        <section className="d-sec" style={{ marginTop: 56 }}>
          <h2>More from {ngo.name}</h2>
          <div className="egrid" style={{ marginTop: 16 }}>
            {more.map((x) => (
              <EventCard key={x.id} e={x} joined={mj.get(x.id) ?? 0} ngo={x.ngos} />
            ))}
          </div>
        </section>
      )}
    </>
  );
}

export default function EventPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <main className="container" style={{ paddingTop: 24, paddingBottom: 64 }}>
      <Link href="/#events" className="back">
        ← All events
      </Link>
      <Suspense fallback={<p style={{ marginTop: 24 }}>Loading...</p>}>
        <Detail params={params} />
      </Suspense>
    </main>
  );
}