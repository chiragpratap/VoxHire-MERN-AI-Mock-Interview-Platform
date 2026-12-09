 
import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  ChevronRight,
  LoaderCircle,
  Clock
} from 'lucide-react';

import api from '../services/api';

export default function Interview() {
  const { id } = useParams();
  const nav = useNavigate();

  const [data, setData] = useState(null);
  const [index, setIndex] = useState(0);
  const [transcript, setTranscript] = useState('');

  const [listening, setListening] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [voice, setVoice] = useState(true);

  // Interview countdown
  const [remainingTime, setRemainingTime] = useState(null);

  const recognition = useRef(null);
const shouldListen = useRef(false);
const requestingMic = useRef(false);

const questionStarted = useRef(Date.now());
  const finalText = useRef('');
  const completing = useRef(false);

  const current = data?.answers[index];

  // LOAD INTERVIEW
  useEffect(() => {
    let active = true;

    async function loadInterview() {
      try {
        const r = await api.get(`/interviews/${id}`);

        if (!active) return;

        const interview = r.data.interview;

        setData(interview);

        const first = interview.answers.findIndex(
          a => !a.answer?.trim()
        );

        setIndex(first < 0 ? 0 : first);

        // Prefer server-calculated remaining time.
        const remaining =
          r.data.remainingTime ??
          Math.max(
            0,
            Math.ceil(
              (
                new Date(interview.startedAt).getTime() +
                interview.timeLimitMinutes * 60000 -
                Date.now()
              ) / 1000
            )
          );

        setRemainingTime(remaining);

      } catch (e) {
        if (active) {
          setError(
            e.response?.data?.message ||
            'Could not load interview'
          );
        }
      }
    }

    loadInterview();

    return () => {
      active = false;
    };
  }, [id]);

  // INTERVIEW COUNTDOWN
  useEffect(() => {
    if (
      remainingTime === null ||
      remainingTime <= 0 ||
      data?.status !== 'in-progress'
    ) {
      return;
    }

    const timer = setInterval(() => {
      setRemainingTime(previous =>
        Math.max(0, previous - 1)
      );
    }, 1000);

    return () => clearInterval(timer);
  }, [remainingTime, data?.status]);

  // CLEANUP
useEffect(() => {
  return () => {
    shouldListen.current = false;

    window.speechSynthesis?.cancel();

    try {
      recognition.current?.stop();
    } catch (error) {
      console.warn('Speech recognition cleanup:', error);
    }

    recognition.current = null;
  };
}, []);

  // SPEAK QUESTION
  function speak(text) {
    if (!voice || !window.speechSynthesis || !text) return;

    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);

    utterance.rate = 0.94;
    utterance.pitch = 1;

    utterance.onstart = () => setSpeaking(true);
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);

    window.speechSynthesis.speak(utterance);
  }

  // ANNOUNCE CURRENT QUESTION
  useEffect(() => {
    if (current && data?.status === 'in-progress') {
      setTranscript(current.answer || '');
      finalText.current = current.answer || '';

      questionStarted.current = Date.now();

      speak(`Question ${index + 1}. ${current.question}`);
    }

    return () => {
      window.speechSynthesis?.cancel();
    };
  }, [index, data?._id]);

  // START SPEECH RECOGNITION
  async function startListening() {
    if (requestingMic.current || shouldListen.current) return;

    setError('');

    if (remainingTime <= 0) return;

    const SpeechRecognition =
      window.SpeechRecognition ||
      window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setError(
        'Speech recognition is not supported. Please use Chrome or Edge, or type your answer.'
      );
      return;
    }

    if (!navigator.mediaDevices?.getUserMedia) {
      setError(
        'Microphone access requires HTTPS or localhost. Please open the app in a secure context.'
      );
      return;
    }

    requestingMic.current = true;
    let permissionStream;

    try {
      // Ask the browser for microphone permission before starting recognition.
      permissionStream = await navigator.mediaDevices.getUserMedia({
        audio: true,
      });

      // Release this temporary stream; the SpeechRecognition API manages its own audio input.
      permissionStream.getTracks().forEach(track => track.stop());
      permissionStream = null;

      const r = new SpeechRecognition();
      recognition.current = r;

      r.lang = 'en-US';
      r.continuous = true;
      r.interimResults = true;

      shouldListen.current = true;

      r.onstart = () => {
        setListening(true);
        setError('');
      };

      r.onresult = e => {
        let interim = '';
        let finals = finalText.current;

        for (let i = e.resultIndex; i < e.results.length; i++) {
          const recognizedText = e.results[i][0].transcript;

          if (e.results[i].isFinal) {
            finals += `${recognizedText} `;
          } else {
            interim += recognizedText;
          }
        }

        finalText.current = finals;
        setTranscript((finals + interim).trim());
      };

      r.onerror = e => {
        console.error('Speech recognition error:', e.error);

        const messages = {
          'not-allowed': 'Microphone permission was denied. Allow microphone access in your browser settings.',
          'service-not-allowed': 'The browser blocked the speech recognition service.',
          'audio-capture': 'No microphone was detected. Check your microphone connection.',
          network: 'Speech recognition needs a working internet connection. Check your network and try again.',
          'no-speech': 'No speech was detected. Please speak clearly and try again.',
          aborted: 'Speech recognition was stopped.',
        };

        setError(
          messages[e.error] || `Speech recognition error: ${e.error}`
        );

        // Permission, service, and device errors cannot be fixed by restarting.
        if (
          ['not-allowed', 'service-not-allowed', 'audio-capture', 'aborted'].includes(
            e.error
          )
        ) {
          shouldListen.current = false;
          setListening(false);
        }
      };

      r.onend = () => {
        if (!shouldListen.current) {
          setListening(false);

          if (recognition.current === r) {
            recognition.current = null;
          }
          return;
        }

        // Chrome may end a continuous recognition session automatically.
        // Restart it after a short delay while the user still wants to listen.
        window.setTimeout(() => {
          if (!shouldListen.current || recognition.current !== r) return;

          try {
            r.start();
          } catch (restartError) {
            console.error('Speech recognition restart failed:', restartError);
            shouldListen.current = false;
            setListening(false);
            setError('Speech recognition stopped unexpectedly. Please click Start speaking again.');
            if (recognition.current === r) {
              recognition.current = null;
            }
          }
        }, 250);
      };

      r.start();
    } catch (error) {
      console.error('Microphone access error:', error);

      shouldListen.current = false;
      setListening(false);

      if (error.name === 'NotAllowedError' || error.name === 'SecurityError') {
        setError('Microphone permission was denied. Allow microphone access in your browser and macOS settings.');
      } else if (error.name === 'NotFoundError') {
        setError('No microphone was found. Connect or select a microphone and try again.');
      } else if (error.name === 'NotReadableError') {
        setError('Your microphone is busy or unavailable. Close other apps using it and try again.');
      } else {
        setError('Could not access the microphone. Check browser permissions and try again.');
      }
    } finally {
      if (permissionStream) {
        permissionStream.getTracks().forEach(track => track.stop());
      }

      requestingMic.current = false;
    }
  }

  // STOP SPEECH RECOGNITION
  function stopListening() {
    shouldListen.current = false;

    try {
      recognition.current?.stop();
    } catch (error) {
      console.warn('Error stopping speech recognition:', error);
    }

    setListening(false);
  }

  // COMPLETE INTERVIEW
  async function completeInterview() {
    if (completing.current) return;

    completing.current = true;

    stopListening();
    window.speechSynthesis?.cancel();

    try {
      const done = await api.post(
        `/interviews/${id}/complete`
      );

      setData(done.data.interview);

      nav(`/report/${id}`, {
        replace: true,
        state: {
          interview: done.data.interview
        }
      });

    } catch (e) {
      completing.current = false;

      setError(
        e.response?.data?.message ||
        'Could not complete interview'
      );
    }
  }

  // AUTOMATIC COMPLETION ON TIMEOUT
  useEffect(() => {
    if (
      remainingTime === 0 &&
      data?.status === 'in-progress'
    ) {
      completeInterview();
    }
  }, [remainingTime, data?.status]);

  // SAVE ANSWER AND MOVE TO NEXT QUESTION
  async function submitAnswer() {
    if (
      saving ||
      completing.current ||
      remainingTime <= 0
    ) {
      return;
    }

    stopListening();
    window.speechSynthesis?.cancel();

    if (!transcript.trim()) {
      setError('Please record or type an answer before continuing.');
      return;
    }

    setSaving(true);
    setError('');

    try {
      const elapsed = Math.floor(
        (Date.now() - questionStarted.current) / 1000
      );

      const r = await api.put(
        `/interviews/${id}/answers/${index}`,
        {
          answer: transcript,
          durationSeconds: elapsed
        }
      );

      const answers = [...data.answers];
      answers[index] = r.data.answer;

      setData({
        ...data,
        answers
      });

      // Synchronize with server
      if (typeof r.data.remainingTime === 'number') {
        setRemainingTime(r.data.remainingTime);
      }

      if (index < data.answers.length - 1) {
        setIndex(index + 1);
        setTranscript('');
        finalText.current = '';
        questionStarted.current = Date.now();

      } else {
        await completeInterview();
      }

    } catch (e) {
      setError(
        e.response?.data?.message ||
        'Could not save answer'
      );

    } finally {
      setSaving(false);
    }
  }

  if (!data) {
    return (
      <main className="shell muted">
        {error || 'Loading interview…'}
      </main>
    );
  }

  const answered = data.answers.filter(
    a => a.answer?.trim()
  ).length;

  const total = data.answers.length;

  const minutes = String(
    Math.floor((remainingTime || 0) / 60)
  ).padStart(2, '0');

  const seconds = String(
    (remainingTime || 0) % 60
  ).padStart(2, '0');

  const expired = remainingTime === 0;
  const progress = total
    ? (answered / total) * 100
    : 0;

  return (
    <main className="shell" style={{ maxWidth: 850 }}>

      {/* HEADER */}
      <div
        className="row between"
        style={{ marginBottom: 30 }}
      >
        <div className="brand">
          vox<span>hire</span>.
        </div>

        <span className="tag">
          {data.role} · {data.level}
        </span>
      </div>

      {/* TIMER */}
      <div className="panel" style={{ marginBottom: 24 }}>
        <div className="row between">
          <span className="eyebrow">
            <Clock
              size={15}
              style={{ verticalAlign: 'middle' }}
            />{' '}
            Time remaining
          </span>

          <span className="muted small">
            {data.timeLimitMinutes} minute limit
          </span>
        </div>

        <h2
          style={{
            fontSize: 36,
            margin: '12px 0',
            fontVariantNumeric: 'tabular-nums',
            color: expired
              ? '#dc5555'
              : remainingTime <= 60
                ? '#e59a36'
                : 'inherit'
          }}
        >
          {minutes}:{seconds}
        </h2>

        <div className="progress">
          <span
            style={{
              width: `${
                data.timeLimitMinutes
                  ? Math.max(
                      0,
                      (remainingTime /
                        (data.timeLimitMinutes * 60)) * 100
                    )
                  : 0
              }%`,
              background: expired ? '#dc5555' : undefined
            }}
          />
        </div>

        {expired && (
          <p className="error">
            Interview time is over. Generating your report...
          </p>
        )}
      </div>

      {/* QUESTION PROGRESS */}
      <div className="row between">
        <span className="eyebrow">
          Live interview
        </span>

        <span className="muted small">
          {answered} / {total} answered
        </span>
      </div>

      <div
        className="progress"
        style={{ marginTop: 12 }}
      >
        <span style={{ width: `${progress}%` }} />
      </div>

      <div
        className="row between"
        style={{ marginTop: 10 }}
      >
        <span className="muted small">
          Question {index + 1} of {total}
        </span>

        <span className="muted small">
          {Math.round(progress)}% completed
        </span>
      </div>

      {/* INTERVIEWER */}
      <section
        className="panel"
        style={{
          marginTop: 24,
          textAlign: 'center'
        }}
      >
        <div
          className={`orb ${
            listening ? 'listening' : ''
          } ${speaking ? 'speaking' : ''}`}
        >
          <BrainIcon />
        </div>

        <div className="eyebrow">
          {listening
            ? 'Listening to your answer'
            : speaking
              ? 'Interviewer is speaking'
              : 'Your interviewer'}
        </div>

        <h2 className="question">
          {current?.question}
        </h2>

        <div
          className="row"
          style={{
            justifyContent: 'center',
            marginBottom: 22
          }}
        >
          <button
            className="btn secondary"
            disabled={expired}
            onClick={() => speak(current?.question)}
          >
            <Volume2 size={16} /> Repeat question
          </button>

          <button
            className="btn ghost"
            onClick={() => setVoice(!voice)}
          >
            {voice
              ? <VolumeX size={16} />
              : <Volume2 size={16} />}

            {voice ? 'Mute voice' : 'Enable voice'}
          </button>
        </div>

        <div
          className="row mobile-stack"
          style={{ justifyContent: 'center' }}
        >
          <button
            className="btn"
            disabled={expired || saving}
            onClick={
              listening
                ? stopListening
                : startListening
            }
            style={{
              minWidth: 190,
              background: listening
                ? '#ff9d9d'
                : '#8998ff'
            }}
          >
            {listening ? (
              <>
                <MicOff size={17} /> Stop recording
              </>
            ) : (
              <>
                <Mic size={17} /> Start speaking
              </>
            )}
          </button>
        </div>

        <p
          className="muted small"
          style={{ marginTop: 12 }}
        >
          Speak naturally. You can edit the transcript before submitting.
        </p>
      </section>

      {/* ANSWER */}
      <section style={{ marginTop: 22 }}>
        <div className="row between">
          <label
            className="field-label"
            style={{ marginTop: 0 }}
          >
            Your answer transcript
          </label>

          <span className="muted small">
            {transcript.trim()
              ? transcript.trim().split(/\s+/).length
              : 0}{' '}
            words
          </span>
        </div>

        <textarea
          className="field transcript"
          rows="6"
          placeholder="Your spoken words will appear here… You can also type your answer."
          value={transcript}
          disabled={expired || saving}
          onChange={e => {
            setTranscript(e.target.value);
            finalText.current = e.target.value;
          }}
        />

        <div
          className="row between"
          style={{ marginTop: 16 }}
        >
          <span className="muted small">
            Your answer is evaluated when you continue.
          </span>

          <button
            className="btn"
            disabled={saving || expired || completing.current}
            onClick={submitAnswer}
          >
            {saving ? (
              <>
                <LoaderCircle
                  size={16}
                  className="animate-spin"
                />
                Evaluating…
              </>
            ) : index === total - 1 ? (
              'Finish interview'
            ) : (
              'Submit & next'
            )}

            <ChevronRight
              size={16}
              style={{ verticalAlign: 'middle' }}
            />
          </button>
        </div>

        {error && (
          <div className="error">
            {error}
          </div>
        )}
      </section>

      <div
        className="muted small"
        style={{
          marginTop: 32,
          textAlign: 'center'
        }}
      >
        Tip: Structure answers with context, action, and result.
        Use examples where possible.
      </div>
    </main>
  );
}

function BrainIcon() {
  return (
    <div
      style={{
        fontSize: 37,
        color: '#101a48',
        fontWeight: 900
      }}
    >
      V
    </div>
  );
}
