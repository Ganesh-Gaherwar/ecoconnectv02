export default function Loading() {
  return (
    <main className="container section" aria-busy="true" aria-label="Loading">
      <div className="skel" style={{ height: 34, width: 260, borderRadius: 10 }} />
      <div className="skel" style={{ height: 14, width: "70%", marginTop: 18 }} />
      <div className="skel" style={{ height: 14, width: "55%", marginTop: 10 }} />
      <div className="egrid" style={{ marginTop: 32 }}>
        {[0, 1, 2].map((i) => (
          <div key={i} className="skel-card">
            <div className="skel skel-cover" />
            <div style={{ padding: 16, display: "grid", gap: 10 }}>
              <div className="skel" style={{ height: 12, width: "40%" }} />
              <div className="skel" style={{ height: 20, width: "85%" }} />
              <div className="skel" style={{ height: 12, width: "60%" }} />
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}