"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "../../lib/supabase/client";

export default function ProfilePage() {
  const [supabase] = useState(() => createClient());
  const [loaded, setLoaded] = useState(false);
  const [email, setEmail] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [msg, setMsg] = useState("");
  const [ok, setOk] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    (async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      const u = session?.user;
      if (u) {
        const m = (u.user_metadata ?? {}) as { name?: string; phone?: string };
        setEmail(u.email ?? "");
        setName(m.name ?? "");
        setPhone(m.phone ?? "");
      }
      setLoaded(true);
    })();
  }, [supabase]);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setMsg("");
    setOk(false);
    const digits = phone.replace(/\D/g, "").slice(-10);
    if (!name.trim() || digits.length !== 10) {
      return setMsg("Enter your name and a valid 10-digit mobile number.");
    }
    setBusy(true);
    const { error } = await supabase.auth.updateUser({
      data: { name: name.trim(), phone: digits },
    });
    setBusy(false);
    if (error) return setMsg(error.message);
    setPhone(digits);
    setOk(true);
  }

  if (!loaded) return <main className="wrap py-10"><p>Loading...</p></main>;
  if (!email)
    return (
      <main className="wrap py-10">
        <p>
          Please <Link href="/login" style={{ textDecoration: "underline" }}>log in</Link> to see your profile.
        </p>
      </main>
    );

  return (
    <main className="wrap py-10" style={{ maxWidth: 460 }}>
      <h1 style={{ fontSize: "1.9rem", fontWeight: 800 }}>My profile</h1>
      <p style={{ margin: "6px 0 18px", color: "var(--muted)" }}>
        Logged in as {email}. These details are shared with the NGO when you join an event.
      </p>
      <form onSubmit={save} style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        <input className="field" placeholder="Your name" value={name}
          onChange={(e) => setName(e.target.value)} />
        <input className="field" inputMode="tel" placeholder="10-digit mobile number" value={phone}
          onChange={(e) => setPhone(e.target.value)} />
        <button disabled={busy} className="btn btn-primary">
          {busy ? "Saving..." : "Save changes"}
        </button>
      </form>
      {ok && <p style={{ marginTop: 12, color: "var(--leaf)", fontWeight: 700 }}>Saved.</p>}
      {msg && <p style={{ marginTop: 12, fontSize: 14, color: "#b42318" }}>{msg}</p>}
    </main>
  );
}