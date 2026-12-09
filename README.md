# VoxHire — MERN AI Mock Interview Platform

VoxHire is a voice-first, AI-powered mock interview platform built using the MERN stack (MongoDB, Express.js, React.js, and Node.js).

It helps candidates prepare for technical interviews through role-based mock interviews, voice interaction, editable answer transcripts, and AI-powered performance evaluation using Google Gemini.

Candidates can practice interviews, receive personalized feedback, review their performance reports, and track their interview history.

## 1. Features

### Authentication and User Management
- Secure user authentication using **Clerk**.
- Sign-up and sign-in functionality.
- Clerk-issued authentication tokens.
- Protected frontend routes.
- Backend API authentication and authorization.
- User-specific interview history and reports.

### Interview Management
- Role-based interviews for:
  - Software Engineer
  - Frontend Developer
  - Backend Developer
  - Full Stack Developer
- Configurable experience levels.
- Customizable question count and interview duration.
- Interview progress tracking.
- Persistent interview sessions and reports.

### Voice-Based Interview Experience
- Uses the browser's Web Speech `SpeechSynthesis` API to read questions aloud.
- Uses the Web Speech `SpeechRecognition` API to convert spoken answers into text.
- Supports both microphone-based and keyboard-based answers.
- Allows candidates to review and edit transcripts before submission.
- Provides text input as a fallback when speech recognition is unavailable.

### AI-Powered Evaluation
- Integrates Google Gemini API for answer evaluation.
- Evaluates answers based on:
  - Relevance
  - Clarity
  - Technical depth
  - Strengths
  - Areas for improvement
  - Overall feedback
- Generates performance scores and actionable suggestions.
- Includes a deterministic fallback evaluator when Gemini is unavailable or an API request fails.

### Data Persistence
- Stores interview sessions and answers in MongoDB.
- Maintains individual interview reports.
- Allows users to retrieve their previous interviews.
- Protects user-specific interview data through authenticated backend routes.

### Backend Security
- Clerk authentication middleware.
- Helmet security headers.
- Configurable CORS policies.
- API rate limiting using `express-rate-limit`.
- HTTP request logging using Morgan.
- Environment-based configuration.
- Secure handling of API credentials.

## 2. Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React.js, Vite, JavaScript, CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | Clerk (`@clerk/react`, `@clerk/express`) |
| AI Evaluation | Google Gemini API |
| Speech | Web Speech API |
| API Communication | Axios |
| Security | Helmet, CORS, express-rate-limit |
| Logging | Morgan |
| Version Control | Git, GitHub |
| CI | GitHub Actions |
| Deployment | Vercel (Frontend), Render (Backend) |

## 3. Prerequisites

Before running VoxHire locally, install:

- Node.js 22.x recommended.
- npm.
- MongoDB local instance or MongoDB Atlas account.
- Clerk account and application.
- Google Gemini API key (optional).
- Git.
- Google Chrome or Microsoft Edge for the best speech recognition compatibility.

## 4. Project Structure

```text
VoxHire/
│
├── client/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   ├── package.json
│   └── package-lock.json
│
├── server/
│   ├── src/
│   │   ├── config/
│   │   │   └── db.js
│   │   ├── controllers/
│   │   ├── middleware/
│   │   │   └── auth.js
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/
│   │   │   └── evaluator.js
│   │   └── server.js
│   ├── .env.example
│   ├── package.json
│   └── package-lock.json
│
├── .github/
│   └── workflows/
│       └── ci.yml
│
└── README.md
```

## 5. Installation and Local Setup

### Step 1: Clone the Repository

```bash
git clone https://github.com/chiragpratap/VoxHire-MERN-AI-Mock-Interview-Platform.git

cd VoxHire-MERN-AI-Mock-Interview-Platform
```

### Step 2: Configure the Backend

Navigate to the backend directory:

```bash
cd server
```

Install dependencies:

```bash
npm install
```

Create the environment file:

```bash
cp .env.example .env
```

Configure `server/.env`:

```env
PORT=5000

MONGODB_URI=your_mongodb_connection_string

CLERK_PUBLISHABLE_KEY=your_clerk_publishable_key

CLERK_SECRET_KEY=your_clerk_secret_key

GEMINI_API_KEY=your_gemini_api_key

GEMINI_MODEL=your_supported_gemini_model

CLIENT_URL=http://localhost:5173
```

**Environment variables:**

