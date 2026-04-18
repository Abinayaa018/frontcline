import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { languageAPI, vocabularyAPI, quizAPI, progressAPI, authAPI } from '../services/api';
import '../styles/language-learning.css';

export default function LanguageLearning() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { languageId } = useParams();

  const [language, setLanguage] = useState(null);
  const [vocabulary, setVocabulary] = useState([]);
  const [quizzes, setQuizzes] = useState([]);
  const [progress, setProgress] = useState(null);
  const [activeTab, setActiveTab] = useState('learn'); // learn, practice, quizzes, progress
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchLanguageData();
  }, [languageId]);

  const fetchLanguageData = async () => {
    try {
      setLoading(true);
      setError('');
      
      // Fetch language details
      const langRes = await languageAPI.getById(languageId);
      setLanguage(langRes.data.language);

      // Fetch vocabulary for this language
      const vocabRes = await vocabularyAPI.getByLanguage(languageId);
      setVocabulary(vocabRes.data.vocabulary || []);

      // Fetch quizzes for this language
      const quizRes = await quizAPI.getByLanguage(languageId);
      setQuizzes(quizRes.data.quizzes || []);

      // Fetch progress for this language
      try {
        const progressRes = await progressAPI.getByLanguage(languageId);
        setProgress(progressRes.data.progress);
      } catch (err) {
        // Progress might not exist yet, that's ok
        console.log('No progress data yet');
      }

      // Select this language if not already selected
      if (!user.language || user.language._id !== languageId) {
        try {
          await authAPI.selectLanguage(languageId);
        } catch (err) {
          console.error('Failed to select language:', err);
        }
      }
    } catch (err) {
      setError('Failed to load language data');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const handleBackToDashboard = () => {
    navigate('/dashboard');
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Loading language content...</p>
      </div>
    );
  }

  if (!language) {
    return (
      <div className="error-container">
        <h2>Language not found</h2>
        <button className="btn-primary" onClick={handleBackToDashboard}>
          Back to Dashboard
        </button>
      </div>
    );
  }

  return (
    <div className="language-learning">
      {/* Header */}
      <header className="learning-header">
        <nav className="learning-navbar">
          <div className="container">
            <div className="navbar-content">
              <div className="navbar-left">
                <button className="btn-back" onClick={handleBackToDashboard}>
                  ← Back
                </button>
                <div className="language-info">
                  <span className="lang-flag">{language.flag}</span>
                  <div className="lang-text">
                    <h1>{language.name}</h1>
                    <p>{language.description}</p>
                  </div>
                </div>
              </div>
              <div className="navbar-right">
                {progress && (
                  <div className="progress-badge">
                    <div className="badge-item">
                      <span className="badge-label">Level</span>
                      <span className="badge-value">{progress.level}</span>
                    </div>
                    <div className="badge-item">
                      <span className="badge-label">Points</span>
                      <span className="badge-value">{progress.points}</span>
                    </div>
                    <div className="badge-item">
                      <span className="badge-label">Streak</span>
                      <span className="badge-value">{progress.streakDays}🔥</span>
                    </div>
                  </div>
                )}
                <button className="btn-secondary" onClick={handleLogout}>
                  Logout
                </button>
              </div>
            </div>
          </div>
        </nav>
      </header>

      {/* Tabs Navigation */}
      <div className="tabs-container">
        <div className="container">
          <div className="tabs">
            <button
              className={`tab ${activeTab === 'learn' ? 'active' : ''}`}
              onClick={() => setActiveTab('learn')}
            >
              📚 Vocabulary {vocabulary.length > 0 && `(${vocabulary.length})`}
            </button>
            <button
              className={`tab ${activeTab === 'practice' ? 'active' : ''}`}
              onClick={() => setActiveTab('practice')}
            >
              💡 Practice
            </button>
            <button
              className={`tab ${activeTab === 'quizzes' ? 'active' : ''}`}
              onClick={() => setActiveTab('quizzes')}
            >
              🧪 Quizzes {quizzes.length > 0 && `(${quizzes.length})`}
            </button>
            {progress && (
              <button
                className={`tab ${activeTab === 'progress' ? 'active' : ''}`}
                onClick={() => setActiveTab('progress')}
              >
                📊 My Progress
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="learning-content">
        <div className="container">
          {error && <div className="alert alert-error">{error}</div>}

          {/* Vocabulary Tab */}
          {activeTab === 'learn' && (
            <section className="tab-content">
              <h2>Learn Vocabulary</h2>
              {vocabulary.length === 0 ? (
                <div className="empty-state">
                  <p>No vocabulary items available yet for {language.name}</p>
                  <p className="text-muted">Check back soon!</p>
                </div>
              ) : (
                <div className="vocabulary-grid">
                  {vocabulary.map((word, idx) => (
                    <div key={word._id} className="vocab-card card">
                      <div className="vocab-number">{idx + 1}</div>
                      <div className="vocab-content">
                        <h3 className="word">{word.word}</h3>
                        <p className="pronunciation">
                          {word.pronunciation && `🔊 ${word.pronunciation}`}
                        </p>
                        <div className="translation-box">
                          <p className="label">Translation:</p>
                          <p className="translation">{word.translation}</p>
                        </div>
                        {word.example && (
                          <div className="example-box">
                            <p className="label">Example:</p>
                            <p className="example">"{word.example}"</p>
                          </div>
                        )}
                        <div className="vocab-footer">
                          <span className={`difficulty ${word.difficulty.toLowerCase()}`}>
                            {word.difficulty}
                          </span>
                          <span className="part-of-speech">{word.partOfSpeech}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}

          {/* Practice Tab */}
          {activeTab === 'practice' && (
            <section className="tab-content">
              <h2>Practice Vocabulary</h2>
              {vocabulary.length === 0 ? (
                <div className="empty-state">
                  <p>No vocabulary to practice yet</p>
                </div>
              ) : (
                <div className="practice-section">
                  <div className="practice-card card">
                    <h3>Interactive Flashcard Practice</h3>
                    <p>Click the button below to start practicing with flashcards</p>
                    <button
                      className="btn-primary btn-large"
                      onClick={() => navigate(`/vocabulary/${languageId}`)}
                    >
                      Start Flashcard Practice
                    </button>
                  </div>
                  <div className="practice-tips">
                    <h4>💡 Practice Tips:</h4>
                    <ul>
                      <li>Review each word carefully</li>
                      <li>Mark words as Learned, Studied, or Mastered</li>
                      <li>Practice regularly to improve retention</li>
                      <li>Focus on difficult words</li>
                    </ul>
                  </div>
                </div>
              )}
            </section>
          )}

          {/* Quizzes Tab */}
          {activeTab === 'quizzes' && (
            <section className="tab-content">
              <h2>Take Quizzes</h2>
              {quizzes.length === 0 ? (
                <div className="empty-state">
                  <p>No quizzes available yet for {language.name}</p>
                  <p className="text-muted">Check back soon!</p>
                </div>
              ) : (
                <div className="quizzes-grid">
                  {quizzes.map((quiz) => (
                    <div key={quiz._id} className="quiz-card card">
                      <div className="quiz-header">
                        <h3>{quiz.title}</h3>
                        <span className={`difficulty ${quiz.difficulty.toLowerCase()}`}>
                          {quiz.difficulty}
                        </span>
                      </div>
                      <p className="quiz-description">{quiz.description}</p>
                      <div className="quiz-stats">
                        <div className="stat">
                          <span className="label">Questions:</span>
                          <span className="value">{quiz.questions.length}</span>
                        </div>
                        <div className="stat">
                          <span className="label">Time Limit:</span>
                          <span className="value">{quiz.timeLimit} min</span>
                        </div>
                        <div className="stat">
                          <span className="label">Passing:</span>
                          <span className="value">{quiz.passingScore}%</span>
                        </div>
                      </div>
                      <button
                        className="btn-primary btn-full"
                        onClick={() => navigate(`/quiz/${languageId}/${quiz._id}`)}
                      >
                        Start Quiz
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}

          {/* Progress Tab */}
          {activeTab === 'progress' && progress && (
            <section className="tab-content">
              <h2>Your Learning Progress</h2>
              <div className="progress-overview">
                <div className="progress-card card">
                  <div className="progress-stat">
                    <h3>Current Level</h3>
                    <p className="large-value">{progress.level}</p>
                  </div>
                </div>
                <div className="progress-card card">
                  <div className="progress-stat">
                    <h3>Total Points</h3>
                    <p className="large-value">{progress.points}</p>
                  </div>
                </div>
                <div className="progress-card card">
                  <div className="progress-stat">
                    <h3>Learning Streak</h3>
                    <p className="large-value">{progress.streakDays}🔥</p>
                  </div>
                </div>
                <div className="progress-card card">
                  <div className="progress-stat">
                    <h3>Total Minutes</h3>
                    <p className="large-value">{progress.totalMinutesLearned}</p>
                  </div>
                </div>
              </div>

              <div className="progress-details">
                <div className="detail-section card">
                  <h3>Vocabulary Progress</h3>
                  <div className="progress-bars">
                    <div className="bar-item">
                      <span className="bar-label">Learning</span>
                      <div className="bar-background">
                        <div
                          className="bar-fill learning"
                          style={{
                            width: `${
                              vocabulary.length > 0
                                ? (progress.vocabulary.learning / vocabulary.length) * 100
                                : 0
                            }%`,
                          }}
                        ></div>
                      </div>
                      <span className="bar-value">{progress.vocabulary.learning}</span>
                    </div>
                    <div className="bar-item">
                      <span className="bar-label">Studied</span>
                      <div className="bar-background">
                        <div
                          className="bar-fill studied"
                          style={{
                            width: `${
                              vocabulary.length > 0
                                ? (progress.vocabulary.studied / vocabulary.length) * 100
                                : 0
                            }%`,
                          }}
                        ></div>
                      </div>
                      <span className="bar-value">{progress.vocabulary.studied}</span>
                    </div>
                    <div className="bar-item">
                      <span className="bar-label">Mastered</span>
                      <div className="bar-background">
                        <div
                          className="bar-fill mastered"
                          style={{
                            width: `${
                              vocabulary.length > 0
                                ? (progress.vocabulary.mastered / vocabulary.length) * 100
                                : 0
                            }%`,
                          }}
                        ></div>
                      </div>
                      <span className="bar-value">{progress.vocabulary.mastered}</span>
                    </div>
                  </div>
                </div>

                <div className="detail-section card">
                  <h3>Quiz Performance</h3>
                  <div className="quiz-stats-detail">
                    <div className="stat-item">
                      <span className="stat-label">Total Attempts</span>
                      <span className="stat-value">{progress.quizzes.attempts}</span>
                    </div>
                    <div className="stat-item">
                      <span className="stat-label">Quizzes Passed</span>
                      <span className="stat-value">{progress.quizzes.passed}</span>
                    </div>
                    <div className="stat-item">
                      <span className="stat-label">Average Score</span>
                      <span className="stat-value">
                        {progress.quizzes.attempts > 0
                          ? Math.round(progress.quizzes.averageScore)
                          : 0}
                        %
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <button
                className="btn-primary btn-large"
                onClick={() => navigate(`/progress/${languageId}`)}
              >
                View Detailed Analytics
              </button>
            </section>
          )}
        </div>
      </main>
    </div>
  );
}
