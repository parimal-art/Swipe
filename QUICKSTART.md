# Quick Start Guide

## 🚀 Get Started in 3 Steps

### Step 1: Setup Database (2 minutes)

1. Open your Supabase project at: https://0ec90b57d6e95fcbda19832f.supabase.co
2. Go to **SQL Editor**
3. Copy all content from `database.sql` file
4. Paste and **Run** the SQL

### Step 2: Start Backend (30 seconds)

```bash
npm run server
```

Server will start at: http://localhost:3001

### Step 3: Start Frontend (30 seconds)

Open a **new terminal**:

```bash
npm run dev
```

Frontend will open at: http://localhost:5173

## ✅ You're Ready!

### For Interviewers:
1. Click "I'm an Interviewer"
2. Add at least 2 easy, 2 medium, 2 hard questions
3. Get your interview code (e.g., ABC123)
4. Share code with candidates

### For Candidates:
1. Click "I'm a Candidate"
2. Enter interview code
3. Upload resume (PDF/DOCX)
4. Answer 6 questions
5. Get instant feedback

## 📋 Test with Postman

Import `postman-collection.json` into Postman to test all APIs.

## 🔧 Troubleshooting

**Database error?**
- Run the SQL in `database.sql` first
- Check `.env` has correct Supabase credentials

**Port already in use?**
- Change `PORT=3001` in `.env` to another port
- Update `VITE_API_URL` to match

**Build issues?**
```bash
rm -rf node_modules dist
npm install
npm run build
```

## 📖 Full Documentation

See `README.md` for complete documentation including:
- API reference
- Scoring algorithm
- Deployment guide
- Architecture details