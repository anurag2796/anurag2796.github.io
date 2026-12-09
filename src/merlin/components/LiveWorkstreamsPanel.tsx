import { useState } from "react";
import { KALKI_WORKSTREAMS, type WorkstreamTrack } from "./rosterDefaults";

function statusClassName(status: WorkstreamTrack["status"]): string {
  if (status === "Live" || status === "Done" || status === "Active") {
    return "status status--demo";
  }
  return "status";
}

export function LiveWorkstreamsPanel({
  showInline = true,
  tracks = KALKI_WORKSTREAMS,
}: {
  showInline?: boolean;
  tracks?: WorkstreamTrack[];
}) {
  const [openModal, setOpenModal] = useState(false);
  const avgWorkPct = tracks.length
    ? Math.round(tracks.reduce((acc, w) => acc + w.pct, 0) / tracks.length)
    : 0;

  return (
    <>
      {showInline && (
        <section className="merlin-card" aria-label="Kalki Live Workstreams and Status Bars">
          <div className="merlin-row-between">
            <div>
              <h2 className="merlin-h2">Live Tasks &amp; Workstream Status Bars</h2>
              <p className="merlin-muted">
                Real-time engineering status across all active Kalki tracks ({tracks.length} tracks · {avgWorkPct}% average).
              </p>
            </div>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setOpenModal(true)}
            >
              Expand Full View
            </button>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
              gap: 10,
              marginTop: 10,
            }}
          >
            {tracks.map((w) => (
              <div
                key={w.name}
                className="merlin-waitlist-item"
                style={{ background: "#f7f5ef" }}
              >
                <div className="merlin-row-between">
                  <strong style={{ fontSize: 13 }}>{w.name}</strong>
                  <span className={statusClassName(w.status)}>
                    {w.status} · {w.pct}%
                  </span>
                </div>
                <div className="merlin-bar-track" style={{ marginTop: 6 }}>
                  <div className="merlin-bar-fill" style={{ width: `${w.pct}%` }} />
                </div>
                <span className="merlin-muted" style={{ fontSize: 12 }}>
                  {w.detail}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Sticky Bottom Status Bar Dock */}
      <div
        role="region"
        aria-label="Live Workstreams Status Bar"
        style={{
          position: "fixed",
          left: 16,
          right: 16,
          bottom: 12,
          zIndex: 60,
          background: "#141f19",
          color: "#f7f5ef",
          borderRadius: 12,
          padding: "10px 16px",
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 12,
          boxShadow: "0 14px 32px rgba(20, 31, 25, 0.28)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span
            style={{
              width: 9,
              height: 9,
              borderRadius: "50%",
              background: "#3ddc84",
              display: "inline-block",
            }}
          />
          <strong style={{ fontSize: 13 }}>Kalki Live Workstreams:</strong>
          <span style={{ fontSize: 13 }}>
            {tracks.length} tracks ({avgWorkPct}% avg progress)
          </span>
        </div>
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={() => setOpenModal(true)}
        >
          Open Live Status Pop-Up
        </button>
      </div>

      {openModal && (
        <div
          role="dialog"
          aria-modal="true"
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(15, 22, 18, 0.65)",
            display: "grid",
            placeItems: "center",
            padding: 18,
            zIndex: 90,
          }}
          onClick={() => setOpenModal(false)}
        >
          <div
            className="merlin-card"
            style={{ maxWidth: 740, width: "100%", maxHeight: "82vh", overflow: "auto" }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="merlin-row-between">
              <h2 className="merlin-h2">All Active Kalki Workstreams &amp; Status Bars</h2>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setOpenModal(false)}
              >
                Close
              </button>
            </div>
            {tracks.map((w) => (
              <div key={w.name} className="merlin-waitlist-item">
                <div className="merlin-row-between">
                  <strong>{w.name}</strong>
                  <span className={statusClassName(w.status)}>
                    {w.status} · {w.pct}%
                  </span>
                </div>
                <div className="merlin-bar-track">
                  <div className="merlin-bar-fill" style={{ width: `${w.pct}%` }} />
                </div>
                <span className="merlin-muted">{w.detail}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </>
  );
}
