 
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Mic,
  ArrowUpRight,
  LogOut,
  BrainCircuit,
  Clock3
} from 'lucide-react';

import { useUser, useClerk } from '@clerk/react';
import api from '../services/api';

export default function Dashboard() {
  const { user, isLoaded } = useUser();
  const { signOut } = useClerk();
  const navigate = useNavigate();

  const [items, setItems] = useState([]);
  const [role, setRole] = useState('Software Engineer');
  const [level, setLevel] = useState('Entry');
  const [questionLimit, setQuestionLimit] = useState(5);
  const [timeLimitMinutes, setTimeLimitMinutes] = useState(10);

  const [busy, setBusy] = useState(false);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [error, setError] = useState('');

  // Load interview history after Clerk authentication is ready
  useEffect(() => {
    if (!isLoaded) return;

    if (!user) {
      setLoadingHistory(false);
      return;
    }

    let cancelled = false;

    async function fetchInterviews() {
      setLoadingHistory(true);
      setError('');

      try {
        const response = await api.get('/interviews');

        if (!cancelled) {
          setItems(response.data.interviews || []);
        }
      } catch (err) {
        console.error('Failed to load interviews:', err);

        if (!cancelled) {
          setError('Could not load interview history.');
        }
      } finally {
        if (!cancelled) {
          setLoadingHistory(false);
        }
      }
    }

    fetchInterviews();

    return () => {
      cancelled = true;
    };
  }, [isLoaded, user?.id]);

  // Sign out using Clerk
  async function handleLogout() {
    try {
      await signOut({
        redirectUrl: '/sign-in'
      });
    } catch (err) {
      console.error('Logout failed:', err);
      setError('Unable to sign out. Please try again.');
    }
  }

  // Create a new interview
  async function startInterview() {
    setBusy(true);
    setError('');

    try {
      const response = await api.post('/interviews', {
        role,
        level,
        questionLimit,
        timeLimitMinutes
      });

      const interviewId = response.data.interview?._id;

      if (!interviewId) {
        throw new Error('Interview ID was not returned by the server.');
      }

      navigate(`/interview/${interviewId}`);
    } catch (err) {
      console.error('Failed to start interview:', err);

      setError(
        err.response?.data?.message ||
        err.message ||
        'Could not start interview.'
      );
    } finally {
      setBusy(false);
    }
  }

  // Calculate dashboard statistics
  const completed = items.filter(
    interview => interview.status === 'completed'
  );

  const averageScore = completed.length
    ? Math.round(
        completed.reduce(
          (sum, interview) => sum + (interview.overallScore || 0),
          0
        ) / completed.length
      )
    : 0;

  const displayName =
    user?.fullName ||
    user?.firstName ||
    user?.primaryEmailAddress?.emailAddress ||
    'User';

  return (
    <main className="shell">

      {/* Navbar */}
      <nav className="nav">
        <div className="brand">
          Vox<span>Hire</span>
        </div>

        <div className="row">
          <span className="muted small">
            {isLoaded ? displayName : 'Loading...'}
          </span>

          <button
            className="btn ghost"
            onClick={handleLogout}
            disabled={!isLoaded}
          >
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
      <section className="grid" style={{ marginBottom: 24 }}>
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
            {averageScore}
            <span className="muted" style={{ fontSize: 15 }}>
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
            {' '}Voice enabled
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
              onChange={event => setRole(event.target.value)}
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
              onChange={event => setLevel(event.target.value)}
            >
              <option value="Entry">Entry Level</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>
          </div>
        </div>

        {/* Question Count and Duration */}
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
              onChange={event =>
                setQuestionLimit(Number(event.target.value))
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
              onChange={event =>
                setTimeLimitMinutes(Number(event.target.value))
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
          {' '}
          {questionLimit} questions · {timeLimitMinutes} minutes
          {' · '}
          {level} level
        </div>

        {error && (
          <div className="error" role="alert">
            {error}
          </div>
        )}

        {/* Start Interview */}
        <div
          className="row mobile-stack"
          style={{ marginTop: 22 }}
        >
          <button
            className="btn"
            onClick={startInterview}
            disabled={busy || !isLoaded || !user}
          >
            {busy ? 'Preparing interview...' : 'Start mock interview'}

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

        {loadingHistory ? (
          <div className="panel muted">
            Loading your interview history...
          </div>
        ) : items.length === 0 ? (
          <div className="panel muted">
            Your interview history will appear here
            after your first session.
          </div>
        ) : (
          items.map(interview => (
            <Link
              key={interview._id}
              to={`/report/${interview._id}`}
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
                <strong>{interview.role}</strong>

                <div
                  className="muted small"
                  style={{ marginTop: 6 }}
                >
                  <Clock3
                    size={13}
                    style={{ verticalAlign: 'middle' }}
                  />
                  {' '}
                  {new Date(interview.createdAt).toLocaleDateString()}
                  {' · '}
                  {interview.status}
                </div>
              </div>

              <div className="row">
                <strong>
                  {interview.status === 'completed'
                    ? `${interview.overallScore}/100`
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
