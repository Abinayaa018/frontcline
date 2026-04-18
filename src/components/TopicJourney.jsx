import React, { useState, useEffect } from 'react';
import { vocabularyAPI, progressAPI } from '../services/api';
import '../styles/topic-journey.css';

const TOPIC_EMOJIS = {
  'Greetings & Politeness': '👋',
  'Common Nouns': '🏠',
  'Common Verbs': '🎯',
  'Family & Relationships': '👨‍👩‍👧‍👦',
  'Colors': '🎨',
  'Numbers': '🔢',
  'Food & Drinks': '🍽️',
  'Animals': '🦁',
  'Body Parts': '💪',
  'Time & Days': '📅',
  'Weather': '⛅',
  'Transportation': '🚗',
  'Professions & Occupations': '👨‍⚕️',
  'Emotions & Feelings': '😊',
  'Nature & Environment': '🌳',
  'Technology & Digital': '💻',
  'Sports & Hobbies': '⚽',
};

export default function TopicJourney({ languageId, onTopicSelect, userId }) {
  const [topics, setTopics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [topicStats, setTopicStats] = useState({});
  const [selectedTopic, setSelectedTopic] = useState(null);

  useEffect(() => {
    fetchTopics();
  }, [languageId]);

  const fetchTopics = async () => {
    try {
      setLoading(true);
      const res = await vocabularyAPI.getCategories(languageId);
      const categoriesData = res.data.categories || [];
      setTopics(categoriesData);
      
      // Fetch stats for each topic
      const stats = {};
      for (const category of categoriesData) {
        const vocabRes = await vocabularyAPI.getByLanguage(languageId, { category });
        const total = vocabRes.data.total || vocabRes.data.vocabulary?.length || 0;
        
        // Calculate learned items (those marked with learning/studied/mastered status)
        // For now, we'll simulate this based on items in local storage
        const learnedKey = `learned_${languageId}_${category}`;
        const learned = JSON.parse(localStorage.getItem(learnedKey) || '[]').length;
        
        stats[category] = {
          total: total,
          learned: learned,
        };
      }
      setTopicStats(stats);
    } catch (err) {
      console.error('Failed to load topics:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleTopicClick = (topic) => {
    setSelectedTopic(topic);
    onTopicSelect(topic);
  };

  const getProgressPercentage = (topic) => {
    if (!topicStats[topic]) return 0;
    const { total, learned } = topicStats[topic];
    return total > 0 ? Math.round((learned / total) * 100) : 0;
  };

  const getTopicStatus = (topic) => {
    const percentage = getProgressPercentage(topic);
    if (percentage === 0) return 'not-started';
    if (percentage === 100) return 'completed';
    return 'in-progress';
  };

  if (loading) {
    return <div className="journey-loading">Loading topics...</div>;
  }

  return (
    <div className="topic-journey-container">
      <div className="journey-header">
        <h2>📍 Learning Journey</h2>
        <p>Select a topic to start learning</p>
      </div>

      <div className="topics-grid">
        {topics.map((topic, index) => {
          const status = getTopicStatus(topic);
          const percentage = getProgressPercentage(topic);
          const emoji = TOPIC_EMOJIS[topic] || '📚';
          const isSelected = selectedTopic === topic;

          return (
            <div
              key={topic}
              className={`topic-card topic-${status} ${isSelected ? 'selected' : ''}`}
              onClick={() => handleTopicClick(topic)}
            >
              <div className="topic-number">{index + 1}</div>
              <div className="topic-emoji">{emoji}</div>
              <h3 className="topic-name">{topic}</h3>
              
              <div className="topic-progress">
                <div className="progress-bar-small">
                  <div 
                    className="progress-fill-small" 
                    style={{ width: `${percentage}%` }}
                  ></div>
                </div>
                <p className="progress-text-small">{percentage}%</p>
              </div>

              <div className="topic-stats">
                <span className="stat">
                  {topicStats[topic]?.total || 0} words
                </span>
              </div>

              <div className={`topic-status-badge ${status}`}>
                {status === 'completed' && '✓ Completed'}
                {status === 'in-progress' && '→ In Progress'}
                {status === 'not-started' && '○ Not Started'}
              </div>

              {isSelected && (
                <div className="topic-selected-indicator">
                  → Ready to learn
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="journey-stats">
        <div className="stat-item">
          <h4>Total Topics</h4>
          <p className="stat-value">{topics.length}</p>
        </div>
        <div className="stat-item">
          <h4>Overall Progress</h4>
          <p className="stat-value">
            {Math.round(
              topics.reduce((acc, topic) => acc + getProgressPercentage(topic), 0) / topics.length
            )}%
          </p>
        </div>
        <div className="stat-item">
          <h4>Topics Completed</h4>
          <p className="stat-value">
            {topics.filter(t => getTopicStatus(t) === 'completed').length} / {topics.length}
          </p>
        </div>
      </div>
    </div>
  );
}
