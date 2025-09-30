# AI Interview Assistant

A production-ready full-stack JavaScript application for conducting AI-powered interviews with automated evaluation. Features synchronized candidate and interviewer views with real-time scoring based on keyword matching.

## Features

### Candidate Features
- Enter interview code to access questions
- Upload resume (PDF/DOCX) with automatic parsing
- Answer 6 questions (2 easy, 2 medium, 2 hard)
- Timer for each question with auto-submit
- Instant feedback with keyword matching
- Mobile-responsive design

### Interviewer Features
- Create custom question sets with keywords
- Generate unique interview codes
- View all candidates in a dashboard
- Detailed candidate reports with per-question breakdown
- Sort and search functionality
- Real-time scoring visualization

### Technical Highlights
- Rule-based evaluation with keyword matching
- Redux state management with persistence (IndexedDB)
- Mobile-first responsive design
- Secure file upload with validation
- Rate limiting and error handling
- Clean component architecture

## Tech Stack

### Frontend
- React 18 (JavaScript, functional components, hooks)
- Tailwind CSS for styling
- Redux Toolkit for state management
- redux-persist with localForage for persistence
- Lucide React for icons
- Vite as build tool

### Backend
- Node.js + Express
- Supabase (PostgreSQL) for database
- File upload handling (PDF/DOCX parsing)
- REST APIs

### Evaluation
- Rule-based keyword matching (no external API costs)
- Runs locally in Node.js
- Weighted scoring by difficulty

## Setup Instructions

### Prerequisites
- Node.js 18+ installed
- npm or yarn package manager
- Supabase account (free tier works)

### 1. Clone and Install

```bash
npm install
```

### 2. Environment Setup

The `.env` file is already configured with Supabase credentials:

```env
VITE_SUPABASE_URL=https://0ec90b57d6e95fcbda19832f.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
VITE_API_URL=http://localhost:3001/api
PORT=3001
```

### 3. Database Setup

Run the SQL script in your Supabase SQL Editor:

1. Go to your Supabase project dashboard
2. Navigate to SQL Editor
3. Copy the contents of `database.sql`
4. Execute the script

This will create all necessary tables, indexes, and RLS policies.

### 4. Run the Application

**Start the backend server:**
```bash
npm run server
```

The server will start on http://localhost:3001

**In a new terminal, start the frontend:**
```bash
npm run dev
```

The frontend will start on http://localhost:5173

### 5. Build for Production

```bash
npm run build
```

## API Documentation

### Base URL
`http://localhost:3001/api`

### Endpoints

#### Create Question Set
```bash
POST /create-question-set
Content-Type: application/json

{
  "interviewerId": "interviewer1",
  "questions": [
    {
      "difficulty": "easy",
      "question": "What is JavaScript hoisting?",
      "keywords": ["hoisting", "var", "let", "const", "scope"],
      "maxScore": 10
    }
  ]
}

Response:
{
  "interviewCode": "ABC123",
  "questionSetId": "uuid"
}
```

#### Add Questions to Existing Set
```bash
POST /add-question/:interviewCode
Content-Type: application/json

{
  "questions": [
    {
      "difficulty": "medium",
      "question": "Explain closures in JavaScript",
      "keywords": ["closure", "scope", "function", "lexical"],
      "maxScore": 10
    }
  ]
}
```

#### Get Questions
```bash
GET /questions/:interviewCode

Response:
{
  "questions": [...]
}
```

#### Upload Resume
```bash
POST /upload-resume
Content-Type: multipart/form-data

Form Data:
- resume: File (PDF or DOCX, max 5MB)

Response:
{
  "parsedText": "Resume content...",
  "name": "John Doe",
  "email": "john@example.com",
  "phone": "1234567890"
}
```

#### Save Candidate
```bash
POST /candidate/save
Content-Type: application/json

{
  "interviewCode": "ABC123",
  "name": "John Doe",
  "email": "john@example.com",
  "phone": "1234567890",
  "status": "in_progress",
  "resumeText": "Resume content..."
}

Response:
{
  "candidate": {
    "id": "uuid",
    ...
  }
}
```

#### Submit Answer
```bash
POST /submit-answer
Content-Type: application/json

{
  "candidateId": "uuid",
  "questionId": "uuid",
  "answer": "Hoisting is a JavaScript mechanism...",
  "difficulty": "easy"
}

Response:
{
  "questionId": "uuid",
  "answer": "...",
  "matchedKeywords": ["hoisting", "var"],
  "score": 7.0,
  "totalKeywords": 5,
  "wordCount": 25,
  "timestamp": 1234567890
}
```