| Variable | Description |
|---|---|
| `PORT` | Backend server port. Defaults to 5000. |
| `MONGODB_URI` | MongoDB connection string. |
| `CLERK_PUBLISHABLE_KEY` | Clerk publishable key used by the backend integration. |
| `CLERK_SECRET_KEY` | Private Clerk secret key. |
| `GEMINI_API_KEY` | Google Gemini API key for AI evaluation. |
| `GEMINI_MODEL` | Gemini model identifier used by the evaluator. |
| `CLIENT_URL` | Frontend origin allowed by CORS. |

The Gemini API key is optional if the fallback evaluator is enabled.

**Important:** Never expose `CLERK_SECRET_KEY` or other private credentials in frontend code, GitHub repositories, or variables prefixed with `VITE_`.

### Step 3: Start the Backend

From the `server` directory:

```bash
npm run dev
```

The backend should start at:

```text
http://localhost:5000
```

Check the health endpoint:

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

Keep the backend terminal running.

### Step 4: Configure the Frontend

Open another terminal and navigate to the project root:

```bash
cd VoxHire-MERN-AI-Mock-Interview-Platform/client
```

Install frontend dependencies:

```bash
npm install
```

Create the environment file:

```bash
cp .env.example .env
```

Configure `client/.env`:

```env
VITE_API_URL=http://localhost:5000/api

VITE_CLERK_PUBLISHABLE_KEY=your_clerk_publishable_key
```

The frontend requires the Clerk publishable key. The Clerk secret key must remain exclusively on the backend.

### Step 5: Start the Frontend

From the `client` directory:

```bash
npm run dev
```

The frontend should be available at:

```text
http://localhost:5173
```

Open the URL in Chrome or Edge.

## 6. Application Workflow

1. Register or sign in using Clerk.
2. Access the protected application workspace.
3. Select an interview role.
4. Choose your experience level.
5. Configure the number of questions and interview duration.
6. Start the mock interview.
7. Listen to the interviewer reading the question.
8. Answer using your microphone or keyboard.
9. Review and edit your answer transcript.
10. Submit your answer for evaluation.
11. Receive AI-generated feedback and performance scores.
12. Complete the interview and view your performance report.
13. Access previous interviews and reports from your dashboard.

## 7. Authentication Architecture

VoxHire uses Clerk for authentication and session management.

### Frontend Authentication
- `@clerk/react` provides authentication components and hooks.
- `ClerkProvider` manages the Clerk authentication context.
- Protected routes restrict access to authenticated users.
- The Axios integration retrieves Clerk session tokens and attaches them to API requests.

### Backend Authentication
- `@clerk/express` integrates Clerk with Express.
- `clerkMiddleware()` initializes authentication context.
- Protected routes validate authenticated requests.
- Backend middleware extracts the authenticated Clerk user ID.
- User-specific database operations use the authenticated identity.

### Authentication Flow

```text
User
  |
  v
React Application
  |
  v
Clerk Authentication
  |
  v
Clerk Session Token
  |
  v
Axios Authorization Header
  |
  v
Express Backend
  |
  v
Clerk Authentication Middleware
  |
  v
Protected API Routes
  |
  v
MongoDB
```

Protected API requests include:

```text
Authorization: Bearer <CLERK_SESSION_TOKEN>
```

Clerk handles user authentication, while the backend is responsible for authorization and access control over application resources.

## 8. API Documentation

Base URL:

```text
http://localhost:5000/api
```

### Health API

| Method | Endpoint | Description |
|---|---|---|
| GET | `/health` | Check backend health |

### Authentication APIs

The authentication endpoints depend on the current Clerk integration. Sign-up and sign-in are handled through Clerk rather than the previous custom JWT registration and login flow.

| Method | Endpoint | Description |
|---|---|---|
| GET | `/auth/me` | Retrieve authenticated user details |

### Interview APIs

| Method | Endpoint | Description | Authentication |
|---|---|---|---|
| POST | `/interviews` | Create a new interview | Required |
| GET | `/interviews` | Retrieve interview history | Required |
| GET | `/interviews/:id` | Retrieve interview details and report | Required |
| PUT | `/interviews/:id/answers/:index` | Save and evaluate an answer | Required |
| POST | `/interviews/:id/complete` | Complete interview and generate report | Required |

All protected endpoints require a valid Clerk session token.

*Note: Verify the route definitions in the current backend before treating this table as a complete API contract.*

## 9. AI Evaluation System

VoxHire uses the Google Gemini API to evaluate candidate responses.

The evaluation service considers:

- **Relevance:** Whether the response addresses the interview question.
- **Clarity:** How clearly the candidate communicates the answer.
- **Depth:** How well the candidate explains technical concepts.
- **Strengths:** Positive aspects of the response.
- **Improvements:** Specific areas that need improvement.
- **Feedback:** Actionable suggestions for future interviews.

