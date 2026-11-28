import { useEffect, useState } from 'react';
import { scoreColor } from '../scoreColor.js';

const RADIUS = 52;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

// SVG trick: the circle's stroke is one dash as long as the circumference.
// Shifting it with stroke-dashoffset hides part of the ring; offset 0 = full ring.
export default function ScoreRing({ score }) {
  const [shown, setShown] = useState(0);

  useEffect(() => {
    const duration = 900;
    const start = performance.now();
    let frame;
    const tick = (now) => {
      const t = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3); // ease-out cubic
      setShown(Math.round(eased * score));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [score]);

  const offset = CIRCUMFERENCE * (1 - shown / 100);

  return (
    <div className="score-ring" role="img" aria-label={`Match score ${score} out of 100`}>
      <svg viewBox="0 0 120 120" width="120" height="120">
        <circle className="track" cx="60" cy="60" r={RADIUS} />
        <circle
          cx="60"
          cy="60"
          r={RADIUS}
          stroke={scoreColor(score)}
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={offset}
        />
      </svg>
      <div>
        <div className="score-number">{shown}</div>
        <div className="score-label">/ 100</div>
      </div>
    </div>
  );
}
