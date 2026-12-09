import { Suspense } from "react";
import Link from "next/link";
import { createClient } from "../../../lib/supabase/server";
import { isLive } from "../../../lib/events";
import EventCard from "../../../components/EventCard";
import Avatar from "../../../components/Avatar";
import FollowButton from "../../../components/FollowButton";

async function Profile({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: ngo } = await supabase.from("ngos").select("*").eq("id", id).maybeSingle();
  if (!ngo)
    return (
      <div className="ev" style={{ marginTop: 20 }}>
        <b>This NGO was not found.</b>
        <p className="count">
          <Link href="/ngos" style={{ textDecoration: "underline" }}>
            See all NGOs
          </Link>
        </p>
      </div>
    );

  const {
    data: { user },
  } = await supabase.auth.getUser();
  const isOwner = !!user && user.id === ngo.owner_id;

  let following = false;
  if (user) {
    const { data: f } = await supabase.from("follows").select("ngo_id").eq("ngo_id", id).maybeSingle();
    following = !!f;
  }
  const { data: fc } = await supabase
    .from("ngo_followers")
    .select("followers")
    .eq("ngo_id", id)
    .maybeSingle();
  const followers = fc?.followers ?? 0;

  const { data: events } = await supabase
    .from("events")
    .select("*")
    .eq("ngo_id", id)
    .order("starts_at");
  const list = events ?? [];

  const { data: counts } = list.length
    ? await supabase
        .from("event_counts")
        .select("*")
        .in("event_id", list.map((e) => e.id))
    : { data: [] };
  const joined = new Map((counts ?? []).map((c) => [c.event_id, c.joined]));

  const upcoming = list.filter((e) => isLive(e));
  const past = list.filter((e) => !isLive(e)).reverse();
  const held = past.filter((e) => !e.cancelled);
  const kg = Math.round(held.reduce((a, e) => a + Number(e.kg_waste ?? 0), 0) * 10) / 10;
  const trees = held.reduce((a, e) => a + (e.trees_planted ?? 0), 0);

  const ngoRef = { id: ngo.id, name: ngo.name, logo_url: ngo.logo_url };

  return (
    <>
      <div className="ngo-head">
        <Avatar name={ngo.name} url={ngo.logo_url} size={88} />
        <div>
          <h1>
            {ngo.name} <span style={{ color: "var(--leaf)" }}>✔</span>
          </h1>
          <p className="ngo-meta">
            Verified NGO, {followers} {followers === 1 ? "follower" : "followers"}
          </p>
        </div>
        <div className="ngo-actions">
          {isOwner ? (
            <Link href="/dashboard" className="btn btn-ghost btn-sm">
              Manage NGO
            </Link>
          ) : (
            <FollowButton ngoId={ngo.id} initialFollowing={following} loggedIn={!!user} />
          )}
        </div>
      </div>

      {ngo.about && (
        <section className="d-sec">
          <h2>About</h2>
          <p className="d-text">{ngo.about}</p>
        </section>
      )}

      {held.length > 0 && (
        <section className="d-sec">
          <h2>Impact so far</h2>
          <div className="impact">
            <div>
              <b>{held.length}</b>
              <span>{held.length === 1 ? "event held" : "events held"}</span>
            </div>
            {kg > 0 && (
              <div>
                <b>{kg}</b>
                <span>kg waste collected</span>
              </div>
            )}
            {trees > 0 && (
              <div>
                <b>{trees}</b>
                <span>trees planted</span>
              </div>
            )}
          </div>
        </section>
      )}

      <section className="d-sec">
        <h2>Contact</h2>
        <dl className="facts">
          <div>
            <dt>Office</dt>
            <dd>{ngo.office || "Not shared"}</dd>
          </div>
          <div>
            <dt>Phone</dt>
            <dd>{ngo.phone || "Not shared"}</dd>
          </div>
          <div>
            <dt>Email</dt>
            <dd>{ngo.email || "Not shared"}</dd>
          </div>
          {ngo.social && (
            <div>
              <dt>Links</dt>
              <dd>{ngo.social}</dd>
            </div>
          )}
          <div>
            <dt>Registration no.</dt>
            <dd>{ngo.reg_number}</dd>
          </div>
        </dl>
      </section>

      <section className="d-sec" style={{ marginTop: 44 }}>
        <h2>Upcoming events</h2>
        {upcoming.length ? (
          <div className="egrid" style={{ marginTop: 16 }}>
            {upcoming.map((e) => (
              <EventCard key={e.id} e={e} joined={joined.get(e.id) ?? 0} ngo={ngoRef} />
            ))}
          </div>
        ) : (
          <p className="count">No upcoming events right now.</p>
        )}
      </section>

      {past.length > 0 && (
        <section className="d-sec" style={{ marginTop: 44 }}>
          <h2>Past events</h2>
          <div className="egrid" style={{ marginTop: 16 }}>
            {past.map((e) => (
              <EventCard key={e.id} e={e} joined={joined.get(e.id) ?? 0} ngo={ngoRef} />
            ))}
          </div>
        </section>
      )}
    </>
  );
}

export default function NgoPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <main className="container" style={{ paddingTop: 24, paddingBottom: 64 }}>
      <Link href="/ngos" className="back">
        ← All NGOs
      </Link>
      <Suspense fallback={<p style={{ marginTop: 24 }}>Loading...</p>}>
        <Profile params={params} />
      </Suspense>
    </main>
  );
}