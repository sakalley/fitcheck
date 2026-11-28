import { scoreColor } from '../scoreColor.js';

export default function HistoryList({ items, activeId, onOpen, onDelete }) {
  return (
    <section className="card">
      <h2 className="card-title">Previous analyses</h2>
      {items.length === 0 ? (
        <p className="empty">Your analyses will appear here after the first run.</p>
      ) : (
        <ul className="history-list">
          {items.map((item) => (
            <li key={item.id} className={item.id === activeId ? 'history-item active' : 'history-item'}>
              <button className="history-open" onClick={() => onOpen(item.id)}>
                <span className="h-score" style={{ color: scoreColor(item.score) }}>{item.score}</span>
                <span className="h-info">
                  <span className="h-company">{item.role} · {item.company}</span>
                  <span className="h-date">
                    {new Date(item.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </span>
                </span>
              </button>
              <button className="h-delete" aria-label={`Delete analysis for ${item.company}`} onClick={() => onDelete(item.id)}>
                Delete
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
