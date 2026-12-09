export function HeatwavesReproduction() {
  return (
    <div className="research-note">
      <h3>Reported reproduction results</h3>
      <p><strong>33/35</strong> analytical checks passed, according to the supplied repository review.</p>
      <p>The reproduced Random Forest topological error rate was <strong>6.98%</strong>, compared with <strong>1.35%</strong> in the source paper.</p>
      <p className="text-sm">The underlying verification report has not been independently checked for this website. These are reported results, not a live test run; no individual check statuses are inferred.</p>
      <a className="text-link" href="/evidence/heatwaves-review.json" target="_blank" rel="noopener noreferrer">Read the source excerpt</a>
    </div>
  );
}
