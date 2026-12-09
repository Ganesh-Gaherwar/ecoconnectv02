"use server";
import { revalidatePath } from "next/cache";
import { createClient } from "../../lib/supabase/server";
import { isLive } from "../../lib/events";

function s(f: FormData, k: string) {
  return String(f.get(k) ?? "").trim();
}

// datetime-local 
function ist(v: string) {
  if (!v) return null;
  const d = new Date(`${v.length === 16 ? v + ":00" : v}+05:30`);
  return isNaN(d.getTime()) ? null : d.toISOString();
}

function refresh() {
  revalidatePath("/dashboard");
  revalidatePath("/ngos");
}

export async function saveProfile(f: FormData) {
  const supabase = await createClient();
  await supabase
    .from("ngos")
    .update({
      about: s(f, "about"),
      office: s(f, "office"),
      phone: s(f, "phone"),
      email: s(f, "email"),
      social: s(f, "social"),
    })
    .eq("id", s(f, "ngo_id"));
  refresh();
}

export async function addEvent(f: FormData) {
  const supabase = await createClient();
  const title = s(f, "title");
  const place = s(f, "place");
  const starts = ist(s(f, "starts_at"));
  if (!title || !place || !starts) return;

  await supabase.from("events").insert({
    ngo_id: s(f, "ngo_id"),
    title,
    type: s(f, "type") || "Other",
    starts_at: starts,
    ends_at: ist(s(f, "ends_at")),
    place,
    capacity: Number(s(f, "capacity")) || 20,
    bring: s(f, "bring") || null,
        description: s(f, "description") || null,
    meeting_point: s(f, "meeting_point") || null,
  });
  refresh();
}

export async function cancelEvent(f: FormData) {
  const supabase = await createClient();
  await supabase.from("events").update({ cancelled: true }).eq("id", s(f, "id"));
  refresh();
}

export async function deleteEvent(f: FormData) {
  const supabase = await createClient();
  const id = s(f, "id");

  const { data: ev } = await supabase.from("events").select("*").eq("id", id).maybeSingle();
  if (!ev || !isLive(ev)) return; // event data

  const { count } = await supabase
    .from("registrations")
    .select("*", { count: "exact", head: true })
    .eq("event_id", id);
  if (count && count > 0) return; // Cancel

  await supabase.from("events").delete().eq("id", id);
  refresh();
}
export async function markAttendance(f: FormData) {
  const supabase = await createClient();
  const v = s(f, "value");
  const attended = v === "present" ? true : v === "absent" ? false : null;
  await supabase.from("registrations").update({ attended }).eq("id", s(f, "reg_id"));
  refresh();
}

export async function markAllPresent(f: FormData) {
  const supabase = await createClient();
  await supabase
    .from("registrations")
    .update({ attended: true })
    .eq("event_id", s(f, "event_id"))
    .is("attended", null);
  refresh();
}
export async function saveReport(f: FormData) {
  const supabase = await createClient();
  const id = s(f, "id");

  const { data: ev } = await supabase.from("events").select("starts_at").eq("id", id).maybeSingle();
  if (!ev || new Date(ev.starts_at) > new Date()) return; // when even start

  const num = (k: string) => {
    const v = s(f, k);
    if (!v) return null;
    const n = Number(v);
    return Number.isFinite(n) && n >= 0 ? n : null;
  };
  const trees = num("trees_planted");

  await supabase
    .from("events")
    .update({
      kg_waste: num("kg_waste"),
      trees_planted: trees === null ? null : Math.round(trees),
      report_text: s(f, "report_text").slice(0, 1000) || null,
      reported_at: new Date().toISOString(),
    })
    .eq("id", id);

  refresh();
  revalidatePath("/");
  revalidatePath(`/events/${id}`);
}