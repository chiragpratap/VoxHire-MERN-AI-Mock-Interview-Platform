 # VoxHire — MERN AI Mock Interview Platform

VoxHire is a voice-first AI-powered mock interview platform built using the MERN stack (MongoDB, Express.js, React.js, and Node.js).

It allows candidates to practice technical interviews by selecting a job role and experience level, listening to interviewer questions, answering through their microphone or keyboard, and receiving an AI-generated performance report.

## 1. Features

- **User Authentication:** Secure registration and login using JWT authentication.
- **Personal Interview History:** Each user can access their own saved interviews and reports.
- **Role-Based Questions:** Question bank for Software Engineer, Frontend Developer, Backend Developer, and Full Stack Developer roles.
- **Voice-Based Interviewer:** Uses the browser's Web Speech `SpeechSynthesis` API to read questions aloud.
- **Speech Recognition:** Converts spoken answers into text using the Web Speech `SpeechRecognition` API.
- **Editable Transcripts:** Candidates can review and edit their transcribed answers before submission.
- **AI-Powered Evaluation:** Uses Google Gemini to evaluate relevance, clarity, depth, strengths, and areas for improvement.
- **Fallback Evaluation:** Uses a deterministic baseline evaluator if the Gemini API key is unavailable or the AI service fails.
- **Persistent Reports:** Stores interview sessions, answers, evaluations, and reports in MongoDB.
- **Interview Controls:** Configurable question count and interview time limit.
- **Responsive Interface:** React-based UI with interview progress tracking and detailed performance reports.
- **Backend Security:** Helmet security headers, CORS configuration, API rate limiting, request logging, and JWT-protected routes.

## 2. Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React.js, Vite, JavaScript, CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | JWT, bcryptjs |
| AI Evaluation | Google Gemini API |
| Speech | Web Speech API |
| API Communication | Axios |
| Security | Helmet, CORS, express-rate-limit |
| Logging | Morgan |

## 3. Project Requirements

Before running the application, make sure you have installed:

- Node.js 18 or later
- npm
- MongoDB local instance or MongoDB Atlas account
- Google Gemini API key (optional)
- Chrome or Edge recommended for speech recognition

## 4. Project Structure

```text
VoxHire/
│
├── client/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   └── package.json
│
├── server/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   ├── authController.js
│   │   └── interviewController.js
│   ├── middleware/
│   │   └── auth.js
│   ├── models/
│   │   ├── User.js
│   │   └── Interview.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   └── interviewRoutes.js
│   ├── .env.example
│   ├── package.json
│   └── server.js
│
└── README.md
```

## 5. Installation and Setup

Follow these steps in order to run VoxHire locally.

### Step 1: Clone the Repository

```bash
git clone <YOUR_REPOSITORY_URL>
cd VoxHire
```

Replace `<YOUR_REPOSITORY_URL>` with your actual Git repository URL.

### Step 2: Configure the Backend

Navigate to the server directory:

```bash
cd server
```

Install the backend dependencies:

```bash
npm install
```

Create your environment file:

```bash
cp .env.example .env
```

Open `server/.env` and configure the following variables:

```env
PORT=5000

MONGODB_URI=your_mongodb_connection_string

JWT_SECRET=your_long_random_secret

GEMINI_API_KEY=your_gemini_api_key

CLIENT_URL=http://localhost:5173
```

**Environment variable details:**

- `PORT`: Backend server port. Defaults to `5000`.
- `MONGODB_URI`: MongoDB connection string from MongoDB Atlas or your local database.
- `JWT_SECRET`: Secret key used to sign and verify JWT tokens.
- `GEMINI_API_KEY`: Google Gemini API key for AI-based answer evaluation. Optional.
- `CLIENT_URL`: Frontend origin allowed by the backend CORS configuration.

If you do not configure `GEMINI_API_KEY`, VoxHire uses its baseline evaluation system.

### Step 3: Start the Backend Server

From the `server` directory, run:

```bash
npm run dev
```

The backend should start at:

```text
http://localhost:5000
```

Check the health endpoint in your browser:

```text
http://localhost:5000/api/health
```

Expected response:

```json
{
  "status": "ok",
  "service": "mock-interview-api"
}
```

Keep this terminal running.

### Step 4: Configure the Frontend

Open a **new terminal** and navigate to the client directory:

