import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { vocabularyAPI, progressAPI } from '../services/api';
import TopicJourney from '../components/TopicJourney';
import WordOfDay from '../components/WordOfDay';
import '../styles/vocabulary.css';

export default function Vocabulary() {
  const { languageId } = useParams();
  const navigate = useNavigate();
  const [vocabulary, setVocabulary] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [categories, setCategories] = useState([]);
  const [flipped, setFlipped] = useState({});
  const [error, setError] = useState('');
  const [showTopicMap, setShowTopicMap] = useState(true);

  useEffect(() => {
    fetchVocabulary();
  }, [languageId, filter, categoryFilter]);

  const fetchVocabulary = async () => {
    try {
      setLoading(true);
      const params = {};
      if (filter !== 'all') params.difficulty = filter;
      if (categoryFilter !== 'all') params.category = categoryFilter;
      const res = await vocabularyAPI.getByLanguage(languageId, params);
      setVocabulary(res.data.vocabulary);
      setCurrentIndex(0);
    } catch (err) {
      setError('Failed to load vocabulary');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const res = await vocabularyAPI.getCategories(languageId);
      setCategories(res.data.categories);
    } catch (err) {
      console.error('Failed to load categories:', err);
    }
  };

  const handleTopicSelect = (topic) => {
    setSelectedCategory(topic);
    setCategoryFilter(topic);
    setShowTopicMap(false);
  };

  const markAsLearned = async (action) => {
    try {
      await progressAPI.updateVocabularyProgress(languageId, action);
      
      // Save to localStorage for topic tracking
      if (selectedCategory) {
        const learnedKey = `learned_${languageId}_${selectedCategory}`;
        const learned = JSON.parse(localStorage.getItem(learnedKey) || '[]');
        if (!learned.includes(current._id)) {
          learned.push(current._id);
          localStorage.setItem(learnedKey, JSON.stringify(learned));
        }
      }
      
      // Move to next word
      if (currentIndex < vocabulary.length - 1) {
        setCurrentIndex(currentIndex + 1);
        setFlipped({});
      }
    } catch (err) {
      console.error('Failed to update progress:', err);
    }
  };

  if (loading) {
    return <div className="loading-container">Loading vocabulary...</div>;
  }

  // Show topic journey map if no category selected
  if (showTopicMap && !selectedCategory) {
    return (
      <div className="vocabulary-page">
        <div className="container">
          <button className="btn-secondary mb-20" onClick={() => navigate('/dashboard')}>
            ← Back to Dashboard
          </button>
          <WordOfDay languageId={languageId} selectedCategory={selectedCategory} />
          <TopicJourney 
            languageId={languageId}
            onTopicSelect={handleTopicSelect}
          />
        </div>
      </div>
    );
  }

  if (vocabulary.length === 0) {
    return (
      <div className="container mt-20">
        <button className="btn-secondary" onClick={() => {
          setSelectedCategory(null);
          setShowTopicMap(true);
          setCategoryFilter('all');
        }}>
          ← Back to Topics
        </button>
        <div className="text-center mt-20">
          <h2>No vocabulary available</h2>
          <p>Check back soon for more content!</p>
        </div>
      </div>
    );
  }

  const current = vocabulary[currentIndex];

  return (
    <div className="vocabulary-page">
      <div className="container">
        <div className="vocab-nav-buttons">
          <button className="btn-secondary" onClick={() => {
            setSelectedCategory(null);
            setShowTopicMap(true);
            setCategoryFilter('all');
          }}>
            ← Back to Topics
          </button>
          <button className="btn-secondary" onClick={() => navigate('/dashboard')}>
            Dashboard
          </button>
        </div>

        <WordOfDay languageId={languageId} selectedCategory={selectedCategory} />

        <div className="vocabulary-header">
          <h2>📚 {selectedCategory || 'Vocabulary'} Practice</h2>
          {selectedCategory && (
            <p className="topic-subtitle">Master {selectedCategory} vocabulary</p>
          )}
          <div className="progress-bar">
            <div
              className="progress-fill"
              style={{ width: `${((currentIndex + 1) / vocabulary.length) * 100}%` }}
            ></div>
          </div>
          <p className="progress-text">
            {currentIndex + 1} / {vocabulary.length}
          </p>
        </div>

        <div className="filter-buttons mb-20">
          <div className="filter-section">
            <h4>Difficulty:</h4>
            {['all', 'Easy', 'Medium', 'Hard'].map((f) => (
              <button
                key={f}
                className={`filter-btn ${filter === (f === 'all' ? 'all' : f) ? 'active' : ''}`}
                onClick={() => setFilter(f === 'all' ? 'all' : f)}
              >
                {f}
              </button>
            ))}
          </div>
          <div className="filter-section">
            <h4>Category:</h4>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="category-select"
            >
              <option value="all">All Categories</option>
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <div className="flashcard-container">
          <div
            className={`flashcard ${flipped[current._id] ? 'flipped' : ''}`}
            onClick={() =>
              setFlipped((prev) => ({
                ...prev,
                [current._id]: !prev[current._id],
              }))
            }
          >
            <div className="flashcard-inner">
              <div className="flashcard-front">
                <p className="label">Word</p>
                <h1>{current.word}</h1>
                {current.pronunciation && (
                  <p className="pronunciation">{current.pronunciation}</p>
                )}
              </div>
              <div className="flashcard-back">
                <p className="label">Translation</p>
                <h1>{current.translation}</h1>
              </div>
            </div>
          </div>

          {current.example && (
            <div className="example-section">
              <p className="text-muted">
                <strong>Example:</strong> {current.example}
              </p>
            </div>
          )}

          <div className="action-buttons">
            <button
              className="btn-danger"
              onClick={() => markAsLearned('learning')}
            >
              Still Learning
            </button>
            <button
              className="btn-primary"
              onClick={() => markAsLearned('studied')}
            >
              Know It
            </button>
            <button
              className="btn-success"
              onClick={() => markAsLearned('mastered')}
            >
              Mastered ✓
            </button>
          </div>

          <div className="navigation-buttons">
            <button
              className="btn-secondary"
              disabled={currentIndex === 0}
              onClick={() => {
                setCurrentIndex(Math.max(0, currentIndex - 1));
                setFlipped({});
              }}
            >
              ← Previous
            </button>
            <button
              className="btn-secondary"
              disabled={currentIndex === vocabulary.length - 1}
              onClick={() => {
                setCurrentIndex(Math.min(vocabulary.length - 1, currentIndex + 1));
                setFlipped({});
              }}
            >
              Next →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
