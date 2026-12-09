"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "../lib/supabase/client";

/* eslint-disable @next/next/no-img-element */
const OK = ["image/png", "image/jpeg", "image/webp"];
const MAX = 12;

type P = { id: string; path: string; url: string };

export default function GalleryManager({ ngoId, photos }: { ngoId: string; photos: P[] }) {
  const [supabase] = useState(() => createClient());
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  async function onPick(e: React.ChangeEvent<HTMLInputElement>) {
    const input = e.target;
    const files = Array.from(input.files ?? []);
    input.value = "";
    if (!files.length) return;
    setMsg("");

    const room = MAX - photos.length;
    if (room <= 0) return setMsg(`You can have up to ${MAX} photos. Remove one to add another.`);
    const chosen = files.slice(0, room);
    const notes: string[] = [];
    if (files.length > room) notes.push(`Only the first ${room} photos were added (limit ${MAX}).`);

    setBusy(true);
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      setBusy(false);
      return setMsg("Please log in again.");
    }

    let added = 0;
    for (const [i, file] of chosen.entries()) {
      if (!OK.includes(file.type)) {
        notes.push(`${file.name}: use PNG, JPG or WebP.`);
        continue;
      }
      if (file.size > 3 * 1024 * 1024) {
        notes.push(`${file.name}: over 3 MB.`);
        continue;
      }
      const ext = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
      const path = `${user.id}/${ngoId}-${Date.now()}-${i}.${ext}`;
      const up = await supabase.storage.from("ngo-gallery").upload(path, file);
      if (up.error) {
        notes.push(`${file.name}: ${up.error.message}`);
        continue;
      }
      const url = supabase.storage.from("ngo-gallery").getPublicUrl(path).data.publicUrl;
      const { error } = await supabase.from("ngo_photos").insert({ ngo_id: ngoId, path, url });
      if (error) {
        await supabase.storage.from("ngo-gallery").remove([path]);
        notes.push(`${file.name}: ${error.message.includes("PHOTO_LIMIT") ? "photo limit reached." : error.message}`);
        continue;
      }
      added++;
    }
    setBusy(false);
    setMsg(notes.join(" "));
    if (added) router.refresh();
  }

  async function remove(p: P) {
    setBusy(true);
    setMsg("");
    const { error } = await supabase.from("ngo_photos").delete().eq("id", p.id);
    if (!error) await supabase.storage.from("ngo-gallery").remove([p.path]);
    setBusy(false);
    if (error) return setMsg(error.message);
    router.refresh();
  }

  return (
    <div>
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 10 }}>
        <label className="btn btn-ghost btn-sm" style={{ cursor: "pointer" }}>
          {busy ? "Working..." : "Add photos"}
          <input
            type="file"
            multiple
            accept="image/png,image/jpeg,image/webp"
            onChange={onPick}
            disabled={busy || photos.length >= MAX}
            className="hidden"
          />
        </label>
        <span style={{ fontSize: 13, color: "var(--muted)" }}>
          {photos.length} of {MAX} photos, up to 3 MB each
        </span>
      </div>
      <p style={{ marginTop: 8, fontSize: 13, color: "var(--muted)" }}>
        Upload only photos you have the right to use. Get permission from people who are clearly visible,
        and from a parent or guardian for children.
      </p>
      {msg && <p style={{ marginTop: 8, fontSize: 13, color: "#b42318" }}>{msg}</p>}

      {photos.length > 0 && (
        <div className="gm-grid">
          {photos.map((p) => (
            <div key={p.id} className="gm-item">
              <img src={p.url} alt="" />
              <button onClick={() => remove(p)} disabled={busy} className="gm-del" aria-label="Remove photo">
                Remove
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}