import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { progressAPI } from '../services/api';
import '../styles/progress.css';

export default function Progress() {
  const { languageId } = useParams();
  const navigate = useNavigate();
  const [progress, setProgress] = useState(null);
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchProgressData();
  }, [languageId]);

  const fetchProgressData = async () => {
    try {
      setLoading(true);
      const [progressRes, leaderboardRes] = await Promise.all([
        progressAPI.getByLanguage(languageId),
        progressAPI.getLeaderboard(languageId),
      ]);
      setProgress(progressRes.data.progress);
      setLeaderboard(leaderboardRes.data.leaderboard);
    } catch (err) {
      setError('Failed to load progress data');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="loading-container">Loading progress...</div>;
  }

  if (!progress) {
    return (
      <div className="container mt-20">
        <button className="btn-secondary" onClick={() => navigate('/dashboard')}>
          ← Back to Dashboard
        </button>
        <p className="mt-20">No progress data available</p>
      </div>
    );
  }

  const vocabularyTotal = progress.vocabulary.studied + progress.vocabulary.mastered;
  const quizPassRate =
    progress.quizzes.attempted > 0
      ? ((progress.quizzes.passed / progress.quizzes.attempted) * 100).toFixed(1)
      : 0;

  return (
    <div className="progress-page">
      <div className="container">
        <button className="btn-secondary mb-20" onClick={() => navigate('/dashboard')}>
          ← Back to Dashboard
        </button>

        <div className="progress-header">
          <h2>{progress.language.name} - Learning Progress</h2>
          <p className="text-muted">Keep up the great work!</p>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        {/* Main Stats */}
        <div className="stats-grid grid grid-4">
          <div className="stat-card card">
            <h4>Level</h4>
            <p className="stat-value">{progress.level}</p>
            <p className="text-muted">Current Level</p>
          </div>

          <div className="stat-card card">
            <h4>Points</h4>
            <p className="stat-value">{progress.points}</p>
            <p className="text-muted">Total Points</p>
          </div>

          <div className="stat-card card">
            <h4>Streak 🔥</h4>
            <p className="stat-value">{progress.streakDays}</p>
            <p className="text-muted">Consecutive Days</p>
          </div>

          <div className="stat-card card">
            <h4>Learning Time</h4>
            <p className="stat-value">{progress.totalMinutesLearned}</p>
            <p className="text-muted">Minutes</p>
          </div>
        </div>

        {/* Vocabulary Progress */}
        <div className="progress-section mt-20">
          <h3>📚 Vocabulary Progress</h3>
          <div className="grid grid-3">
            <div className="progress-card card">
              <h4>Studied</h4>
              <p className="stat-value">{progress.vocabulary.studied}</p>
              <div className="progress-bar">
                <div
                  className="progress-fill"
                  style={{
                    width: `${vocabularyTotal > 0 ? (progress.vocabulary.studied / vocabularyTotal) * 100 : 0}%`,
                  }}
                ></div>
              </div>
            </div>

            <div className="progress-card card">
              <h4>Learning</h4>
              <p className="stat-value">{progress.vocabulary.learning}</p>
              <div className="progress-bar">
                <div
                  className="progress-fill"
                  style={{
                    width: `${vocabularyTotal > 0 ? (progress.vocabulary.learning / vocabularyTotal) * 100 : 0}%`,
                  }}
                ></div>
              </div>
            </div>

            <div className="progress-card card">
              <h4>Mastered</h4>
              <p className="stat-value">{progress.vocabulary.mastered}</p>
              <div className="progress-bar">
                <div
                  className="progress-fill success"
                  style={{
                    width: `${vocabularyTotal > 0 ? (progress.vocabulary.mastered / vocabularyTotal) * 100 : 0}%`,
                  }}
                ></div>
              </div>
            </div>
          </div>
        </div>

        {/* Quiz Progress */}
        <div className="progress-section mt-20">
          <h3>📋 Quiz Performance</h3>
          <div className="grid grid-3">
            <div className="progress-card card">
              <h4>Attempted</h4>
              <p className="stat-value">{progress.quizzes.attempted}</p>
              <p className="text-muted">Total Attempts</p>
            </div>

            <div className="progress-card card">
              <h4>Passed</h4>
              <p className="stat-value">{progress.quizzes.passed}</p>
              <p className="text-muted">Success Rate: {quizPassRate}%</p>
            </div>

            <div className="progress-card card">
              <h4>Average Score</h4>
              <p className="stat-value">{progress.quizzes.averageScore.toFixed(1)}%</p>
              <div className="progress-bar">
                <div
                  className="progress-fill"
                  style={{
                    width: `${progress.quizzes.averageScore}%`,
                  }}
                ></div>
              </div>
            </div>
          </div>
        </div>

        {/* Leaderboard */}
        {leaderboard.length > 0 && (
          <div className="leaderboard-section mt-20">
            <h3>🏆 Leaderboard</h3>
            <div className="leaderboard-table">
              <div className="leaderboard-header">
                <span className="rank">Rank</span>
                <span className="name">User</span>
                <span className="points">Points</span>
              </div>
              {leaderboard.map((entry, index) => (
                <div key={entry._id} className="leaderboard-row">
                  <span className="rank">
                    {index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : index + 1}
                  </span>
                  <span className="name">{entry.user.name}</span>
                  <span className="points">{entry.points}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="action-buttons mt-20">
          <button
            className="btn-primary"
            onClick={() => navigate(`/vocabulary/${languageId}`)}
          >
            📚 Practice Vocabulary
          </button>
          <button
            className="btn-secondary"
            onClick={() => navigate(`/quizzes/${languageId}`)}
          >
            📋 Take a Quiz
          </button>
        </div>
      </div>
    </div>
  );
}
