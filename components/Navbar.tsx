import Link from "next/link";
import { createClient } from "../lib/supabase/server";
import { signOut } from "../app/auth-actions";

export default async function Navbar() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  let isAdmin = false;
  let hasNgo = false;
  if (user) {
    const { data } = await supabase.rpc("is_admin");
    isAdmin = !!data;
    const { count } = await supabase
      .from("ngos")
      .select("*", { count: "exact", head: true })
      .eq("owner_id", user.id);
    hasNgo = (count ?? 0) > 0;
  }

  return (
    <nav className="wrap nav">
      <Link href="/" className="brand">
        <span className="brand-mark">🌿</span>
        EcoConnect
      </Link>
      <Link href="/" className="navlink">Events</Link>
      <Link href="/ngos" className="navlink">NGOs</Link>
      {!user && (
        <>
          <Link href="/login" className="navlink">Login</Link>
          <Link href="/register-ngo" className="btn btn-sun btn-sm">Register NGO</Link>
        </>
      )}
      {user && (
        <Link href={hasNgo ? "/dashboard" : "/register-ngo"} className="navlink">
          {hasNgo ? "My Dashboard" : "Register NGO"}
        </Link>
      )}
            {user && <Link href="/profile" className="navlink">My profile</Link>}
      {isAdmin && <Link href="/admin" className="navlink">Admin</Link>}
      {user && (
        <form action={signOut}>
          <button className="navlink">Logout</button>
        </form>
      )}
    </nav>
  );
}