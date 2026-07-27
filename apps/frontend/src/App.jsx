import { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, Link } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { get } from './services/api';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import Register from './pages/Register';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import BrowseGames from './pages/BrowseGames';
import GameDetail from './pages/GameDetail';
import MyReviews from './pages/MyReviews';
import UserHome from './pages/UserHome';

function Home() {
  const [games, setGames] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    get('/games/featured')
      .then((res) => setGames(res.data.games))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="landing">
      <div className="landing-hero">
        <h1>
          Game <span>Retrospectives</span>
        </h1>
        <p>
          Discover how the games that shaped the industry changed everything.
          Only titles 5 years and older qualify — because impact takes time.
        </p>
        <div className="landing-actions">
          <Link to="/games" className="btn btn-primary" style={{ fontSize: '1rem', padding: '12px 32px' }}>
            Browse All Games
          </Link>
          <Link to="/login" className="btn btn-ghost" style={{ fontSize: '1rem', padding: '12px 32px' }}>
            Sign In
          </Link>
        </div>
      </div>
      <div className="landing-featured">
        <h2>Featured Retrospectives</h2>
        {loading ? (
          <p style={{ color: 'var(--text-dim)', textAlign: 'center', padding: 40 }}>Loading games…</p>
        ) : (
          <div className="featured-grid">
            {games.map((game) => (
              <Link to={`/games/${game.slug}`} key={game.id} className="featured-card card" style={{ textDecoration: 'none' }}>
                {game.image ? (
                  <img src={game.image} alt={game.title} className="card-img" />
                ) : (
                  <div className="card-img-placeholder">
                    {game.title.split(' ').map((w) => w[0]).join('').toUpperCase().slice(0, 3)}
                  </div>
                )}
                <h3>{game.title}</h3>
                <div className="meta">{game.year} &middot; {game.rating ? `★ ${game.rating.toFixed(1)}` : 'Industry impact'}</div>
                <p>{game.desc}</p>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Navbar />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/register" element={<Register />} />
          <Route path="/login" element={<Login />} />
          <Route path="/games" element={<BrowseGames />} />
          <Route path="/games/:slug" element={<GameDetail />} />
          <Route
            path="/home"
            element={
              <ProtectedRoute>
                <UserHome />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/my-reviews"
            element={
              <ProtectedRoute>
                <MyReviews />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
