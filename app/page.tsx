import { Suspense } from "react";
import Link from "next/link";
import { createClient } from "../lib/supabase/server";
import { isLive, isWeekend } from "../lib/events";
import EventCard from "../components/EventCard";

const TYPES = ["All", "Cleanup", "Plantation", "Beach Cleanup", "Waste Collection", "Other"];
type SP = { q?: string; wk?: string; type?: string };

async function Feed({ searchParams }: { searchParams: Promise<SP> }) {
  const { q = "", wk, type = "All" } = await searchParams;
  const supabase = await createClient();

  const { data } = await supabase
    .from("events")
    .select("*, ngos(id,name,logo_url)")
    .order("starts_at")
    .limit(300);
  const { data: counts } = await supabase.from("event_counts").select("*");
  const joined = new Map((counts ?? []).map((c) => [c.event_id, c.joined]));

  const needle = q.toLowerCase().trim();
  const list = (data ?? []).filter(
    (e) =>
      isLive(e) &&
      (type === "All" || e.type === type) &&
      (wk !== "1" || isWeekend(e.starts_at)) &&
      (!needle ||
        `${e.title} ${e.place} ${e.type} ${e.bring ?? ""} ${e.ngos?.name ?? ""}`
          .toLowerCase()
          .includes(needle))
  );

  const link = (o: Partial<SP>) => {
    const m = { q, wk, type, ...o };
    const p = new URLSearchParams();
    if (m.q) p.set("q", m.q);
    if (m.wk === "1") p.set("wk", "1");
    if (m.type && m.type !== "All") p.set("type", m.type);
    const s = p.toString();
    return s ? `/?${s}` : "/";
  };

  return (
    <>
      <form action="/" className="search">
        <input
          name="q"
          defaultValue={q}
          placeholder="Search by area, event or NGO, e.g. Baner"
          className="field"
        />
        {wk === "1" && <input type="hidden" name="wk" value="1" />}
        {type !== "All" && <input type="hidden" name="type" value={type} />}
        <button className="btn btn-primary">Search</button>
      </form>

      <div className="chips">
        <Link
          href={link({ wk: wk === "1" ? "" : "1" })}
          className={`chip ${wk === "1" ? "chip-on" : "chip-sun"}`}
        >
          This weekend
        </Link>
        {TYPES.map((t) => (
          <Link key={t} href={link({ type: t })} className={`chip ${type === t ? "chip-on" : ""}`}>
            {t}
          </Link>
        ))}
      </div>

      <p className="count">
        {list.length} {list.length === 1 ? "event" : "events"} found
      </p>

      {list.length === 0 ? (
        <p className="ev">No events match. Try another search or filter.</p>
      ) : (
        list.map((e) => <EventCard key={e.id} e={e} joined={joined.get(e.id) ?? 0} ngo={e.ngos} />)
      )}
    </>
  );
}

export default function Home({ searchParams }: { searchParams: Promise<SP> }) {
  return (
    <main>
      <section className="hero">
        <div className="wrap">
          <h1>Find a clean-up near you this weekend.</h1>
          <p>
            Verified Pune NGOs post their clean-ups, plantation drives and beach trips here. Pick one,
            tap &ldquo;I&rsquo;m coming&rdquo;, and show up.
          </p>
        </div>
      </section>
      <div className="wrap feed">
        <Suspense fallback={<p>Loading events...</p>}>
          <Feed searchParams={searchParams} />
        </Suspense>
      </div>
    </main>
  );
}