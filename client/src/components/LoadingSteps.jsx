import { useEffect, useState } from 'react';

// The server runs the whole pipeline in one request, so these stages advance on a
// timer to show what is happening; they are not live progress events.
// (Real progress would need streaming, e.g. Server-Sent Events.)
const STAGES = [
  'Splitting the job description and resume into chunks',
  'Creating embeddings for every chunk',
  'Finding the closest resume lines for each requirement',
  'Scoring requirement coverage',
  'Writing the report and interview questions',
];

export default function LoadingSteps() {
  const [active, setActive] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setActive((i) => Math.min(i + 1, STAGES.length - 1));
    }, 1400);
    return () => clearInterval(id);
  }, []);

  return (
    <section className="card loading" aria-live="polite">
      <div className="spinner" />
      <ol className="loading-steps">
        {STAGES.map((label, i) => (
          <li key={label} className={i < active ? 'step done' : i === active ? 'step active' : 'step'}>
            <span className="step-icon">{i < active ? '✓' : i + 1}</span>
            {label}
          </li>
        ))}
      </ol>
    </section>
  );
}