#### Get Candidates
```bash
GET /candidates/:interviewCode

Response:
{
  "candidates": [...]
}
```

#### Get Candidate Details
```bash
GET /candidate/:id

Response:
{
  "candidate": {...},
  "answers": [...],
  "finalScore": 7.2
}
```

#### Complete Candidate
```bash
POST /candidate/:id/complete

Response:
{
  "candidate": {...},
  "finalScore": 7.2
}
```

## Scoring Method

### Keyword Matching
1. Normalize answer (lowercase, remove punctuation)
2. Check for keyword presence
3. Calculate match ratio: `matchedKeywords / totalKeywords`

### Base Score
```
baseScore = (matchedKeywords / totalKeywords) * maxScore
```

### Bonus
- If answer has more than 20 words: +1 point
- Score capped at `maxScore + 1`

### Final Score (Weighted)
```
Weights:
- Easy = 1
- Medium = 2
- Hard = 3

finalScore = Σ(score × weight) / Σ(weights)
```

### Example
Questions answered:
- Easy Q1: 6 points (weight 1)
- Easy Q2: 7 points (weight 1)
- Medium Q1: 8 points (weight 2)
- Medium Q2: 5 points (weight 2)
- Hard Q1: 9 points (weight 3)
- Hard Q2: 6 points (weight 3)

```
finalScore = (6×1 + 7×1 + 8×2 + 5×2 + 9×3 + 6×3) / (1+1+2+2+3+3)
           = (6 + 7 + 16 + 10 + 27 + 18) / 12
           = 84 / 12
           = 7.0
```

## Project Structure

```
├── server/
│   ├── index.js              # Express server entry
│   ├── db/
│   │   ├── client.js         # Supabase client
│   │   └── setup.js          # Database setup script
│   ├── routes/
│   │   ├── questionSet.js    # Question set routes
│   │   ├── resume.js         # Resume upload routes
│   │   ├── candidate.js      # Candidate routes
│   │   └── session.js        # Session routes
│   └── utils/
│       ├── evaluator.js      # Rule-based evaluation
│       ├── codeGenerator.js  # Interview code generator
│       └── resumeParser.js   # Resume parsing logic
├── src/
│   ├── components/
│   │   ├── candidate/        # Candidate UI components
│   │   ├── interviewer/      # Interviewer UI components
│   │   ├── CandidateFlow.jsx
│   │   └── InterviewerFlow.jsx
│   ├── store/
│   │   ├── index.js          # Redux store config
│   │   └── slices/           # Redux slices
│   ├── services/
│   │   └── api.js            # API client
│   ├── App.jsx               # Main app component
│   └── main.jsx              # Entry point
├── database.sql              # Database schema
├── .env                      # Environment variables
└── package.json
```

## Error Handling

- Invalid interview code → 404 error
- Unsupported file type → 400 error
- File size > 5MB → 400 error
- Missing required fields → 400 error
- Rate limiting: 100 requests per 15 minutes per IP

## Security Features

- File type validation (PDF/DOCX only)
- File size limits (5MB max)
- Input sanitization
- Rate limiting per IP
- RLS policies in database
- CORS configuration

## Development Notes

### Running in Development
```bash
# Terminal 1 - Backend
npm run server

# Terminal 2 - Frontend
npm run dev
```

### Running Tests
```bash
npm test
```

### Linting
```bash
npm run lint
```

## Deployment

### Frontend
Build the frontend:
```bash
npm run build
```

Deploy the `dist` folder to any static hosting (Vercel, Netlify, etc.)

### Backend
Deploy the `server` folder to any Node.js hosting (Heroku, Railway, etc.)

Update environment variables:
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`
- `VITE_API_URL` (production backend URL)
- `PORT`

## Troubleshooting

### Database Connection Issues
- Verify Supabase credentials in `.env`
- Check if database tables are created
- Ensure RLS policies are configured

### File Upload Issues
- Check file size (must be < 5MB)
- Verify file type (PDF or DOCX)
- Ensure multer middleware is configured

### Build Issues
- Clear `node_modules` and reinstall: `rm -rf node_modules && npm install`
- Clear build cache: `rm -rf dist`
- Check Node.js version: `node -v` (should be 18+)

## License

MIT

## Support

For issues or questions, please open an issue on the repository.