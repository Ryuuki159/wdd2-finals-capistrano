import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { get } from '../services/api';

export default function MyReviews() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    get('/auth/me/reviews')
      .then((res) => setReviews(res.data.reviews))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="my-reviews-page">
      <h1>My Reviews</h1>

      {loading ? (
        <p className="browse-loading">Loading reviews…</p>
      ) : reviews.length === 0 ? (
        <div className="card" style={{ padding: 24 }}>
          <p style={{ color: 'var(--text-dim)', margin: 0 }}>
            You haven't reviewed any games yet. <Link to="/games">Browse games</Link> to leave your first review.
          </p>
        </div>
      ) : (
        <div className="my-reviews-list">
          {reviews.map((r) => (
            <Link to={`/games/${r.game_slug}`} key={r._id} className="my-review-item card">
              <div className="my-review-head">
                <span className="my-review-game">{r.game_name}</span>
                <span className="my-review-stars">{'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}</span>
              </div>
              {r.text && <p className="my-review-text">{r.text}</p>}
              <div className="my-review-date">{new Date(r.created_at).toLocaleDateString()}</div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
