import Link from "next/link";
import { dateParts, fmt, isLive, isToday } from "../lib/events";
import EventActions from "./EventActions";
import EventCover from "./EventCover";
import Avatar from "./Avatar";

type E = {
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
};

export default function EventCard({
  e,
  joined,
  ngo,
}: {
  e: E;
  joined: number;
  ngo?: { id: string; name: string; logo_url?: string | null } | null;
}) {
  const live = isLive(e);
  const today = live && !e.cancelled && isToday(e.starts_at);
  const done = !live || e.cancelled;
  const p = dateParts(e.starts_at);
  const when = fmt(e.starts_at);
  const left = e.capacity - joined;
  const pct = Math.min(100, Math.round((joined / e.capacity) * 100));

  return (
    <article className={`ecard ${done ? "is-done" : ""}`}>
      <div className="cover">
        <EventCover type={e.type} url={e.cover_url} />
        <div className="datechip">
          <b>{p.day}</b>
          <span>{p.mon}</span>
        </div>
        <div className="cover-badges">
          {today && <span className="pill pill-today">Today</span>}
          {e.cancelled && <span className="pill pill-off">Cancelled</span>}
          {!e.cancelled && !live && <span className="pill">Completed</span>}
        </div>
      </div>

      <div className="ebody">
        <p className="etype" data-type={e.type}>
          {e.type}
        </p>
        <h3>
          <Link href={`/events/${e.id}`}>{e.title}</Link>
        </h3>
        <p className="emeta">
          {p.wd}, {p.time}
        </p>
        <p className="emeta">{e.place}</p>
        {e.bring && <p className="emeta">Bring: {e.bring}</p>}

        {live && !e.cancelled ? (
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
                      !e.cancelled && <p className="spots">{joined} volunteers signed up</p>
        )}

        {ngo && (
          <Link href={`/ngos/${ngo.id}`} className="engo">
            <Avatar name={ngo.name} url={ngo.logo_url} size={26} />
            <span>
              {ngo.name} <b style={{ color: "var(--leaf)" }}>✔</b>
            </span>
          </Link>
        )}

        <div className="ev-actions">
          {live && !e.cancelled ? (
            <EventActions
              eventId={e.id}
              title={e.title}
              when={when}
              place={e.place}
              full={joined >= e.capacity}
            />
          ) : (
            <button disabled className="btn btn-ghost btn-sm">
              {e.cancelled ? "Event cancelled" : "Event completed"}
            </button>
          )}
        </div>
      </div>
    </article>
  );
}