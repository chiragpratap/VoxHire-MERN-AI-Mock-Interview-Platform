 
import { useEffect, useState } from 'react';
import { Link, useParams, useLocation } from 'react-router-dom';

import {
  ArrowLeft,
  CheckCircle2,
  Target,
  TrendingUp,
  Lightbulb,
  Clock,
  FileQuestion,
  Award
} from 'lucide-react';

import api from '../services/api';

function Metric({ label, value }) {
  const score = Math.min(100, Math.max(0, Number(value) || 0));

  return (
    <div className="stat">
      <span className="muted small">{label}</span>

      <strong>
        {score}
        <span className="muted" style={{ fontSize: 14 }}>
          /100
        </span>
      </strong>

      <div className="progress" style={{ marginTop: 10 }}>
        <span style={{ width: `${score}%` }} />
      </div>
    </div>
  );
}

function formatDuration(seconds = 0) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;

  return `${mins}m ${secs}s`;
}

export default function Report() {
  const { id } = useParams();
  const location = useLocation();

  const [interview, setInterview] = useState(
    location.state?.interview || null
  );

  const [error, setError] = useState('');

  // LOAD REPORT
  useEffect(() => {
    let active = true;

    async function loadReport() {
      try {
        const response = await api.get(`/interviews/${id}`);

        if (active) {
          setInterview(response.data.interview);
        }
      } catch (e) {
        if (active) {
          setError(
            e.response?.data?.message ||
            'Could not load report'
          );
        }
      }
    }

    if (!interview) {
      loadReport();
    }

    return () => {
      active = false;
    };
  }, [id]);

  if (!interview) {
    return (
      <main className="shell muted">
        {error || 'Loading report…'}
      </main>
    );
  }

  const answered = interview.answers.filter(
    a => a.answer?.trim()
  );

  const evaluated = answered.filter(
    a => a.evaluation &&
      Number.isFinite(Number(a.evaluation.score))
  );

  const unanswered = interview.answers.length - answered.length;

  const avg = key => {
    if (!evaluated.length) return 0;

    return Math.round(
      evaluated.reduce(
        (sum, a) => sum + (Number(a.evaluation?.[key]) || 0),
        0
      ) / evaluated.length
    );
  };

  const overallScore = Number(interview.overallScore) || 0;

  const strengths = [
    ...new Set(
      evaluated.flatMap(
        a => a.evaluation?.strengths || []
      )
    )
  ].slice(0, 5);

  const improvements = [
    ...new Set([
      ...(interview.recommendations || []),
      ...evaluated.flatMap(
        a => a.evaluation?.improvements || []
      )
    ])
  ].slice(0, 5);

  const totalDuration = answered.reduce(
    (sum, a) => sum + (Number(a.durationSeconds) || 0),
    0
  );

  return (
    <main className="shell">

      {/* NAVIGATION */}
      <nav className="nav">
        <Link className="brand" to="/">
          vox<span>hire</span>.
        </Link>

        <Link className="btn ghost" to="/">
          <ArrowLeft size={15} /> Dashboard
        </Link>
      </nav>

      {/* HERO */}
      <section className="hero">
        <div className="eyebrow">
          Interview complete · {interview.role}
        </div>

        <h1>
          Your performance
          <br />
          <span style={{ color: '#98a5ff' }}>
            at a glance.
          </span>
        </h1>

        <p>
          {interview.summary ||
            'Review your answer-level feedback and use the recommendations to guide your next practice session.'}
        </p>
      </section>

      {/* INTERVIEW DETAILS */}
      <section
        className="grid"
        style={{ marginBottom: 22 }}
      >
        <div className="stat">
          <div className="row">
            <FileQuestion size={18} />
            <span className="muted small">
              Questions
            </span>
          </div>

          <strong>
            {answered.length}/{interview.questionLimit || interview.answers.length}
          </strong>

          <span className="muted small">
            {unanswered} unanswered
          </span>
        </div>

        <div className="stat">
          <div className="row">
            <Clock size={18} />
            <span className="muted small">
              Time limit
            </span>
          </div>

          <strong>
            {interview.timeLimitMinutes || 0}
            <span className="muted" style={{ fontSize: 14 }}>
              {' '}min
            </span>
          </strong>

          <span className="muted small">
            {formatDuration(totalDuration)} answering
          </span>
        </div>

        <div className="stat">
          <div className="row">
            <Award size={18} />
            <span className="muted small">
              Experience level
            </span>
          </div>

          <strong style={{ fontSize: 22 }}>
            {interview.level}
          </strong>

          <span className="muted small">
            {interview.status === 'completed'
              ? 'Completed'
              : 'In progress'}
          </span>
        </div>
      </section>

      {/* OVERALL SCORE */}
      <section
        className="panel"
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 28,
          flexWrap: 'wrap',
          marginBottom: 22
        }}
      >
        <div>
          <div className="eyebrow">
            Overall score
          </div>

          <div className="report-score">
            {overallScore}
            <span className="muted" style={{ fontSize: 20 }}>
              /100
            </span>
          </div>

          <span className="muted small">
            Based on {evaluated.length} evaluated answers
          </span>
        </div>

        <div style={{ flex: 1, minWidth: 220 }}>
          <div
            className="progress"
            style={{ height: 12 }}
          >
            <span style={{ width: `${overallScore}%` }} />
          </div>

          <p
            className="feedback"
            style={{ marginTop: 18 }}
          >
            {overallScore >= 80
              ? 'Great work. Keep sharpening your examples and technical precision.'
              : overallScore >= 60
                ? 'You have a solid starting point. Focus on the improvement areas below.'
                : evaluated.length
                  ? 'Consistent practice will help. Start with the recommendations and try again.'
                  : 'No answers were evaluated. Complete another interview to receive a performance score.'}
          </p>
        </div>
      </section>

      {/* METRICS */}
      <div
        className="grid"
        style={{ marginBottom: 32 }}
      >
        <Metric
          label="Relevance"
          value={avg('relevance')}
        />

        <Metric
          label="Clarity"
          value={avg('clarity')}
        />

        <Metric
          label="Depth"
          value={avg('depth')}
        />
      </div>

      {/* STRENGTHS AND IMPROVEMENTS */}
      <section
        className="grid"
        style={{
          gridTemplateColumns: '1fr 1fr',
          marginBottom: 30
        }}
      >
        <div className="panel">
          <div className="row">
            <TrendingUp color="#7ce0bd" />
            <h3>Strengths</h3>
          </div>

          {strengths.map((s, i) => (
            <p key={i} className="small">
              <CheckCircle2
                size={14}
                color="#7ce0bd"
                style={{
                  verticalAlign: 'middle',
                  marginRight: 7
                }}
              />
              {s}
            </p>
          ))}

          {!strengths.length && (
            <p className="muted small">
              No evaluated strengths available.
            </p>
          )}
        </div>

        <div className="panel">
          <div className="row">
            <Lightbulb color="#aab4ff" />
            <h3>Focus areas</h3>
          </div>

          {improvements.map((s, i) => (
            <p key={i} className="small">
              {i + 1}. {s}
            </p>
          ))}

          {!improvements.length && (
            <p className="muted small">
              Keep practising with specific examples.
            </p>
          )}
        </div>
      </section>

      {/* QUESTION FEEDBACK */}
      <section>
        <div className="eyebrow">
          Detailed breakdown
        </div>

        <h2 style={{ margin: '8px 0 16px' }}>
          Question-by-question feedback
        </h2>

        {interview.answers.map((a, i) => {
          const evaluation = a.evaluation;
          const hasAnswer = Boolean(a.answer?.trim());

          return (
            <article
              className="answer-card"
              key={i}
            >
              <div className="row between">
                <h3>
                  Q{i + 1}. {a.question}
                </h3>

                <span className="tag">
                  {!hasAnswer
                    ? 'Not answered'
                    : evaluation
                      ? `${evaluation.score || 0}/100`
                      : 'Not evaluated'}
                </span>
              </div>

              <div
                className="muted small"
                style={{ marginTop: 12 }}
              >
                YOUR ANSWER
              </div>

              <p
                style={{
                  lineHeight: 1.7,
                  whiteSpace: 'pre-wrap'
                }}
              >
                {a.answer || 'No answer submitted.'}
              </p>

              <div className="muted small">
                Answer duration: {formatDuration(
                  Number(a.durationSeconds) || 0
                )}
              </div>

              {evaluation?.feedback && (
                <p className="feedback">
                  {evaluation.feedback}
                </p>
              )}

              {evaluation?.improvements?.length > 0 && (
                <div
                  className="small muted"
                  style={{ marginTop: 12 }}
                >
                  TO IMPROVE: {evaluation.improvements.join(' · ')}
                </div>
              )}
            </article>
          );
        })}
      </section>

      {/* FOOTER */}
      <div
        className="row mobile-stack"
        style={{ marginTop: 28 }}
      >
        <Link className="btn" to="/">
          Practise again
        </Link>

        <span className="muted small">
          Your report is saved to your account.
        </span>
      </div>

    </main>
  );
}
