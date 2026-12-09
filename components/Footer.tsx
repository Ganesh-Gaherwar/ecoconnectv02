import Link from "next/link";

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-about">
            <div className="footer-brand">
              <span className="brand-mark">🌿</span>
              EcoConnect Pune
            </div>
            <p>
              One place to find clean-ups, plantation drives and beach trips by verified NGOs in Pune.
            </p>
          </div>
          <nav className="footer-col">
            <b>Explore</b>
            <Link href="/">Events</Link>
            <Link href="/ngos">NGOs</Link>
            <Link href="/#how">How it works</Link>
          </nav>
          <nav className="footer-col">
            <b>For NGOs</b>
            <Link href="/register-ngo">Register your NGO</Link>
            <Link href="/login">NGO log in</Link>
          </nav>
          <nav className="footer-col">
            <b>Company</b>
            <Link href="/about">About</Link>
            <Link href="/faq">FAQ</Link>
            <Link href="/contact">Contact</Link>
            <Link href="/privacy">Privacy</Link>
            <Link href="/terms">Terms</Link>
          </nav>
        </div>
        <p className="footer-note">Made in Pune, for Pune.</p>
      </div>
    </footer>
  );
}