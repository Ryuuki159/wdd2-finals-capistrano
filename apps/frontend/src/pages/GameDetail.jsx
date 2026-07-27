import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { get, put } from '../services/api';

function timeUntilFiveYears(released) {
  const release = new Date(released);
  const eligible = new Date(release);
  eligible.setFullYear(eligible.getFullYear() + 5);
  const now = new Date();

  if (now >= eligible) return null;

  let years = eligible.getFullYear() - now.getFullYear();
  let months = eligible.getMonth() - now.getMonth();
  if (months < 0) { years--; months += 12; }

  const parts = [];
  if (years > 0) parts.push(`${years} year${years > 1 ? 's' : ''}`);
  if (months > 0 || parts.length === 0) parts.push(`${months} month${months > 1 ? 's' : ''}`);
  return parts.join(' and ');
}

export default function GameDetail() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [game, setGame] = useState(null);
  const [loading, setLoading] = useState(true);

  const [reviews, setReviews] = useState([]);
  const [myReview, setMyReview] = useState(null);
  const [form, setForm] = useState({ rating: 5, text: '' });
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [reviewMsg, setReviewMsg] = useState('');

  const ineligible = game?.released ? timeUntilFiveYears(game.released) : null;

  useEffect(() => {
    setLoading(true);
    get(`/games/${slug}`)
      .then((res) => setGame(res.data.game))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [slug]);

  useEffect(() => {
    get(`/games/${slug}/reviews`)
      .then((res) => setReviews(res.data.reviews))
      .catch(() => {});
  }, [slug]);

  useEffect(() => {
    if (!user) return;
    get(`/games/${slug}/review`)
      .then((res) => {
        if (res.data.review) {
          setMyReview(res.data.review);
          setForm({ rating: res.data.review.rating, text: res.data.review.text });
        }
      })
      .catch(() => {});
  }, [slug, user]);

  async function handleReviewSubmit(e) {
    e.preventDefault();
    setReviewMsg('');
    setSaving(true);
    try {
      const res = await put(`/games/${slug}/review`, {
        game_name: game.title,
        rating: form.rating,
        text: form.text,
      });
      setMyReview(res.data.review);
      setReviewMsg('Review saved');
      const r = await get(`/games/${slug}/reviews`);
      setReviews(r.data.reviews);
    } catch (err) {
      setReviewMsg(err.message);
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <div className="game-detail"><p className="detail-loading">Loading game details…</p></div>;
  }

  if (!game) {
    return (
      <div className="game-detail">
        <p className="detail-loading">Game not found. <Link to="/games">Browse all games</Link></p>
      </div>
    );
  }

  return (
    <div className="game-detail">
      <button className="btn btn-ghost back-btn" onClick={() => navigate(-1)}>← Back</button>
      <div className="detail-hero">
        {game.image && <img src={game.image} alt={game.title} className="detail-bg" />}
        <div className="detail-hero-content">
          <h1>{game.title}</h1>
          <div className="detail-meta">
            {game.year && <span>{game.year}</span>}
            {game.rating && <span>★ {game.rating.toFixed(1)}</span>}
            {game.metacritic && <span className="metacritic">MC {game.metacritic}</span>}
            {game.esrb && <span>{game.esrb}</span>}
          </div>
          <div className="detail-tags">
            {game.genres?.map((g) => <span key={g} className="tag">{g}</span>)}
            {game.platforms?.map((p) => <span key={p} className="tag tag-platform">{p}</span>)}
          </div>
          <div className="detail-credits">
            {game.developers?.length > 0 && <p>Developer: {game.developers.join(', ')}</p>}
            {game.publishers?.length > 0 && <p>Publisher: {game.publishers.join(', ')}</p>}
          </div>
        </div>
      </div>

      <div className="detail-body">
        {game.desc && (
          <div className="card" style={{ padding: 24 }}>
            <h2>About</h2>
            <p className="detail-desc">{game.desc}</p>
          </div>
        )}

        <div className="detail-reviews card" style={{ padding: 24, marginTop: 24 }}>
          <h2>Reviews</h2>

          {user ? (
            ineligible && !myReview ? (
              <div className="review-not-eligible">
                <p>This game is not yet eligible for retrospectives. Games must be at least 5 years old to be reviewed.</p>
                <p className="review-countdown">Eligible in <strong>{ineligible}</strong></p>
              </div>
            ) : myReview && !editing ? (
              <div className="my-review-display">
                <div className="my-review-head">
                  <span className="my-review-game">Your Review</span>
                  <span className="my-review-stars">{'★'.repeat(myReview.rating)}{'☆'.repeat(5 - myReview.rating)}</span>
                </div>
                {myReview.text && <p className="my-review-text">{myReview.text}</p>}
                <div className="my-review-actions">
                  <button className="btn btn-ghost" onClick={() => setEditing(true)}>Edit Review</button>
                </div>
              </div>
            ) : (
              <form className="review-form" onSubmit={handleReviewSubmit}>
                <div className="review-form-row">
                  <div className="review-rating-group">
                    <label>Rating</label>
                    <div className="star-select">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <button key={n} type="button" onClick={() => setForm({ ...form, rating: n })}
                          className={n <= form.rating ? 'star star-on' : 'star star-off'}>
                          ★
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
                <div className="form-group">
                  <label htmlFor="reviewText">Your Review</label>
                  <textarea id="reviewText" rows={4} value={form.text}
                    onChange={(e) => setForm({ ...form, text: e.target.value })}
                    placeholder="Share your thoughts about this game…" maxLength={2000} />
                </div>
                {reviewMsg && (
                  <div className={reviewMsg === 'Review saved' ? 'form-success' : 'form-error'}>{reviewMsg}</div>
                )}
                <div className="my-review-form-actions">
                  <button type="submit" className="btn btn-primary" disabled={saving}>
                    {saving ? 'Saving…' : 'Save Review'}
                  </button>
                  {myReview && (
                    <button type="button" className="btn btn-ghost" onClick={() => { setEditing(false); setForm({ rating: myReview.rating, text: myReview.text }); }}>
                      Cancel
                    </button>
                  )}
                </div>
              </form>
            )
          ) : (
            <p className="detail-login-prompt">
              <Link to="/login">Sign in</Link> to leave a review.
            </p>
          )}

          <div className="reviews-list" style={{ marginTop: 24 }}>
            {reviews.length === 0 ? (
              <p className="no-reviews">No reviews yet. Be the first!</p>
            ) : (
              reviews.map((r) => (
                <div key={r._id} className="review-item">
                  <div className="review-header">
                    <span className="review-author">{r.user?.display_name || r.user?.email || 'Anonymous'}</span>
                    <span className="review-stars">{'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}</span>
                    <span className="review-date">{new Date(r.created_at).toLocaleDateString()}</span>
                  </div>
                  {r.text && <p className="review-text">{r.text}</p>}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
