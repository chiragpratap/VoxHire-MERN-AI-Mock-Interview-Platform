 
import Interview from '../models/Interview.js';
import { evaluateAnswer } from '../services/evaluator.js';

const bank = {
  'Software Engineer': [
    'Tell me about yourself and the projects you have worked on.',
    'Explain the difference between process and thread.',
    'What happens when you enter a URL into a browser?',
    'How would you design a URL shortening service?',
    'Describe a challenging bug you solved and your debugging approach.',
    'What is the time complexity of searching in a balanced binary search tree.',
    'Explain database indexing and its trade-offs.',
    'How does authentication and authorization differ?',
    'Explain REST API design principles.',
    'How would you improve application performance?'
  ],

  'Frontend Developer': [
    'How does React reconciliation work?',
    'Explain state, props, and when you would use Context.',
    'What causes unnecessary re-renders in React?',
    'How do you improve performance and accessibility?',
    'Explain the browser event loop.',
    'What is the Virtual DOM?',
    'Explain React hooks.',
    'How do you manage API errors in React?',
    'What is lazy loading?',
    'How does browser rendering work?'
  ],

  'Backend Developer': [
    'How would you design a secure REST API?',
    'Explain indexing in MongoDB and its trade-offs.',
    'How do you handle authentication and authorization?',
    'How would you design a reliable background job system?',
    'What strategies would you use to scale Node.js?',
    'Explain database transactions.',
    'What is Redis and when would you use it?',
    'How does middleware work in Express?',
    'Explain rate limiting.',
    'How would you implement caching?'
  ],

  'Full Stack Developer': [
    'Walk me through the architecture of a full-stack project.',
    'How does authentication work between React and Express?',
    'How would you prevent duplicate form submissions?',
    'How do you manage API errors and loading states?',
    'How would you deploy and monitor a MERN application?',
    'Explain the complete request-response lifecycle.',
    'How do you manage global state in React?',
    'How would you optimize MongoDB queries?',
    'How do you secure frontend and backend applications?',
    'How would you implement real-time communication?'
  ]
};

const QUESTION_LIMITS = [3, 5, 10];
const TIME_LIMITS = [5, 10, 15, 30];

const getRemainingTime = (interview) => {
  const startTime = new Date(interview.startedAt).getTime();

  const deadline =
    startTime + interview.timeLimitMinutes * 60 * 1000;

  return Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
};

const isExpired = (interview) => {
  return getRemainingTime(interview) <= 0;
};

// CREATE INTERVIEW
export async function createInterview(req, res) {
  try {
    const {
      role = 'Software Engineer',
      level = 'Entry',
      questionLimit = 5,
      timeLimitMinutes = 10
    } = req.body;

    if (!bank[role]) {
      return res.status(400).json({
        message: 'Invalid interview role'
      });
    }

    if (!['Entry', 'Intermediate', 'Advanced'].includes(level)) {
      return res.status(400).json({
        message: 'Invalid experience level'
      });
    }

    if (!QUESTION_LIMITS.includes(Number(questionLimit))) {
      return res.status(400).json({
        message: 'Invalid question limit. Choose 3, 5, or 10.'
      });
    }

    if (!TIME_LIMITS.includes(Number(timeLimitMinutes))) {
      return res.status(400).json({
        message: 'Invalid time limit. Choose 5, 10, 15, or 30 minutes.'
      });
    }

    const questions = bank[role].slice(0, Number(questionLimit));

    const interview = await Interview.create({
      user: req.user.id,
      role,
      level,
      questionLimit: questions.length,
      timeLimitMinutes: Number(timeLimitMinutes),
      startedAt: new Date(),
      answers: questions.map(question => ({
        question,
        answer: '',
        durationSeconds: 0
      }))
    });

    return res.status(201).json({
      message: 'Interview created successfully',
      interview,
      remainingTime: timeLimitMinutes * 60
    });

  } catch (error) {
    console.error('Create Interview Error:', error);

    return res.status(500).json({
      message: 'Could not create interview'
    });
  }
}

