import ScoreRing from './ScoreRing.jsx';
import SkillBars from './SkillBars.jsx';
import KeywordTags from './KeywordTags.jsx';
import EvidenceList from './EvidenceList.jsx';
import QuestionList from './QuestionList.jsx';

export default function Results({ analysis, onReset }) {
  const { score, result } = analysis;

  function copyReport() {
    const text = [
      `FitCheck report: ${result.role} at ${result.company}`,
      `Score: ${score}/100 (${result.verdict})`,
      result.summary,
      '',
      `Matches: ${result.matches.join(', ')}`,
      `Partial: ${result.partials.join(', ')}`,
      `Gaps: ${result.gaps.join(', ')}`,
      '',
      'Interview questions:',
      ...result.questions.map((q, i) => `${i + 1}. [${q.category}] ${q.text}`),
    ].join('\n');
    navigator.clipboard.writeText(text);
  }

  return (
    <>
      <section className="card">
        <h2 className="card-title">Match score</h2>
        <div className="score-section">
          <ScoreRing score={score} />
          <div className="score-meta">
            <div className="score-role">{result.role} · {result.company}</div>
            <div className="score-verdict">{result.verdict}</div>
            <p className="score-summary">{result.summary}</p>
          </div>
        </div>
      </section>

      <section className="card">
        <h2 className="card-title">Skill breakdown</h2>
        <SkillBars skills={result.skills} />
      </section>

      <section className="card">
        <h2 className="card-title">Keywords</h2>
        <KeywordTags matches={result.matches} partials={result.partials} gaps={result.gaps} />
      </section>

      <section className="card">
        <h2 className="card-title">Evidence for each requirement</h2>
        <p className="hint left">The resume lines retrieved for each requirement, with their cosine similarity.</p>
        <EvidenceList evidence={result.evidence} />
      </section>

      <section className="card">
        <h2 className="card-title">Interview prep</h2>
        <QuestionList questions={result.questions} />
      </section>

      <div className="action-row">
        <button className="btn-secondary" onClick={onReset}>Analyze another role</button>
        <button className="btn-secondary" onClick={copyReport}>Copy report</button>
      </div>
    </>
  );
}
