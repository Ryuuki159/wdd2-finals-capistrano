import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { get } from '../services/api';

export default function Dashboard() {
  const { user, updateProfile, changePassword, loading, error, clearError } = useAuth();
  const [profile, setProfile] = useState(null);
  const [editName, setEditName] = useState('');
  const [editBio, setEditBio] = useState('');
  const [profileMsg, setProfileMsg] = useState('');
  const [pwForm, setPwForm] = useState({
    current_password: '', new_password: '', confirm_new_password: '',
  });
  const [pwMsg, setPwMsg] = useState('');
  const [myReviews, setMyReviews] = useState([]);
  const [reviewsLoading, setReviewsLoading] = useState(true);

  useEffect(() => {
    if (user) {
      setProfile(user);
      setEditName(user.display_name || '');
      setEditBio(user.bio || '');
    }
  }, [user]);

  useEffect(() => {
    if (!user) return;
    get('/auth/me/reviews')
      .then((res) => setMyReviews(res.data.reviews))
      .catch(() => {})
      .finally(() => setReviewsLoading(false));
  }, [user]);

  async function handleProfileUpdate(e) {
    e.preventDefault();
    setProfileMsg('');
    clearError();
    try {
      await updateProfile({ display_name: editName, bio: editBio });
      setProfileMsg('Profile updated');
    } catch {
      // error handled by useAuth
    }
  }

  async function handlePasswordChange(e) {
    e.preventDefault();
    setPwMsg('');
    clearError();
    try {
      await changePassword(pwForm.current_password, pwForm.new_password, pwForm.confirm_new_password);
      setPwForm({ current_password: '', new_password: '', confirm_new_password: '' });
      setPwMsg('Password changed. Please log in again.');
    } catch {
      // error handled by useAuth
    }
  }

  const displayName = editName || profile?.display_name || profile?.email?.split('@')[0] || 'User';
  const initials = displayName
    .split(' ')
    .map((w) => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  return (
    <div className="dashboard">
      <h1>User Profile</h1>

      <div className="profile-preview card">
        <div className="preview-avatar">{initials}</div>
        <div className="preview-body">
          <div className="preview-name">{displayName}</div>
          <div className="preview-email">{profile?.email}</div>
          {editBio && <div className="preview-bio">{editBio}</div>}
        </div>
      </div>

      <div className="dashboard-section">
        <h2>Profile Details</h2>
        <div className="profile-card card">
          <div className="row"><span className="label">Email</span><span>{profile?.email}</span></div>
        </div>
      </div>

      <div className="dashboard-section">
        <h2>Edit Profile</h2>
        <div className="profile-form card">
          <form onSubmit={handleProfileUpdate}>
            <div className="form-group">
              <label htmlFor="display_name">Display Name</label>
              <input
                id="display_name"
                type="text"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                placeholder="Your display name"
              />
            </div>
            <div className="form-group">
              <label htmlFor="bio">Bio</label>
              <textarea
                id="bio"
                value={editBio}
                onChange={(e) => setEditBio(e.target.value)}
                placeholder="Tell us about yourself"
                rows={3}
              />
            </div>
            {error && <div className="form-error">{error.message}</div>}
            {profileMsg && <div className="form-success">{profileMsg}</div>}
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Saving\u2026' : 'Save Changes'}
            </button>
          </form>
        </div>
      </div>

      <div className="dashboard-section">
        <h2>Change Password</h2>
        <div className="password-form card">
          <form onSubmit={handlePasswordChange}>
            <div className="form-group">
              <label htmlFor="current_password">Current Password</label>
              <input
                id="current_password"
                type="password"
                value={pwForm.current_password}
                onChange={(e) => setPwForm({ ...pwForm, current_password: e.target.value })}
                placeholder="Enter current password"
              />
            </div>
            <div className="form-group">
              <label htmlFor="new_password">New Password</label>
              <input
                id="new_password"
                type="password"
                value={pwForm.new_password}
                onChange={(e) => setPwForm({ ...pwForm, new_password: e.target.value })}
                placeholder="Min 8 chars, uppercase, lowercase, digit"
              />
            </div>
            <div className="form-group">
              <label htmlFor="confirm_new_password">Confirm New Password</label>
              <input
                id="confirm_new_password"
                type="password"
                value={pwForm.confirm_new_password}
                onChange={(e) => setPwForm({ ...pwForm, confirm_new_password: e.target.value })}
                placeholder="Re-enter new password"
              />
            </div>
            {error && <div className="form-error">{error.message}</div>}
            {pwMsg && <div className="form-success">{pwMsg}</div>}
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Changing\u2026' : 'Change Password'}
            </button>
          </form>
        </div>
      </div>

      <div className="dashboard-section">
        <h2>My Reviews</h2>
        {reviewsLoading ? (
          <p className="browse-loading" style={{ padding: 20 }}>Loading reviews…</p>
        ) : myReviews.length === 0 ? (
          <div className="card" style={{ padding: 24 }}>
            <p style={{ color: 'var(--text-dim)', margin: 0 }}>You haven't reviewed any games yet. <Link to="/games">Browse games</Link> to leave your first review.</p>
          </div>
        ) : (
          <>
            <div className="my-reviews-list">
              {myReviews.slice(0, 3).map((r) => (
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
            {myReviews.length > 3 && (
              <Link to="/my-reviews" className="btn btn-ghost" style={{ marginTop: 12, display: 'inline-block' }}>
                View All Reviews ({myReviews.length})
              </Link>
            )}
          </>
        )}
      </div>
    </div>
  );
}