// SAVE ANSWER
export async function saveAnswer(req, res) {
  try {
    const { answer = '', durationSeconds = 0 } = req.body;

    const interview = await Interview.findOne({
      _id: req.params.id,
      user: req.user.id
    });

    if (!interview) {
      return res.status(404).json({
        message: 'Interview not found'
      });
    }

    if (interview.status === 'completed') {
      return res.status(400).json({
        message: 'Interview is already completed'
      });
    }

    if (isExpired(interview)) {
      return res.status(400).json({
        message: 'Interview time has expired',
        remainingTime: 0
      });
    }

    const index = Number(req.params.index);

    if (
      !Number.isInteger(index) ||
      index < 0 ||
      index >= interview.answers.length
    ) {
      return res.status(400).json({
        message: 'Invalid question index'
      });
    }

    if (typeof answer !== 'string' || answer.length > 12000) {
      return res.status(400).json({
        message: 'Answer must be a string of at most 12000 characters'
      });
    }

    const item = interview.answers[index];

    // Evaluate the answer only when it changes.
    if (item.answer !== answer.trim()) {
      item.answer = answer.trim();

      item.durationSeconds = Math.max(
        0,
        Math.min(
          3600,
          Number.isFinite(Number(durationSeconds))
            ? Number(durationSeconds)
            : 0
        )
      );

      if (item.answer) {
        item.evaluation = await evaluateAnswer(
          item.question,
          item.answer,
          interview.role
        );
      } else {
        item.evaluation = undefined;
      }
    }

    await interview.save();

    return res.json({
      message: 'Answer saved successfully',
      answer: item,
      progress: interview.answers.filter(a => a.answer.trim()).length,
      total: interview.answers.length,
      remainingTime: getRemainingTime(interview)
    });

  } catch (error) {
    console.error('Save Answer Error:', error);

    return res.status(500).json({
      message: 'Could not evaluate answer'
    });
  }
}

// COMPLETE INTERVIEW
export async function completeInterview(req, res) {
  try {
    const interview = await Interview.findOne({
      _id: req.params.id,
      user: req.user.id
    });

    if (!interview) {
      return res.status(404).json({
        message: 'Interview not found'
      });
    }

    if (interview.status === 'completed') {
      return res.status(400).json({
        message: 'Interview is already completed'
      });
    }

    const evaluatedAnswers = interview.answers.filter(
      answer =>
        answer.answer?.trim() &&
        answer.evaluation &&
        Number.isFinite(Number(answer.evaluation.score))
    );

    if (!evaluatedAnswers.length) {
      return res.status(400).json({
        message: 'Answer at least one question before completing'
      });
    }

    const scores = evaluatedAnswers.map(
      answer => Number(answer.evaluation.score)
    );

    interview.overallScore = Math.round(
      scores.reduce((total, score) => total + score, 0) /
      scores.length
    );

    interview.summary =
      interview.overallScore >= 80
        ? 'Strong performance. Keep refining depth and precision.'
        : interview.overallScore >= 60
        ? 'Good foundation with opportunities to improve consistency and depth.'
        : 'Your report highlights areas to practise. Focus on structured explanations and concrete examples.';

    interview.recommendations = [
      ...new Set(
        evaluatedAnswers.flatMap(
          answer => answer.evaluation.improvements || []
        )
      )
    ].slice(0, 5);

    interview.status = 'completed';
    interview.completedAt = new Date();

    await interview.save();

    return res.json({
      message: 'Interview completed successfully',
      interview
    });

  } catch (error) {
    console.error('Complete Interview Error:', error);

    return res.status(500).json({
      message: 'Could not complete interview'
    });
  }
}

// LIST INTERVIEWS
export async function listInterviews(req, res) {
  try {
    const interviews = await Interview.find({
      user: req.user.id
    })
      .sort({ createdAt: -1 })
      .select('-answers');

    return res.json({ interviews });

  } catch (error) {
    console.error('List Interviews Error:', error);

    return res.status(500).json({
      message: 'Could not load interviews'
    });
  }
}

// GET SINGLE INTERVIEW
export async function getInterview(req, res) {
  try {
    const interview = await Interview.findOne({
      _id: req.params.id,
      user: req.user.id
    });

    if (!interview) {
      return res.status(404).json({
        message: 'Interview not found'
      });
    }

    return res.json({
      interview,
      remainingTime:
        interview.status === 'completed'
          ? 0
          : getRemainingTime(interview)
    });

  } catch (error) {
    console.error('Get Interview Error:', error);

    return res.status(500).json({
      message: 'Could not load interview'
    });
  }
}
