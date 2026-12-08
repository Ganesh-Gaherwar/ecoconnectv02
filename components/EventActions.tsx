"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "../lib/supabase/client";

type U = { id: string; name: string; phone: string };

export default function EventActions({
  eventId,
  title,
  when,
  place,
  full,
}: {
  eventId: string;
  title: string;
  when: string;
  place: string;
  full: boolean;
}) {
  const [supabase] = useState(() => createClient());
  const router = useRouter();
  const [user, setUser] = useState<U | null>(null);
  const [ready, setReady] = useState(false);
  const [joined, setJoined] = useState(false);
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let alive = true;
    (async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      const u = session?.user;
      if (u && alive) {
        const m = (u.user_metadata ?? {}) as { name?: string; phone?: string };
        setUser({ id: u.id, name: m.name ?? "", phone: m.phone ?? "" });
        setName(m.name ?? "");
        setPhone(m.phone ?? "");
        const { data } = await supabase
          .from("registrations")
          .select("id")
          .eq("event_id", eventId)
          .eq("user_id", u.id)
          .maybeSingle();
        if (alive && data) setJoined(true);
      }
      if (alive) setReady(true);
    })();
    return () => {
      alive = false;
    };
  }, [eventId, supabase]);

  async function join(n: string, p: string) {
    setBusy(true);
    setMsg("");
    const { error } = await supabase
      .from("registrations")
      .insert({ event_id: eventId, name: n, phone: p });
    setBusy(false);
    if (error) {
      setMsg(
        error.code === "23505"
          ? "You, or this phone number, is already registered for this event."
          : error.message.includes("EVENT_FULL")
          ? "Sorry, this event just got full."
          : "Could not register. Please try again."
      );
      router.refresh();
      return;
    }
    if (user && (user.name !== n || user.phone !== p)) {
      await supabase.auth.updateUser({ data: { name: n, phone: p } });
    }
    setJoined(true);
    setOpen(false);
    router.refresh();
  }

  function tapJoin() {
    if (!ready) return;
    if (!user) return setOpen(!open);
    if (user.name && user.phone.length === 10) return join(user.name, user.phone);
    setOpen(!open);
  }

  function submitDetails(e: React.FormEvent) {
    e.preventDefault();
    const digits = phone.replace(/\D/g, "").slice(-10);
    if (!name.trim() || digits.length !== 10) {
      setMsg("Enter your name and a valid 10-digit mobile number.");
      return;
    }
    join(name.trim(), digits);
  }

  async function cancel() {
    if (!user) return;
    await supabase.from("registrations").delete().eq("event_id", eventId).eq("user_id", user.id);
    setJoined(false);
    setMsg("");
    router.refresh();
  }

  function share() {
    const text = `${title}\nDate: ${when}\nPlace: ${place}\nVolunteer with me: ${window.location.origin}/events/${eventId}`;
    window.open("https://wa.me/?text=" + encodeURIComponent(text), "_blank");
  }

  const back = encodeURIComponent(`/events/${eventId}`);

  return (
    <div>
      {joined ? (
        <div>
          <p style={{ color: "var(--leaf)", fontWeight: 700 }}>
            You’re registered. The NGO will contact you.
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 8 }}>
            <button onClick={share} className="btn btn-ghost btn-sm">Share on WhatsApp</button>
            <button onClick={cancel} className="btn btn-ghost btn-sm">Cancel my registration</button>
          </div>
        </div>
      ) : (
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          <button
            disabled={full || busy}
            onClick={tapJoin}
            className={`btn ${full ? "btn-ghost" : "btn-primary"}`}
          >
            {full ? "Event full" : busy ? "Saving..." : "I’m coming"}
          </button>
          <button onClick={share} className="btn btn-ghost">Share on WhatsApp</button>
        </div>
      )}

      {open && !joined && !user && (
        <div className="ev" style={{ marginTop: 12, marginBottom: 0, background: "var(--mint)" }}>
          <p style={{ fontWeight: 700 }}>Create a free account or log in to join this event.</p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 10 }}>
            <Link href={`/login?mode=signup&next=${back}`} className="btn btn-primary btn-sm">
              Create account
            </Link>
            <Link href={`/login?next=${back}`} className="btn btn-ghost btn-sm">
              Log in
            </Link>
          </div>
        </div>
      )}

      {open && !joined && user && (
        <form onSubmit={submitDetails} style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 12 }}>
          <p style={{ fontSize: 14, color: "var(--muted)" }}>
            Add your details once. Next time it is one tap.
          </p>
          <input className="field" placeholder="Your name" value={name}
            onChange={(e) => setName(e.target.value)} />
          <input className="field" inputMode="tel" placeholder="10-digit mobile number" value={phone}
            onChange={(e) => setPhone(e.target.value)} />
          <button disabled={busy} className="btn btn-primary">
            {busy ? "Saving..." : "Confirm"}
          </button>
        </form>
      )}

      {msg && <p style={{ marginTop: 8, fontSize: 14, color: "#b42318" }}>{msg}</p>}
    </div>
  );
}