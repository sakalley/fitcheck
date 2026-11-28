import { useEffect, useState } from 'react';
import { scoreColor } from '../scoreColor.js';

export default function SkillBars({ skills }) {
  // Start bars at 0 width, then grow them on the next frame so the CSS transition runs.
  const [grown, setGrown] = useState(false);
  useEffect(() => {
    const id = requestAnimationFrame(() => setGrown(true));
    return () => cancelAnimationFrame(id);
  }, [skills]);

  return (
    <ul className="skill-list">
      {skills.map((s) => (
        <li key={s.name}>
          <div className="skill-header">
            <span className="skill-name">{s.name}</span>
            <span className="skill-pct">{s.score}%</span>
          </div>
          <div className="skill-bar-bg">
            <div
              className="skill-bar-fill"
              style={{ width: grown ? `${s.score}%` : 0, background: scoreColor(s.score) }}
            />
          </div>
          <div className="skill-note">{s.note}</div>
        </li>
      ))}
    </ul>
  );
}
