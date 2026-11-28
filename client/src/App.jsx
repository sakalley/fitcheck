import { useEffect, useRef, useState } from 'react';
import { api } from './api.js';
import AnalyzeForm from './components/AnalyzeForm.jsx';
import LoadingSteps from './components/LoadingSteps.jsx';
import Results from './components/Results.jsx';
import HistoryList from './components/HistoryList.jsx';

export default function App() {
  const [jd, setJd] = useState('');
  const [resume, setResume] = useState('');
  const [status, setStatus] = useState('idle'); // 'idle' | 'loading' | 'done'
  const [error, setError] = useState('');
  const [analysis, setAnalysis] = useState(null);
  const [history, setHistory] = useState([]);
  const resultsRef = useRef(null);

  const refreshHistory = () =>
    api.list().then(setHistory).catch(() => setHistory([]));

  useEffect(() => {
    refreshHistory();
  }, []);

  useEffect(() => {
    if (status === 'done') resultsRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [status, analysis]);

  async function handleAnalyze() {
    setError('');
    setStatus('loading');
    try {
      const data = await api.analyze(jd, resume);
      setAnalysis(data);
      setStatus('done');
      refreshHistory();
    } catch (err) {
      setError(err.message);
      setStatus('idle');
    }
  }

  async function handleOpen(id) {
    setError('');
    try {
      const data = await api.get(id);
      setJd(data.jd);
      setResume(data.resume);
      setAnalysis(data);
      setStatus('done');
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(id) {
    try {
      await api.remove(id);
      if (analysis?.id === id) {
        setAnalysis(null);
        setStatus('idle');
      }
      refreshHistory();
    } catch (err) {
      setError(err.message);
    }
  }

  function handleReset() {
    setAnalysis(null);
    setStatus('idle');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  return (
    <div className="app">
      <nav>
        <div className="logo">Fit<span>Check</span></div>
        <div className="nav-badge">Embeddings + pgvector retrieval + Claude</div>
      </nav>

      <main>
        <header className="hero">
          <h1>See how well you fit a role before you apply.</h1>
          <p>
            Paste a job description and your resume. FitCheck matches each requirement to the
            closest lines in your resume, scores the coverage, and prepares likely interview questions.
          </p>
        </header>

        {status !== 'loading' && (
          <AnalyzeForm
            jd={jd}
            resume={resume}
            onJdChange={setJd}
            onResumeChange={setResume}
            onSubmit={handleAnalyze}
          />
        )}

        {error && <div className="error-box" role="alert">{error}</div>}

        {status === 'loading' && <LoadingSteps />}

        {status === 'done' && analysis && (
          <div ref={resultsRef}>
            <Results analysis={analysis} onReset={handleReset} />
          </div>
        )}

        <HistoryList items={history} activeId={analysis?.id} onOpen={handleOpen} onDelete={handleDelete} />
      </main>

      <footer>FitCheck · study project</footer>
    </div>
  );
}
