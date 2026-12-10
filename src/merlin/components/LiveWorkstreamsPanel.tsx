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
              <h2 className="merlin-h2">Build progress</h2>
              <p className="merlin-muted">
                Where each part of Kalki stands right now ({tracks.length} tracks · {avgWorkPct}% done on average).
              </p>
            </div>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setOpenModal(true)}
            >
              Open full list
            </button>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 340px), 1fr))",
              gap: 10,
              marginTop: 10,
            }}
          >
            {tracks.map((w) => (
              <div
                key={w.name}
                className="merlin-waitlist-item"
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

      {/* Fixed build-status bar at the bottom of the screen */}
      <div
        role="region"
        aria-label="Build status"
        className="kalki-status-dock"
      >
        <div className="kalki-status-dock__text">
          <span className="kalki-status-dock__dot" aria-hidden="true" />
          <strong className="kalki-status-dock__label">Build status:</strong>
          <span>
            {tracks.length} tracks · {avgWorkPct}% done
          </span>
        </div>
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={() => setOpenModal(true)}
        >
          See details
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
              <h2 className="merlin-h2">Build progress</h2>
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
