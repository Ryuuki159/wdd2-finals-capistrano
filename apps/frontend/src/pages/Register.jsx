import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

export default function Register() {
  const { register, loading, error } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '', confirm_password: '' });
  const [fieldErrors, setFieldErrors] = useState({});

  function validate() {
    const errors = {};
    if (!form.email.includes('@')) errors.email = 'Please provide a valid email address';
    if (form.password.length < 8) errors.password = 'Password must be at least 8 characters';
    if (!/[A-Z]/.test(form.password)) errors.password = 'Password needs an uppercase letter';
    if (!/[a-z]/.test(form.password)) errors.password = 'Password needs a lowercase letter';
    if (!/\d/.test(form.password)) errors.password = 'Password needs a digit';
    if (form.confirm_password !== form.password) errors.confirm_password = 'Passwords do not match';
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!validate()) return;
    try {
      await register(form.email, form.password, form.confirm_password);
      navigate('/home', { replace: true });
    } catch {
      // error handled by useAuth
    }
  }

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
    if (fieldErrors[e.target.name]) {
      setFieldErrors({ ...fieldErrors, [e.target.name]: '' });
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card card">
        <h1>Create Account</h1>
        <p className="auth-subtitle">Join the Retro App community</p>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              className={fieldErrors.email ? 'error' : ''}
              placeholder="you@example.com"
            />
            {fieldErrors.email && <span className="field-error">{fieldErrors.email}</span>}
          </div>
          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              name="password"
              value={form.password}
              onChange={handleChange}
              className={fieldErrors.password ? 'error' : ''}
              placeholder="Min 8 chars, uppercase, lowercase, digit"
            />
            {fieldErrors.password && <span className="field-error">{fieldErrors.password}</span>}
          </div>
          <div className="form-group">
            <label htmlFor="confirm_password">Confirm Password</label>
            <input
              id="confirm_password"
              type="password"
              name="confirm_password"
              value={form.confirm_password}
              onChange={handleChange}
              className={fieldErrors.confirm_password ? 'error' : ''}
              placeholder="Re-enter your password"
            />
            {fieldErrors.confirm_password && <span className="field-error">{fieldErrors.confirm_password}</span>}
          </div>
          {error && <div className="form-error">{error.message}</div>}
          <button type="submit" className="btn btn-primary" disabled={loading} style={{ width: '100%' }}>
            {loading ? 'Creating account\u2026' : 'Create Account'}
          </button>
        </form>
        <p className="form-footer">
          Already have an account? <Link to="/login">Log in</Link>
        </p>
      </div>
    </div>
  );
}
