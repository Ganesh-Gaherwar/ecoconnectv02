"use client";
import { useEffect } from "react";
import Link from "next/link";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="state">
      <div>
        <h1>Something went wrong.</h1>
        <p>
          This page could not load. Please try again. If it keeps happening, contact us and mention the
          reference below.
        </p>
        {error.digest && <p className="state-ref">Reference: {error.digest}</p>}
        <div className="state-actions">
          <button onClick={() => reset()} className="btn btn-primary">
            Try again
          </button>
          <Link href="/" className="btn btn-ghost">
            Go to home
          </Link>
        </div>
      </div>
    </main>
  );
}