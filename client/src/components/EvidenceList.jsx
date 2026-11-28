export default function EvidenceList({ evidence = [] }) {
  return (
    <ol className="evidence-list">
      {evidence.map((item, i) => {
        const best = item.matches[0];
        return (
          <li key={i} className="evidence-item">
            <div className="evidence-req">{item.requirement}</div>
            {best && (
              <div className={`evidence-match ${best.strength}`}>
                <span className="evidence-sim">{best.similarity.toFixed(2)}</span>
                <span>{best.text}</span>
              </div>
            )}
          </li>
        );
      })}
    </ol>
  );
}
