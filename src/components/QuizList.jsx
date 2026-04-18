import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { quizAPI } from '../services/api';
import '../styles/Dashboard.css';

export default function QuizList({ languageId }) {
  const navigate = useNavigate();
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchQuizzes();
  }, [languageId]);

  const fetchQuizzes = async () => {
    try {
      setLoading(true);
      const res = await quizAPI.getByLanguage(languageId);
      setQuizzes(res.data.quizzes);
    } catch (err) {
      setError('Failed to load quizzes');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="loading-container">Loading quizzes...</div>;
  }

  if (quizzes.length === 0) {
    return (
      <div className="container mt-20">
        <button className="btn-secondary" onClick={() => navigate('/dashboard')}>
          ← Back to Dashboard
        </button>
        <div className="text-center mt-20">
          <h2>No quizzes available</h2>
          <p>Check back soon for more content!</p>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard">
      <nav className="navbar">
        <div className="container">
          <div className="navbar-content">
            <h2>📋 Available Quizzes</h2>
            <button className="btn-secondary" onClick={() => navigate('/dashboard')}>
              Back to Dashboard
            </button>
          </div>
        </div>
      </nav>

      <main className="dashboard-content">
        <div className="container">
          {error && <div className="alert alert-error">{error}</div>}

          <div className="grid grid-3">
            {quizzes.map((quiz) => (
              <div key={quiz._id} className="card" style={{ cursor: 'pointer' }}>
                <h3>{quiz.title}</h3>
                <p className="text-muted">{quiz.description}</p>
                <div style={{ marginBottom: '15px' }}>
                  <span className={`badge badge-${quiz.difficulty.toLowerCase()}`}>
                    {quiz.difficulty}
                  </span>
                  <span style={{ marginLeft: '10px', fontSize: '0.9rem', color: '#6b7280' }}>
                    {quiz.questions.length} questions
                  </span>
                </div>
                <p className="text-muted" style={{ fontSize: '0.9rem' }}>
                  ⏱️ {quiz.timeLimit} min | Passing: {quiz.passingScore}%
                </p>
                <button
                  className="btn-primary"
                  style={{ width: '100%', marginTop: '10px' }}
                  onClick={() => navigate(`/quiz/${languageId}/${quiz._id}`)}
                >
                  Start Quiz
                </button>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
