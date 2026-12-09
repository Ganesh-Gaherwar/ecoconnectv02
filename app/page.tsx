import { Suspense } from "react";
import Link from "next/link";
import { createClient } from "../lib/supabase/server";
import { isLive, isWeekend } from "../lib/events";
import EventCard from "../components/EventCard";
import EventCover from "../components/EventCover";
import Avatar from "../components/Avatar";

const TYPES = ["All", "Cleanup", "Plantation", "Beach Cleanup", "Waste Collection", "Other"];
type SP = { q?: string; wk?: string; type?: string };

function Hero() {
  return (
    <section className="hero">
      <div className="container hero-grid">
        <div>
          <h1>Find a clean-up near you this weekend.</h1>
          <p className="hero-sub">
            Verified Pune NGOs post their clean-ups, plantation drives and beach trips here. Pick one,
            tap &ldquo;I&rsquo;m coming&rdquo;, and show up.
          </p>
          <form action="/#events" className="hero-search">
            <input name="q" placeholder="Search by area, event or NGO, e.g. Baner" />
            <button className="btn btn-primary">Search</button>
          </form>
          <div className="hero-links">
            <Link href="/?wk=1#events" className="chip chip-sun">This weekend</Link>
            <Link href="/?type=Plantation#events" className="chip">Plantation</Link>
            <Link href="/?type=Beach%20Cleanup#events" className="chip">Beach cleanup</Link>
            <Link href="/?type=Cleanup#events" className="chip">River and lake clean-up</Link>
          </div>
          <p className="trust">
            <b style={{ color: "var(--leaf)" }}>✔</b> Every NGO is checked by our team before it can post events.
          </p>
        </div>
        <div className="collage" aria-hidden="true">
          <div><EventCover type="Cleanup" /></div>
          <div><EventCover type="Plantation" /></div>
          <div><EventCover type="Beach Cleanup" /></div>
        </div>
      </div>
    </section>
  );
}

async function Stats() {
  const supabase = await createClient();
  const { data: evs } = await supabase
    .from("events")
        .select("starts_at,ends_at,cancelled,kg_waste,trees_planted")
    .limit(1000);
  const { count: ngos } = await supabase
    .from("ngos")
    .select("*", { count: "exact", head: true })
    .eq("status", "approved");
  const { data: counts } = await supabase.from("event_counts").select("joined");

  const upcoming = (evs ?? []).filter((e) => !e.cancelled && isLive(e)).length;
  const volunteers = (counts ?? []).reduce((a, c) => a + (c.joined ?? 0), 0);
    const kg = Math.round((evs ?? []).reduce((a, e) => a + Number(e.kg_waste ?? 0), 0));
  const trees = (evs ?? []).reduce((a, e) => a + (e.trees_planted ?? 0), 0);
  if (!upcoming && !ngos) return null;

  return (
    <section className="stats">
      <div className="container stats-row">
        <div><b>{upcoming}</b><span>upcoming events</span></div>
        <div><b>{ngos ?? 0}</b><span>verified NGOs</span></div>
        <div><b>{volunteers}</b><span>volunteer sign-ups</span></div>
                {kg > 0 && <div><b>{kg}</b><span>kg waste collected</span></div>}
        {trees > 0 && <div><b>{trees}</b><span>trees planted</span></div>}
      </div>
    </section>
  );
}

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
    return (s ? `/?${s}` : "/") + "#events";
  };

  return (
    <>
      <div className="section-head">
        <h2>{wk === "1" ? "This weekend in Pune" : "Coming up in Pune"}</h2>
        <p className="count">
          {list.length} {list.length === 1 ? "event" : "events"}
          {q ? ` matching “${q}”` : ""}
        </p>
      </div>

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

      {list.length === 0 ? (
        <div className="ev">
          <b>No events match.</b>
          <p className="count">
            Try another search or filter, or{" "}
            <Link href="/#events" style={{ textDecoration: "underline" }}>
              clear everything
            </Link>
            .
          </p>
        </div>
      ) : (
        <div className="egrid">
          {list.map((e) => (
            <EventCard key={e.id} e={e} joined={joined.get(e.id) ?? 0} ngo={e.ngos} />
          ))}
        </div>
      )}
    </>
  );
}

function How() {
  const steps = [
    ["Find an event", "Search by area or browse this weekend’s drives from verified NGOs."],
    ["Tap “I’m coming”", "Create a free account once. After that, joining takes one tap."],
    ["Show up and help", "The NGO sees who is coming and contacts you. Bring what the card says."],
  ];
  return (
    <section id="how" className="how section">
      <div className="container">
        <h2>How it works</h2>
        <div className="steps">
          {steps.map(([t, d], i) => (
            <div key={t} className="step">
              <div className="step-n">{i + 1}</div>
              <h3>{t}</h3>
              <p>{d}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

async function NgoStrip() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("ngos")
    .select("id,name,logo_url")
    .eq("status", "approved")
    .order("name")
    .limit(12);
  if (!data || data.length === 0) return null;
  return (
    <section className="ngos-sec section">
      <div className="container">
        <h2>Verified NGOs on EcoConnect</h2>
        <div className="ngos-row">
          {data.map((n) => (
            <Link key={n.id} href={`/ngos/${n.id}`} className="ngo-pill">
              <Avatar name={n.name} url={n.logo_url} size={32} />
              {n.name}
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

function NgoCta() {
  return (
    <div className="container">
      <div className="cta">
        <div>
          <h2>Run drives in Pune? Put them in front of volunteers.</h2>
          <p>Register your NGO, post your events and see who is coming.</p>
        </div>
        <Link href="/register-ngo" className="btn btn-sun">
          Register your NGO
        </Link>
      </div>
    </div>
  );
}

export default function Home({ searchParams }: { searchParams: Promise<SP> }) {
  return (
    <main>
      <Hero />
      <Suspense fallback={null}>
        <Stats />
      </Suspense>
      <section id="events" className="container section">
        <Suspense fallback={<p>Loading events...</p>}>
          <Feed searchParams={searchParams} />
        </Suspense>
      </section>
      <How />
      <Suspense fallback={null}>
        <NgoStrip />
      </Suspense>
      <NgoCta />
    </main>
  );
}