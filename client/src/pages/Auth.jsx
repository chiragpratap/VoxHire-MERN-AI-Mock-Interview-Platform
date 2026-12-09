 
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../context/useAuth';

export default function Auth({ mode }) {
  const { authenticate } = useAuth();
  const nav = useNavigate();

  const isSignup = mode === 'signup';

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: ''
  });

  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  function handleChange(e) {
    const { name, value } = e.target;

    setForm(prev => ({
      ...prev,
      [name]: value
    }));
  }

  async function submit(e) {
    e.preventDefault();

    if (busy) return;

    setError('');
    setBusy(true);

    try {
      const payload = {
        ...form,
        name: form.name.trim(),
        email: form.email.trim().toLowerCase()
      };

      await authenticate(
        isSignup ? 'register' : 'login',
        payload
      );

      nav('/', { replace: true });

    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Something went wrong. Please try again.'
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="shell">

      {/* Navbar */}
      <div className="nav">
        <Link className="brand" to="/">
          vox<span>hire</span>.
        </Link>

        <span className="muted small">
          AI interview practice
        </span>
      </div>

      {/* Authentication Form */}
      <section className="panel auth">

        <div className="eyebrow">
          Your interview studio
        </div>

        <h2>
          {isSignup
            ? 'Create your account'
            : 'Welcome back'}
        </h2>

        <p className="muted">
          {isSignup
            ? 'Build confidence, one answer at a time.'
            : 'Pick up where your practice left off.'}
        </p>

        <form onSubmit={submit}>

          {/* Name */}
          {isSignup && (
            <>
              <label
                className="field-label"
                htmlFor="name"
              >
                Full name
              </label>

              <input
                id="name"
                name="name"
                className="field"
                type="text"
                autoComplete="name"
                required
                value={form.name}
                onChange={handleChange}
                placeholder="Your name"
              />
            </>
          )}

          {/* Email */}
          <label
            className="field-label"
            htmlFor="email"
          >
            Email
          </label>

          <input
            id="email"
            name="email"
            className="field"
            type="email"
            autoComplete="email"
            required
            value={form.email}
            onChange={handleChange}
            placeholder="you@example.com"
          />

          {/* Password */}
          <label
            className="field-label"
            htmlFor="password"
          >
            Password
          </label>

          <div style={{ position: 'relative' }}>
            <input
              id="password"
              name="password"
              className="field"
              type={showPassword ? 'text' : 'password'}
              autoComplete={
                isSignup ? 'new-password' : 'current-password'
              }
              minLength={isSignup ? 8 : undefined}
              required
              value={form.password}
              onChange={handleChange}
              placeholder={
                isSignup
                  ? 'At least 8 characters'
                  : 'Enter your password'
              }
              style={{ paddingRight: 45 }}
            />

            <button
              type="button"
              onClick={() => setShowPassword(prev => !prev)}
              aria-label={
                showPassword ? 'Hide password' : 'Show password'
              }
              style={{
                position: 'absolute',
                right: 12,
                top: '50%',
                transform: 'translateY(-50%)',
                background: 'transparent',
                border: 'none',
                color: '#98a5ff',
                cursor: 'pointer'
              }}
            >
              {showPassword
                ? <EyeOff size={18} />
                : <Eye size={18} />}
            </button>
          </div>

          {/* Error */}
          {error && (
            <div className="error" role="alert">
              {error}
            </div>
          )}

          {/* Submit */}
          <button
            type="submit"
            className="btn"
            disabled={busy}
            style={{
              width: '100%',
              marginTop: 22
            }}
          >
            {busy
              ? 'Please wait…'
              : isSignup
                ? 'Create account'
                : 'Sign in'}
          </button>

        </form>

        {/* Switch Authentication Mode */}
        <p className="muted small">
          {isSignup
            ? 'Already have an account? '
            : 'New to VoxHire? '}

          <Link
            style={{ color: '#aab5ff' }}
            to={isSignup ? '/login' : '/signup'}
          >
            {isSignup ? 'Sign in' : 'Create an account'}
          </Link>
        </p>

      </section>
    </main>
  );
}
