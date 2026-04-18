import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { quizAPI, progressAPI } from '../services/api';
import '../styles/Quiz.css';

export default function Quiz() {
  const { languageId, quizId } = useParams();
  const navigate = useNavigate();
  const [quiz, setQuiz] = useState(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitted, setSubmitted] = useState(false);
  const [result, setResult] = useState(null);
  const [timeLeft, setTimeLeft] = useState(null);
  const [startTime] = useState(Date.now());

  useEffect(() => {
    if (quizId) {
      fetchQuiz();
    }
  }, [quizId]);

  useEffect(() => {
    if (!quiz || submitted) return;

    const timer = setInterval(() => {
      const elapsed = Math.floor((Date.now() - startTime) / 60000);
      setTimeLeft(quiz.timeLimit - elapsed);

      if (quiz.timeLimit - elapsed <= 0) {
        handleSubmit();
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [quiz, submitted]);

  const fetchQuiz = async () => {
    try {
      setLoading(true);
      const res = await quizAPI.getById(quizId);
      setQuiz(res.data.quiz);
      setTimeLeft(res.data.quiz.timeLimit);
    } catch (err) {
      console.error('Failed to load quiz:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAnswerChange = (questionId, answer) => {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: answer,
    }));
  };

  const handleSubmit = async () => {
    if (Object.keys(answers).length !== quiz.questions.length) {
      alert('Please answer all questions');
      return;
    }

    try {
      const formattedAnswers = quiz.questions.map((q) => ({
        questionId: q._id,
        selectedAnswer: answers[q._id],
      }));

      const timeTaken = Math.floor((Date.now() - startTime) / 60000);
      const res = await quizAPI.submitAnswers(quizId, formattedAnswers, timeTaken);

      await progressAPI.updateQuizProgress(languageId, res.data.score, res.data.passed);

      setResult(res.data);
      setSubmitted(true);
    } catch (err) {
      console.error('Failed to submit quiz:', err);
      alert('Failed to submit quiz');
    }
  };

  if (loading) {
    return <div className="loading-container">Loading quiz...</div>;
  }

  if (!quiz) {
    return (
      <div className="container mt-20">
        <button className="btn-secondary" onClick={() => navigate(-1)}>
          ← Back
        </button>
        <p className="mt-20">Quiz not found</p>
      </div>
    );
  }

  if (submitted && result) {
    return (
      <div className="quiz-result">
        <div className="container">
          <div className="result-card">
            <div className={`result-status ${result.passed ? 'passed' : 'failed'}`}>
              {result.passed ? '🎉 Congratulations!' : '📚 Try Again'}
            </div>

            <h2>Your Score: {result.score}%</h2>

            <div className="result-details">
              <div className="detail-item">
                <span>Status</span>
                <span className={result.passed ? 'text-success' : 'text-danger'}>
                  {result.passed ? 'Passed' : 'Failed'}
                </span>
              </div>
              <div className="detail-item">
                <span>Time Taken</span>
                <span>{result.attempt.timeTaken} minutes</span>
              </div>
              <div className="detail-item">
                <span>Passing Score Required</span>
                <span>{quiz.passingScore}%</span>
              </div>
            </div>

            <div className="result-actions">
              <button
                className="btn-primary"
                onClick={() => navigate(`/vocabulary/${languageId}`)}
              >
                Practice Vocabulary
              </button>
              <button
                className="btn-secondary"
                onClick={() => navigate('/dashboard')}
              >
                Back to Dashboard
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const currentQuestion = quiz.questions[currentQuestionIndex];

  return (
    <div className="quiz-page">
      <div className="container">
        <button className="btn-secondary mb-20" onClick={() => navigate(-1)}>
          ← Back
        </button>

        <div className="quiz-header">
          <div>
            <h2>{quiz.title}</h2>
            <p className="text-muted">{quiz.description}</p>
          </div>
          <div className="quiz-timer">
            <span className={timeLeft < 5 ? 'warning' : ''}>
              Time Left: {Math.max(0, timeLeft)} min
            </span>
          </div>
        </div>

        <div className="progress-bar mb-20">
          <div
            className="progress-fill"
            style={{
              width: `${((currentQuestionIndex + 1) / quiz.questions.length) * 100}%`,
            }}
          ></div>
        </div>

        <div className="quiz-content">
          <div className="question-counter">
            Question {currentQuestionIndex + 1} of {quiz.questions.length}
          </div>

          <div className="question-section">
            <h3>{currentQuestion.questionText}</h3>

            <div className="options">
              {currentQuestion.options.map((option, index) => (
                <label key={index} className="option">
                  <input
                    type="radio"
                    name={currentQuestion._id}
                    value={option}
                    checked={answers[currentQuestion._id] === option}
                    onChange={(e) =>
                      handleAnswerChange(currentQuestion._id, e.target.value)
                    }
                  />
                  <span>{option}</span>
                </label>
              ))}
            </div>

            {currentQuestion.explanation && (
              <div className="explanation">
                <p className="text-muted">💡 {currentQuestion.explanation}</p>
              </div>
            )}
          </div>

          <div className="quiz-actions">
            <button
              className="btn-secondary"
              disabled={currentQuestionIndex === 0}
              onClick={() => setCurrentQuestionIndex(currentQuestionIndex - 1)}
            >
              ← Previous
            </button>

            {currentQuestionIndex < quiz.questions.length - 1 ? (
              <button
                className="btn-primary"
                onClick={() => setCurrentQuestionIndex(currentQuestionIndex + 1)}
              >
                Next →
              </button>
            ) : (
              <button className="btn-success" onClick={handleSubmit}>
                Submit Quiz
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
