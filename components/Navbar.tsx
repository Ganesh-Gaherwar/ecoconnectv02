import Bell from "./Bell";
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

  const items = (
    <>
      <Link href="/" className="navlink">Events</Link>
      <Link href="/ngos" className="navlink">NGOs</Link>
      <Link href="/#how" className="navlink">How it works</Link>
      {user && (
        <Link href={hasNgo ? "/dashboard" : "/register-ngo"} className="navlink">
          {hasNgo ? "My dashboard" : "Register NGO"}
        </Link>
      )}
            {user && <Link href="/my-events" className="navlink">My events</Link>}
      {user && <Link href="/profile" className="navlink">My profile</Link>}
      {isAdmin && <Link href="/admin" className="navlink">Admin</Link>}
    </>
  );

  const actions = user ? (
    <form action={signOut}>
      <button className="btn btn-ghost btn-sm">Log out</button>
    </form>
  ) : (
    <>
      <Link href="/login" className="navlink">Log in</Link>
      <Link href="/register-ngo" className="btn btn-primary btn-sm">Register your NGO</Link>
    </>
  );

  return (
    <nav className="container nav">
      <Link href="/" className="brand">
        <span className="brand-mark">🌿</span>
        EcoConnect
      </Link>
      <div className="nav-links">{items}</div>
            {user && (
        <div className="nav-bell">
          <Bell userId={user.id} />
        </div>
      )}
      <div className="nav-actions">{actions}</div>
      <details className="nav-mobile">
        <summary aria-label="Menu">Menu</summary>
        <div className="nav-sheet">
          {items}
          {actions}
        </div>
      </details>
    </nav>
  );
}