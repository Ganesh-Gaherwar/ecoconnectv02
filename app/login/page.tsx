"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "../../lib/supabase/client";

export default function LoginPage() {
  const [supabase] = useState(() => createClient());
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("mode") === "signup") setMode("signup");
  }, []);

  function nextPath() {
    const n = new URLSearchParams(window.location.search).get("next");
    return n && n.startsWith("/") && !n.startsWith("//") ? n : "/";
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setMsg("");
    setBusy(true);
    if (mode === "signup") {
      const digits = phone.replace(/\D/g, "").slice(-10);
      if (!name.trim() || digits.length !== 10) {
        setBusy(false);
        return setMsg("Enter your name and a valid 10-digit mobile number.");
      }
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { name: name.trim(), phone: digits } },
      });
      setBusy(false);
      if (error) return setMsg(error.message);
      if (!data.session)
        return setMsg("Account created. Check your email to confirm, then log in.");
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      setBusy(false);
      if (error) return setMsg(error.message);
    }
    router.push(nextPath());
    router.refresh();
  }

  return (
    <main className="wrap py-10" style={{ maxWidth: 460 }}>
      <h1 style={{ fontSize: "1.9rem", fontWeight: 800 }}>
        {mode === "login" ? "Log in" : "Create your account"}
      </h1>
      <p style={{ margin: "6px 0 18px", color: "var(--muted)" }}>
        {mode === "login"
          ? "Log in to join events and manage your NGO."
          : "One account to join events. It takes a minute."}
      </p>
      <form onSubmit={submit} style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {mode === "signup" && (
          <>
            <input className="field" placeholder="Your name" value={name}
              onChange={(e) => setName(e.target.value)} required />
            <input className="field" inputMode="tel" placeholder="10-digit mobile number" value={phone}
              onChange={(e) => setPhone(e.target.value)} required />
          </>
        )}
        <input className="field" type="email" placeholder="Email" value={email}
          onChange={(e) => setEmail(e.target.value)} required />
        <input className="field" type="password" placeholder="Password (min 6 characters)" value={password}
          onChange={(e) => setPassword(e.target.value)} minLength={6} required />
        <button disabled={busy} className="btn btn-primary">
          {busy ? "Please wait..." : mode === "login" ? "Log in" : "Sign up"}
        </button>
      </form>
      {msg && <p style={{ marginTop: 12, fontSize: 14, color: "#b42318" }}>{msg}</p>}
      <button
        style={{ marginTop: 16, fontSize: 14, textDecoration: "underline" }}
        onClick={() => setMode(mode === "login" ? "signup" : "login")}
      >
        {mode === "login" ? "New here? Create an account" : "Have an account? Log in"}
      </button>
    </main>
  );
}