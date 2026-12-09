"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "../lib/supabase/client";

const OK = ["image/png", "image/jpeg", "image/webp"];

export default function EventPhoto({
  eventId,
  current,
}: {
  eventId: string;
  current: string | null;
}) {
  const [supabase] = useState(() => createClient());
  const router = useRouter();
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  async function onChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setMsg("");
    if (!OK.includes(file.type)) return setMsg("Use a PNG, JPG or WebP image.");
    if (file.size > 3 * 1024 * 1024) return setMsg("Photo must be under 3 MB.");

    setBusy(true);
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      setBusy(false);
      return setMsg("Please log in again.");
    }
    const ext = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
    const path = `${user.id}/${eventId}-${Date.now()}.${ext}`;
    const up = await supabase.storage.from("event-photos").upload(path, file);
    if (up.error) {
      setBusy(false);
      return setMsg(up.error.message);
    }
    const url = supabase.storage.from("event-photos").getPublicUrl(path).data.publicUrl;
    const { error } = await supabase.from("events").update({ cover_url: url }).eq("id", eventId);
    setBusy(false);
    if (error) return setMsg(error.message);
    router.refresh();
  }

  async function remove() {
    setBusy(true);
    await supabase.from("events").update({ cover_url: null }).eq("id", eventId);
    setBusy(false);
    router.refresh();
  }

  return (
    <div style={{ marginTop: 10, display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8 }}>
      {current && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={current}
          alt="Event cover"
          style={{ width: 96, height: 54, objectFit: "cover", borderRadius: 8 }}
        />
      )}
      <label className="btn btn-ghost btn-sm" style={{ cursor: "pointer" }}>
        {busy ? "Uploading..." : current ? "Change photo" : "Add photo"}
        <input type="file" accept="image/png,image/jpeg,image/webp" onChange={onChange} className="hidden" />
      </label>
      {current && (
        <button onClick={remove} disabled={busy} className="btn btn-ghost btn-sm">
          Remove photo
        </button>
      )}
      {msg && <span style={{ fontSize: 13, color: "#b42318" }}>{msg}</span>}
    </div>
  );
}