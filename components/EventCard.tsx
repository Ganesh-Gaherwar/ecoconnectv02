import Link from "next/link";
import { dateParts, fmt, isLive, isToday } from "../lib/events";
import EventActions from "./EventActions";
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
    <article className="ev">
      {ngo && (
        <Link href={`/ngos/${ngo.id}`} className="ev-ngo">
          <Avatar name={ngo.name} url={ngo.logo_url} />
          <span>
            {ngo.name} <b style={{ color: "var(--leaf)" }}>✔</b>
          </span>
        </Link>
      )}

      <div className="ev-main">
        <div className="tile" data-type={done ? "done" : e.type}>
          <span className="tile-wd">{p.wd}</span>
          <span className="tile-day">{p.day}</span>
          <span className="tile-mon">{p.mon}</span>
        </div>

        <div className="ev-body">
          <h3>
            <Link href={`/events/${e.id}`}>{e.title}</Link>
          </h3>
          <div className="badges">
            <span className="badge">{e.type}</span>
            {today && <span className="badge badge-today">Happening today</span>}
            {e.cancelled && <span className="badge badge-off">Cancelled</span>}
            {!e.cancelled && !live && <span className="badge">Completed</span>}
          </div>
          <p className="ev-meta">
            {p.time} at {e.place}
          </p>
          {e.bring && (
            <p className="ev-meta">
              <span>Bring:</span> {e.bring}
            </p>
          )}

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
            !e.cancelled && <p className="spots">{joined} volunteers took part</p>
          )}
        </div>
      </div>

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
          <button disabled className="btn btn-ghost">
            {e.cancelled ? "Event cancelled" : "Event completed"}
          </button>
        )}
      </div>
    </article>
  );
}