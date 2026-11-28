const MIN = 50;

export default function AnalyzeForm({ jd, resume, onJdChange, onResumeChange, onSubmit }) {
  const ready = jd.trim().length >= MIN && resume.trim().length >= MIN;

  return (
    <section className="card">
      <h2 className="card-title">Analyze a role</h2>
      <div className="input-grid">
        <div>
          <label htmlFor="jd">Job description</label>
          <textarea
            id="jd"
            value={jd}
            onChange={(e) => onJdChange(e.target.value)}
            placeholder="Paste the full job description here…"
          />
        </div>
        <div>
          <label htmlFor="resume">Your resume or profile</label>
          <textarea
            id="resume"
            value={resume}
            onChange={(e) => onResumeChange(e.target.value)}
            placeholder="Paste your resume text. One bullet per line works best."
          />
        </div>
      </div>
      <div className="btn-row">
        <button className="btn" onClick={onSubmit} disabled={!ready}>
          Analyze fit
        </button>
      </div>
      {!ready && (
        <p className="hint">Both fields need at least {MIN} characters.</p>
      )}
    </section>
  );
}
