 
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Mic,
  ArrowUpRight,
  LogOut,
  BrainCircuit,
  Clock3
} from 'lucide-react';

import api from '../services/api';
import { useAuth } from '../context/useAuth';

export default function Dashboard() {
  const { user, logout } = useAuth();

  const [items, setItems] = useState([]);
  const [role, setRole] = useState('Software Engineer');
  const [level, setLevel] = useState('Entry');
  const [questionLimit, setQuestionLimit] = useState(5);
  const [timeLimitMinutes, setTimeLimitMinutes] = useState(10);

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const nav = useNavigate();

  useEffect(() => {
    api.get('/interviews')
      .then(r => setItems(r.data.interviews || []))
      .catch(() => {});
  }, []);

  async function start() {
    setBusy(true);
    setError('');

    try {
      const r = await api.post('/interviews', {
        role,
        level,
        questionLimit,
        timeLimitMinutes
      });

      nav(`/interview/${r.data.interview._id}`);
    } catch (e) {
      setError(
        e.response?.data?.message || 'Could not start interview'
      );
    } finally {
      setBusy(false);
    }
  }

  const completed = items.filter(
    i => i.status === 'completed'
  );

  const avg = completed.length
    ? Math.round(
        completed.reduce(
          (sum, i) => sum + (i.overallScore || 0),
          0
        ) / completed.length
      )
    : 0;

  return (
    <main className="shell">

      {/* Navbar */}
      <nav className="nav">
        <Link className="brand" to="/">
          vox<span>hire</span>.
        </Link>

        <div className="row">
          <span className="muted small">{user?.name}</span>

          <button className="btn ghost" onClick={logout}>
            <LogOut size={15} />
            <span className="small">Sign out</span>
          </button>
        </div>
      </nav>

      {/* Hero */}
      <section className="hero">
        <div className="eyebrow">
          Your personal interview coach
        </div>

        <h1>
          Speak clearly.
          <br />
          <span style={{ color: '#98a5ff' }}>
            Show what you know.
          </span>
        </h1>

        <p>
          Practise realistic interviews out loud. Get
          question-by-question feedback and a report that
          helps you improve before the real thing.
        </p>
      </section>

      {/* Statistics */}
      <section
        className="grid"
        style={{ marginBottom: 24 }}
      >
        <div className="stat">
          <span className="muted small">
            Interviews completed
          </span>
          <strong>{completed.length}</strong>
        </div>

        <div className="stat">
          <span className="muted small">
            Average score
          </span>
          <strong>
            {avg}
            <span
              className="muted"
              style={{ fontSize: 15 }}
            >
              /100
            </span>
          </strong>
        </div>

        <div className="stat">
          <span className="muted small">
            Practice sessions
          </span>
          <strong>{items.length}</strong>
        </div>
      </section>

      {/* Interview Configuration */}
      <section className="panel">

        <div className="row between">
          <div>
            <div className="eyebrow">
              Start a new session
            </div>

            <h2 style={{ margin: '8px 0' }}>
              Ready for your next interview?
            </h2>

            <p className="muted small">
              Customize your interview and practise at
              your own pace.
            </p>
          </div>

          <div className="tag">
            <Mic
              size={14}
              style={{ verticalAlign: 'middle' }}
            />
            Voice enabled
          </div>
        </div>

        {/* Role and Experience */}
        <div
          className="grid"
          style={{
            gridTemplateColumns: '2fr 1fr',
            marginTop: 22
          }}
        >
          <div>
            <label className="field-label">
              Interview role
            </label>

            <select
              className="field"
              value={role}
              onChange={e => setRole(e.target.value)}
            >
              <option>Software Engineer</option>
              <option>Frontend Developer</option>
              <option>Backend Developer</option>
              <option>Full Stack Developer</option>
            </select>
          </div>

          <div>
            <label className="field-label">
              Experience level
            </label>

            <select
              className="field"
              value={level}
              onChange={e => setLevel(e.target.value)}
            >
              <option value="Entry">Entry Level</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>
          </div>
        </div>

        {/* Question Count and Time Limit */}
        <div
          className="grid"
          style={{
            gridTemplateColumns: '1fr 1fr',
            marginTop: 18
          }}
        >
          <div>
            <label className="field-label">
              Number of questions
            </label>

            <select
              className="field"
              value={questionLimit}
              onChange={e =>
                setQuestionLimit(Number(e.target.value))
              }
            >
              <option value={3}>3 Questions</option>
              <option value={5}>5 Questions</option>
              <option value={10}>10 Questions</option>
            </select>
          </div>

          <div>
            <label className="field-label">
              Interview duration
            </label>

            <select
              className="field"
              value={timeLimitMinutes}
              onChange={e =>
                setTimeLimitMinutes(Number(e.target.value))
              }
            >
              <option value={5}>5 Minutes</option>
              <option value={10}>10 Minutes</option>
              <option value={15}>15 Minutes</option>
              <option value={30}>30 Minutes</option>
            </select>
          </div>
        </div>

        {/* Configuration Summary */}
        <div
          className="tag"
          style={{ marginTop: 18, padding: 12 }}
        >
          <Clock3
            size={15}
            style={{ verticalAlign: 'middle' }}
          />
          &nbsp;
          {questionLimit} questions · {timeLimitMinutes} minutes
          &nbsp;·&nbsp; {level} level
        </div>

        {error && (
          <div className="error">{error}</div>
        )}

        <div
          className="row mobile-stack"
          style={{ marginTop: 22 }}
        >
          <button
            className="btn"
            onClick={start}
            disabled={busy}
          >
            {busy
              ? 'Preparing interview…'
              : 'Start mock interview'}

            <ArrowUpRight
              size={16}
              style={{ verticalAlign: 'middle' }}
            />
          </button>

          <span className="muted small">
            {questionLimit} questions · {timeLimitMinutes} minutes
          </span>
        </div>
      </section>

      {/* Interview History */}
      <section style={{ marginTop: 38 }}>
        <div className="row between">
          <div>
            <div className="eyebrow">
              Your progress
            </div>

            <h2 style={{ margin: '8px 0 18px' }}>
              Recent interviews
            </h2>
          </div>

          <BrainCircuit color="#9ba8ff" />
        </div>

        {items.length === 0 ? (
          <div className="panel muted">
            Your interview history will appear here
            after your first session.
          </div>
        ) : (
          items.map(i => (
            <Link
              key={i._id}
              to={`/report/${i._id}`}
              className="answer-card"
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                textDecoration: 'none',
                color: 'inherit'
              }}
            >
              <div>
                <strong>{i.role}</strong>

                <div
                  className="muted small"
                  style={{ marginTop: 6 }}
                >
                  <Clock3
                    size={13}
                    style={{ verticalAlign: 'middle' }}
                  />
                  {' '}
                  {new Date(i.createdAt).toLocaleDateString()}
                  {' · '}
                  {i.status}
                </div>
              </div>

              <div className="row">
                <strong>
                  {i.status === 'completed'
                    ? `${i.overallScore}/100`
                    : 'In progress'}
                </strong>

                <ArrowUpRight size={16} />
              </div>
            </Link>
          ))
        )}
      </section>

    </main>
  );
}
