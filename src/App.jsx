import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { LanguageProvider } from './context/LanguageContext';
import ProtectedRoute from './components/ProtectedRoute';
import Loader from './components/Loader';

// Pages
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import LanguageLearning from './pages/LanguageLearning';
import Vocabulary from './pages/Vocabulary';
import Quiz from './pages/Quiz';
import Progress from './pages/Progress';

// Styles
import './index.css';

function App() {
  return (
    <Router>
      <AuthProvider>
        <LanguageProvider>
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<Login />} />

            {/* Protected Routes */}
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              }
            />

            <Route
              path="/language/:languageId"
              element={
                <ProtectedRoute>
                  <LanguageLearning />
                </ProtectedRoute>
              }
            />

            <Route
              path="/vocabulary/:languageId"
              element={
                <ProtectedRoute>
                  <Vocabulary />
                </ProtectedRoute>
              }
            />

            <Route
              path="/quizzes/:languageId"
              element={
                <ProtectedRoute>
                  <Dashboard /> {/* Placeholder - Create QuizList component for full implementation */}
                </ProtectedRoute>
              }
            />

            <Route
              path="/quiz/:languageId/:quizId"
              element={
                <ProtectedRoute>
                  <Quiz />
                </ProtectedRoute>
              }
            />

            <Route
              path="/progress/:languageId"
              element={
                <ProtectedRoute>
                  <Progress />
                </ProtectedRoute>
              }
            />

            {/* Fallback Route */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </LanguageProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;
