"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "../lib/supabase/client";

export default function FollowButton({
  ngoId,
  initialFollowing,
  loggedIn,
}: {
  ngoId: string;
  initialFollowing: boolean;
  loggedIn: boolean;
}) {
  const [supabase] = useState(() => createClient());
  const router = useRouter();
  const [following, setFollowing] = useState(initialFollowing);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  if (!loggedIn)
    return (
      <Link
        href={`/login?next=${encodeURIComponent(`/ngos/${ngoId}`)}`}
        className="btn btn-primary btn-sm"
      >
        Follow
      </Link>
    );

  async function toggle() {
    setBusy(true);
    setMsg("");
    const { error } = following
      ? await supabase.from("follows").delete().eq("ngo_id", ngoId)
      : await supabase.from("follows").insert({ ngo_id: ngoId });
    setBusy(false);
    if (error && error.code !== "23505") {
      setMsg("Could not update. Please try again.");
      return;
    }
    setFollowing(!following);
    router.refresh();
  }

  return (
    <div>
      <button
        onClick={toggle}
        disabled={busy}
        aria-pressed={following}
        className={`btn btn-sm ${following ? "btn-ghost" : "btn-primary"}`}
      >
        {following ? "Following ✓" : "Follow"}
      </button>
      {msg && <p style={{ marginTop: 6, fontSize: 13, color: "#b42318" }}>{msg}</p>}
    </div>
  );
}