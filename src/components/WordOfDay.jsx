import React, { useState, useEffect } from 'react';
import { vocabularyAPI } from '../services/api';
import '../styles/word-of-day.css';

export default function WordOfDay({ languageId, selectedCategory }) {
  const [wordOfDay, setWordOfDay] = useState(null);
  const [loading, setLoading] = useState(true);
  const [flipped, setFlipped] = useState(false);

  useEffect(() => {
    fetchRandomWord();
  }, [languageId, selectedCategory]);

  const fetchRandomWord = async () => {
    try {
      setLoading(true);
      const params = selectedCategory ? { category: selectedCategory } : {};
      const res = await vocabularyAPI.getByLanguage(languageId, { ...params, limit: 100 });
      
      if (res.data.vocabulary && res.data.vocabulary.length > 0) {
        // Get a random word from the list
        const randomIndex = Math.floor(Math.random() * res.data.vocabulary.length);
        setWordOfDay(res.data.vocabulary[randomIndex]);
        setFlipped(false);
      }
    } catch (err) {
      console.error('Failed to fetch word of day:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading || !wordOfDay) {
    return (
      <div className="word-of-day-container loading">
        <p>Loading today's word...</p>
      </div>
    );
  }

  return (
    <div className="word-of-day-container">
      <div className="word-of-day-header">
        <h3>✨ Featured Word</h3>
        <button className="btn-refresh" onClick={fetchRandomWord} title="Get another word">
          🔄
        </button>
      </div>

      <div
        className={`word-of-day-card ${flipped ? 'flipped' : ''}`}
        onClick={() => setFlipped(!flipped)}
      >
        <div className="word-of-day-inner">
          <div className="word-of-day-front">
            <p className="word-label">Word</p>
            <h2 className="word-text">{wordOfDay.word}</h2>
            {wordOfDay.pronunciation && (
              <p className="word-pronunciation">{wordOfDay.pronunciation}</p>
            )}
          </div>
          <div className="word-of-day-back">
            <p className="word-label">Translation</p>
            <h2 className="word-text">{wordOfDay.translation}</h2>
          </div>
        </div>
      </div>

      <div className="word-of-day-details">
        {wordOfDay.example && (
          <div className="detail-item">
            <p className="detail-label">Example:</p>
            <p className="detail-content">{wordOfDay.example}</p>
          </div>
        )}
        <div className="detail-item">
          <p className="detail-label">Category:</p>
          <span className="category-badge">{wordOfDay.category}</span>
        </div>
        <div className="detail-item">
          <p className="detail-label">Difficulty:</p>
          <span className={`difficulty-badge difficulty-${wordOfDay.difficulty.toLowerCase()}`}>
            {wordOfDay.difficulty}
          </span>
        </div>
      </div>

      <p className="word-of-day-hint">Click the card to flip</p>
    </div>
  );
}
