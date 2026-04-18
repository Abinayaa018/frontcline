import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { languageAPI, progressAPI } from '../services/api';
import '../styles/Dashboard.css';

// Language icon mapping with image URLs
const LANGUAGE_ICONS = {
  ES: { 
    flag: '🇪🇸', 
    image: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200"><rect width="200" height="50" fill="%23C60C30"/><rect y="50" width="200" height="100" fill="%23FFC400"/><rect y="150" width="200" height="50" fill="%23C60C30"/></svg>',
    accent: 'ES' 
  },
  FR: { 
    flag: '🇫🇷', 
    image: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200"><rect width="66" height="200" fill="%23002395"/><rect x="66" width="67" height="200" fill="%23FFFFFF"/><rect x="133" width="67" height="200" fill="%23ED2939"/></svg>',
    accent: 'FR' 
  },
  DE: { 
    flag: '🇩🇪', 
    image: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200"><rect width="200" height="200" fill="%23000"/><rect width="200" height="66" fill="%23FFD700"/><rect y="66" width="200" height="67" fill="%23FF0000"/><rect y="133" width="200" height="67" fill="%23ED0000"/></svg>',
    accent: 'DE' 
  },
  JP: { 
    flag: '🇯🇵', 
    image: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200"><rect width="200" height="200" fill="%23FFFFFF"/><circle cx="100" cy="100" r="60" fill="%23BC002D"/></svg>',
    accent: 'JP' 
  },
};

export default function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [languages, setLanguages] = useState([]);
  const [progress, setProgress] = useState([]);
  const [selectedLang, setSelectedLang] = useState(user?.language?._id);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [langRes, progressRes] = await Promise.all([
        languageAPI.getAll(),
        progressAPI.getAll(),
      ]);
      setLanguages(langRes.data.languages);
      setProgress(progressRes.data.progress);
    } catch (err) {
      setError('Failed to load dashboard data');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleLanguageSelect = (languageId) => {
    setSelectedLang(languageId);
    navigate(`/language/${languageId}`);
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  if (loading) {
    return <div className="loading-container">Loading...</div>;
  }

  return (
    <div className="dashboard">
      <nav className="navbar">
        <div className="container">
          <div className="navbar-content">
            <h2>🌍 Language Learning</h2>
            <div className="navbar-menu">
              <span>Welcome, {user?.name}!</span>
              <button className="btn-secondary" onClick={handleLogout}>
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="dashboard-content">
        <div className="container">
          {error && <div className="alert alert-error">{error}</div>}

          <section className="dashboard-section">
            <h2>Select a Language to Learn</h2>
            <div className="grid grid-3">
              {languages.map((lang) => (
                <div
                  key={lang._id}
                  className="language-card card"
                  onClick={() => handleLanguageSelect(lang._id)}
                >
                  <div className="language-icon-container">
                    <div className="language-flag">{lang.flag}</div>
                    {LANGUAGE_ICONS[lang.code]?.image && (
                      <img 
                        src={LANGUAGE_ICONS[lang.code]?.image} 
                        alt={lang.name}
                        className="language-accent-image"
                        onError={(e) => {
                          e.target.style.display = 'none';
                        }}
                      />
                    )}
                  </div>
                  <div className="language-code-badge">{lang.code}</div>
                  <h3>{lang.name}</h3>
                  <p className="text-muted">{lang.description}</p>
                  <span className={`badge badge-${lang.difficulty.toLowerCase()}`}>
                    {lang.difficulty}
                  </span>
                </div>
              ))}
            </div>
          </section>

          {progress.length > 0 && (
            <section className="dashboard-section mt-20">
              <h2>Your Learning Progress</h2>
              <div className="grid grid-2">
                {progress.map((p) => (
                  <div key={p._id} className="progress-card card">
                    <div className="progress-header">
                      <h4>{p.language?.name}</h4>
                      <span className="level-badge">{p.level}</span>
                    </div>
                    <div className="progress-stats">
                      <div className="stat">
                        <span className="stat-label">Vocabulary</span>
                        <span className="stat-value">{p.vocabulary.mastered}</span>
                      </div>
                      <div className="stat">
                        <span className="stat-label">Quizzes Passed</span>
                        <span className="stat-value">{p.quizzes.passed}</span>
                      </div>
                      <div className="stat">
                        <span className="stat-label">Streak Days</span>
                        <span className="stat-value">{p.streakDays}🔥</span>
                      </div>
                      <div className="stat">
                        <span className="stat-label">Points</span>
                        <span className="stat-value">{p.points}</span>
                      </div>
                    </div>
                    <button
                      className="btn-primary mt-20"
                      onClick={() => navigate(`/progress/${p.language._id}`)}
                    >
                      View Details
                    </button>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      </main>
    </div>
  );
}
