import { useState } from 'react';

export default function QuestionList({ questions }) {
  const [open, setOpen] = useState(null);

  return (
    <ul className="question-list">
      {questions.map((q, i) => {
        const isOpen = open === i;
        return (
          <li key={i} className={isOpen ? 'question-item open' : 'question-item'}>
            <button
              className="question-top"
              aria-expanded={isOpen}
              onClick={() => setOpen(isOpen ? null : i)}
            >
              <span className="question-text">{q.text}</span>
              <span className="q-category">{q.category}</span>
            </button>
            {isOpen && <div className="question-hint">{q.hint}</div>}
          </li>
        );
      })}
    </ul>
  );
}
