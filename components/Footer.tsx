import Link from "next/link";

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="wrap">
        <div className="footer-grid">
          <div>
            <div className="footer-brand">
              <span className="brand-mark">🌿</span>
              EcoConnect Pune
            </div>
            <p>
              One place to find clean-ups, plantation drives and beach trips by verified NGOs in Pune.
            </p>
          </div>
          <nav className="footer-links">
            <Link href="/">Events</Link>
            <Link href="/ngos">NGOs</Link>
            <Link href="/register-ngo">Register your NGO</Link>
            <Link href="/login">Login</Link>
          </nav>
        </div>
        <p className="footer-note">Made in Pune, for Pune.</p>
      </div>
    </footer>
  );
}