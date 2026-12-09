import Link from "next/link";

export default function NotFound() {
  return (
    <main className="state">
      <div>
        <div className="state-code" aria-hidden="true">
          4<span className="state-zero">0</span>4
        </div>
        <h1>We couldn’t find that page.</h1>
        <p>The link may be broken, or the page may have been removed.</p>
        <div className="state-actions">
          <Link href="/#events" className="btn btn-primary">
            See events
          </Link>
          <Link href="/ngos" className="btn btn-ghost">
            Browse NGOs
          </Link>
        </div>
      </div>
    </main>
  );
}