```bash
cd VoxHire/client
```

Install the frontend dependencies:

```bash
npm install
```

Create the frontend environment file:

```bash
cp .env.example .env
```

Configure `client/.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

This tells the React application where to send API requests.

### Step 5: Start the Frontend

From the `client` directory, run:

```bash
npm run dev
```

The frontend should start at:

```text
http://localhost:5173
```

Open this URL in Chrome or Edge to use VoxHire.

## 6. Application Workflow

1. Register a new account or log in.
2. Select your desired interview role.
3. Choose your experience level.
4. Configure the number of questions and interview time limit.
5. Start the interview.
6. Listen to the interviewer asking questions.
7. Answer using your microphone or type your response.
8. Review and edit the transcript before submission.
9. Submit your answer for evaluation.
10. Complete the interview and view your performance report.
11. Access previous interview reports from your dashboard.

## 7. API Documentation

Base URL:

```text
http://localhost:5000/api
```

### Authentication APIs

| Method | Endpoint | Description | Authentication |
|---|---|---|---|
| POST | `/auth/register` | Register a new user | No |
| POST | `/auth/login` | Authenticate user | No |
| GET | `/auth/me` | Get current user details | Yes |

### Interview APIs

| Method | Endpoint | Description | Authentication |
|---|---|---|---|
| POST | `/interviews` | Create a new interview | Yes |
| GET | `/interviews` | Get user's interview history | Yes |
| GET | `/interviews/:id` | Get interview details and report | Yes |
| PUT | `/interviews/:id/answers/:index` | Save and evaluate an answer | Yes |
| POST | `/interviews/:id/complete` | Complete interview and generate report | Yes |

Protected endpoints require the following request header:

```text
Authorization: Bearer <JWT_TOKEN>
```

## 8. Speech Recognition and Browser Compatibility

VoxHire uses browser-based Web Speech APIs:

- `SpeechSynthesis` reads interview questions aloud.
- `SpeechRecognition` captures spoken responses and converts them into text.

**Recommended browsers:** Google Chrome and Microsoft Edge.

Important considerations:

- Grant microphone permission when prompted.
- Speech recognition availability varies across browsers.
- If microphone transcription is unavailable, candidates can type their answers.
- Use HTTPS when deploying the application to production, as browser microphone access requires a secure context (localhost is generally treated as secure).

## 9. AI Evaluation and Fallback System

VoxHire uses Google Gemini to evaluate candidate answers based on:

- **Relevance:** How accurately the answer addresses the question.
- **Clarity:** How clearly the candidate communicates the response.
- **Depth:** How well the candidate explains concepts and demonstrates understanding.
- **Strengths:** Positive aspects of the answer.
- **Improvements:** Areas where the answer can be improved.
- **Feedback:** Overall evaluation and suggestions.

If Gemini is unavailable or the API key is not configured, the application uses a deterministic baseline evaluator.

The baseline evaluator relies on answer structure and length-based heuristics. Its scores should not be interpreted as equivalent to semantic AI evaluation.

## 10. Security and Privacy

VoxHire implements several basic security measures:

- JWT-based authentication.
- Password hashing using bcryptjs.
- Protected interview APIs.
- Per-user interview data access.
- Helmet security headers.
- CORS configuration.
- API rate limiting.
- Request logging.

For production deployment, additional safeguards are recommended:

- Explicit consent for AI-based answer evaluation.
- Clear data retention and deletion policies.
- Secure handling of API keys and environment variables.
- Monitoring and error tracking.
- Provider-specific data handling disclosures.
- Avoid submitting sensitive personal information in interview responses.

## 11. Future Improvements

Potential improvements for future versions include:

- Adaptive question generation based on candidate performance.
- Dynamic follow-up questions.
- Role-specific and experience-level-specific evaluation rubrics.
- Server-side speech transcription.
- AI evaluation retry and background queue handling.
- Evaluation provider and model metadata tracking.
- Automated testing using Jest/Vitest and Supertest.
- CI/CD pipeline and API contract validation.
- Pagination for interview history.
- Refresh-token rotation.
- Email verification and password reset.
- Account deletion and user data management.
- Calibration of AI scoring against human-reviewed interview responses.

## 12. License

This project is intended for learning, development, and demonstration purposes. Add a license file if you plan to distribute or open-source the project.