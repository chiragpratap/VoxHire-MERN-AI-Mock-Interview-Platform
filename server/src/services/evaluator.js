
import { GoogleGenerativeAI } from '@google/generative-ai';

const clamp = (value) => {
  const number = Number(value);

  if (!Number.isFinite(number)) return 0;

  return Math.max(0, Math.min(100, Math.round(number)));
};

// Weighted scoring is calculated by our backend,
// rather than trusting the AI to calculate the total.
function calculateScore(result) {
  return Math.round(
    result.relevance * 0.25 +
    result.correctness * 0.30 +
    result.depth * 0.20 +
    result.application * 0.15 +
    result.clarity * 0.10
  );
}

// Used when AI evaluation is unavailable.
// Do not pretend this is an AI-generated assessment.
function unavailableEvaluation(message) {
  return {
    score: 0,
    relevance: 0,
    correctness: 0,
    clarity: 0,
    depth: 0,
    application: 0,
    strengths: [],
    improvements: [
      'AI evaluation is currently unavailable. Please try again.'
    ],
    feedback: message,
    evaluationMode: 'unavailable'
  };
}

export async function evaluateAnswer(question, answer, role) {
  const cleanQuestion = String(question || '').trim();
  const cleanAnswer = String(answer || '').trim();
  const cleanRole = String(role || 'Software Engineer').trim();

  if (!cleanQuestion) {
    throw new Error('Interview question is missing.');
  }

  if (!cleanAnswer) {
    return {
      score: 0,
      relevance: 0,
      correctness: 0,
      clarity: 0,
      depth: 0,
      application: 0,
      strengths: [],
      improvements: [
        'Provide an answer to the interview question.',
        'Explain the relevant technical concepts.',
        'Include an example where appropriate.'
      ],
      feedback: 'No answer was provided.',
      evaluationMode: 'ai'
    };
  }

  if (!process.env.GEMINI_API_KEY) {
    return unavailableEvaluation(
      'Gemini API key is not configured. Evaluation could not be completed.'
    );
  }

  try {
    const genAI = new GoogleGenerativeAI(
      process.env.GEMINI_API_KEY
    );

    const model = genAI.getGenerativeModel({
      model: process.env.GEMINI_MODEL || 'gemini-2.5-flash',
      generationConfig: {
        temperature: 0.1,
        responseMimeType: 'application/json',
        maxOutputTokens: 1200
      }
    });

    const prompt = `
You are an experienced technical interviewer and an objective
technical interview evaluator.

Evaluate the candidate's answer for this role:
${cleanRole}

QUESTION:
${cleanQuestion}

CANDIDATE ANSWER:
${cleanAnswer}

IMPORTANT EVALUATION RULES:

1. Evaluate the actual meaning and technical substance of the answer.
2. Never reward an answer merely because it is long.
3. Do not assume that an answer is correct just because it contains
   technical terminology.
4. Identify technically incorrect statements and misconceptions.
5. Do not invent facts, examples, or mistakes that the candidate
   did not make.
6. Accept technically valid alternative approaches.
7. Evaluate according to the question's requirements.
8. For conceptual questions, do not require a project example
   if one is not necessary.
9. For practical questions, consider implementation details,
   trade-offs, and real-world application.
10. Do not penalize accent, speaking style, or minor grammar errors.
11. A short but accurate and relevant answer can receive a high score.
12. If the answer is incomplete, award credit for correct parts
    without assuming missing information is incorrect.
13. If the answer is irrelevant, its relevance score must be low.

SCORING RUBRIC:

RELEVANCE (25%):
Does the answer directly address the question?
Does it cover the main requirements?

TECHNICAL CORRECTNESS (30%):
Are the technical explanations accurate?
Are there factual errors or misconceptions?

DEPTH (20%):
Does the candidate explain why or how?
Does the answer demonstrate understanding rather than memorization?

PRACTICAL APPLICATION (15%):
Does the candidate demonstrate practical understanding?
Consider examples, implementation, use cases and trade-offs.
Do not penalize conceptual answers for lacking unnecessary examples.

COMMUNICATION (10%):
Is the explanation logically structured?
Can another developer understand the answer?

SCORE GUIDELINES:

90-100: Excellent, accurate and comprehensive.
75-89: Good, mostly correct with minor gaps.
60-74: Average, demonstrates basic understanding.
40-59: Weak, incomplete or contains significant gaps.
20-39: Poor, major misunderstandings.
0-19: Irrelevant, fundamentally incorrect or no meaningful answer.

Return ONLY valid JSON with this exact structure:

{
  "relevance": 0,
  "correctness": 0,
  "clarity": 0,
  "depth": 0,
  "application": 0,
  "strengths": [
    "Specific strength demonstrated by the candidate"
  ],
  "improvements": [
    "Specific technical improvement the candidate should make"
  ],
  "feedback": "A concise and personalized assessment of the answer."
}

All scores must be integers between 0 and 100.

Provide 2-3 strengths when justified.
Provide 2-3 actionable improvements.
Do not give generic praise.
`;

    const result = await model.generateContent(prompt);

    const responseText = result.response.text();

    const parsed = JSON.parse(responseText);

    const evaluation = {
      relevance: clamp(parsed.relevance),
      correctness: clamp(parsed.correctness),
      clarity: clamp(parsed.clarity),
      depth: clamp(parsed.depth),
      application: clamp(parsed.application),

      strengths: Array.isArray(parsed.strengths)
        ? parsed.strengths.slice(0, 3).map(String)
        : [],

      improvements: Array.isArray(parsed.improvements)
        ? parsed.improvements.slice(0, 3).map(String)
        : [],

      feedback: String(
        parsed.feedback || 'Evaluation completed.'
      )
    };

    // Calculate total score using our own weighted rubric.
    evaluation.score = calculateScore(evaluation);

    evaluation.evaluationMode = 'ai';

    return evaluation;

  } catch (error) {
    console.error(
      'Gemini evaluation failed:',
      error.message
    );

    return unavailableEvaluation(
      'We could not evaluate this answer because the AI evaluation service encountered an error. Please retry.'
    );
  }
}