### Fallback Evaluation

When Gemini is unavailable, the application uses a deterministic baseline evaluator.

The fallback system uses predefined heuristics, such as answer length and response structure, to generate basic feedback.

Its results are intended as a fallback and should not be considered equivalent to semantic AI evaluation.

## 10. Speech Recognition and Browser Compatibility

VoxHire uses browser-native Web Speech APIs.

| API | Purpose |
|---|---|
| SpeechSynthesis | Reads interview questions aloud. |
| SpeechRecognition | Converts spoken answers into text. |

**Recommended browsers:** Google Chrome and Microsoft Edge.

Important considerations:

- Grant microphone permission when prompted.
- Speech recognition availability depends on browser support and network conditions.
- Speech recognition may fail because of browser, network, or service restrictions.
- Candidates can manually type answers when voice input is unavailable.
- Production deployment should use HTTPS for microphone access and speech-related browser features.

## 11. Security and Privacy

VoxHire implements the following security measures:

- Clerk-based authentication.
- Protected backend routes.
- User-specific interview data access.
- Helmet security headers.
- Configurable CORS policies.
- API rate limiting.
- Environment-based secret management.
- HTTP request logging.
- Secure frontend/backend separation.

### Production Security Recommendations

- Keep private API credentials out of frontend bundles.
- Validate ownership before returning or modifying interview records.
- Apply request validation and appropriate error handling.
- Configure restrictive CORS origins.
- Implement appropriate data retention and deletion policies.
- Obtain user consent for AI-based evaluation.
- Disclose relevant third-party data processing.
- Avoid collecting unnecessary sensitive personal information.

## 12. Deployment

VoxHire uses separate frontend and backend deployments.

| Component | Platform |
|---|---|
| Frontend | Vercel |
| Backend | Render |
| Database | MongoDB Atlas |
| Authentication | Clerk |
| AI Evaluation | Google Gemini |

### Backend Deployment — Render

Configure the Render Web Service:

- **Repository:** VoxHire GitHub repository.
- **Branch:** `main`.
- **Root Directory:** `server`.
- **Build Command:** `npm install`.
- **Start Command:** `npm start`.

Configure the backend environment variables in Render:

```env
MONGODB_URI=your_mongodb_connection_string

CLERK_PUBLISHABLE_KEY=your_clerk_publishable_key

CLERK_SECRET_KEY=your_clerk_secret_key

GEMINI_API_KEY=your_gemini_api_key

GEMINI_MODEL=your_supported_gemini_model

CLIENT_URL=https://your-frontend-domain.vercel.app
```

Render provides the `PORT` environment variable for the deployed service.

### Frontend Deployment — Vercel

Configure the Vercel project:

- **Repository:** Same GitHub repository.
- **Branch:** `main`.
- **Root Directory:** `client`.
- **Framework:** Vite.

Configure frontend environment variables:

```env
VITE_API_URL=https://your-render-backend-domain.onrender.com/api

VITE_CLERK_PUBLISHABLE_KEY=your_clerk_publishable_key
```

After updating environment variables, redeploy the frontend.

### Clerk Production Configuration

Configure your production Clerk application with the deployed frontend domain and appropriate allowed origins and redirect URLs.

Ensure that the frontend and backend use keys belonging to the intended Clerk instance.

### Continuous Integration

GitHub Actions runs automated checks when changes are pushed or pull requests are opened against the configured branches.

The CI pipeline includes:

- Frontend dependency installation using `npm ci`.
- Frontend production build.
- Backend dependency installation using `npm ci`.
- Backend JavaScript syntax validation.

The workflow is defined in:

```text
.github/workflows/ci.yml
```

Render and Vercel can deploy changes automatically when their Git integrations are configured for the `main` branch.

## 13. Future Improvements

Potential improvements include:

- Adaptive question generation based on candidate performance.
- Dynamic AI-generated follow-up questions.
- Role-specific evaluation rubrics.
- Server-side speech transcription.
- AI evaluation retry mechanisms.
- Background job processing.
- Automated testing using Jest/Vitest and Supertest.
- API contract validation.
- Pagination for interview history.
- Enhanced analytics and performance tracking.
- Email notifications.
- Account deletion and user data management.
- AI evaluation calibration against human-reviewed responses.

## 14. License

This project is intended for learning, development, and demonstration purposes.

Add an appropriate open-source license file if you plan to distribute or publicly release the project.
