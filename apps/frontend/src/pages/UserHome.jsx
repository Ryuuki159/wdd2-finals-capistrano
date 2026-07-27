import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { get } from '../services/api';

function Panel({ title, games, loading, empty, link }) {
  return (
    <div className="home-panel card">
      <div className="home-panel-header">
        <h2>{title}</h2>
        {link && <Link to={link} className="btn btn-ghost" style={{ fontSize: '0.85rem' }}>View All</Link>}
      </div>
      {loading ? (
        <p className="home-panel-loading">Loading…</p>
      ) : games.length === 0 ? (
        <p className="home-panel-empty">{empty}</p>
      ) : (
        <div className="home-panel-grid">
          {games.map((game) => (
            <Link to={`/games/${game.slug}`} key={game.id} className="home-panel-card">
              {game.image ? (
                <img src={game.image} alt={game.title} className="home-panel-img" />
              ) : (
                <div className="home-panel-img-placeholder">
                  {game.title.split(' ').map((w) => w[0]).join('').toUpperCase().slice(0, 2)}
                </div>
              )}
              <div className="home-panel-info">
                <div className="home-panel-title">{game.title}</div>
                <div className="home-panel-meta">
                  {game.year ?? 'TBA'}
                  {game.rating ? ` · ★ ${game.rating.toFixed(1)}` : ''}
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

export default function UserHome() {
  const [newReleases, setNewReleases] = useState([]);
  const [upcoming, setUpcoming] = useState([]);
  const [best, setBest] = useState([]);
  const [loading, setLoading] = useState([true, true, true]);

  useEffect(() => {
    get('/games/new-releases')
      .then((res) => setNewReleases(res.data.games))
      .catch(() => {})
      .finally(() => setLoading((p) => { const n = [...p]; n[0] = false; return n; }));
    get('/games/upcoming')
      .then((res) => setUpcoming(res.data.games))
      .catch(() => {})
      .finally(() => setLoading((p) => { const n = [...p]; n[1] = false; return n; }));
    get('/games/featured')
      .then((res) => setBest(res.data.games))
      .catch(() => {})
      .finally(() => setLoading((p) => { const n = [...p]; n[2] = false; return n; }));
  }, []);

  return (
    <div className="user-home">
      <h1>Welcome Back</h1>
      <p className="user-home-subtitle">Discover what's new and revisit the classics.</p>
      <div className="home-panels">
        <Panel title="New Releases" games={newReleases} loading={loading[0]} empty="No new releases found." link="/games?sort=date_desc" />
        <Panel title="Upcoming Releases" games={upcoming} loading={loading[1]} empty="No upcoming games found." />
        <Panel title="Best Retrospectives" games={best} loading={loading[2]} empty="No retrospectives yet." link="/games?sort=rating_desc" />
      </div>
    </div>
  );
}
