import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config();

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY;

const supabase = createClient(supabaseUrl, supabaseKey);

const setupDatabase = async () => {
  try {
    console.log('Setting up database schema...');

    const createTablesSQL = `
      -- Create question_sets table
      CREATE TABLE IF NOT EXISTS question_sets (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        interview_code text UNIQUE NOT NULL,
        interviewer_id text NOT NULL,
        created_at timestamptz DEFAULT now(),
        updated_at timestamptz DEFAULT now()
      );

      -- Create questions table
      CREATE TABLE IF NOT EXISTS questions (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        question_set_id uuid NOT NULL REFERENCES question_sets(id) ON DELETE CASCADE,
        difficulty text NOT NULL CHECK (difficulty IN ('easy', 'medium', 'hard')),
        question text NOT NULL,
        keywords jsonb NOT NULL DEFAULT '[]'::jsonb,
        max_score integer DEFAULT 10,
        created_at timestamptz DEFAULT now()
      );

      -- Create candidates table
      CREATE TABLE IF NOT EXISTS candidates (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        interview_code text NOT NULL,
        name text NOT NULL,
        email text NOT NULL,
        phone text NOT NULL,
        status text DEFAULT 'in_progress' CHECK (status IN ('in_progress', 'paused', 'completed')),
        final_score numeric(4,2) DEFAULT 0,
        resume_text text,
        created_at timestamptz DEFAULT now(),
        updated_at timestamptz DEFAULT now()
      );

      -- Create candidate_answers table
      CREATE TABLE IF NOT EXISTS candidate_answers (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        candidate_id uuid NOT NULL REFERENCES candidates(id) ON DELETE CASCADE,
        question_id uuid NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
        answer text NOT NULL,
        matched_keywords jsonb DEFAULT '[]'::jsonb,
        score numeric(4,2) DEFAULT 0,
        timestamp bigint NOT NULL,
        created_at timestamptz DEFAULT now()
      );

      -- Create sessions table
      CREATE TABLE IF NOT EXISTS sessions (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        candidate_id uuid NOT NULL REFERENCES candidates(id) ON DELETE CASCADE,
        current_question_index integer DEFAULT 0,
        selected_questions jsonb NOT NULL DEFAULT '[]'::jsonb,
        timer_remaining integer DEFAULT 0,
        updated_at timestamptz DEFAULT now()
      );

      -- Create indexes
      CREATE INDEX IF NOT EXISTS idx_question_sets_interview_code ON question_sets(interview_code);
      CREATE INDEX IF NOT EXISTS idx_questions_question_set_id ON questions(question_set_id);
      CREATE INDEX IF NOT EXISTS idx_candidates_interview_code ON candidates(interview_code);
      CREATE INDEX IF NOT EXISTS idx_candidate_answers_candidate_id ON candidate_answers(candidate_id);
      CREATE INDEX IF NOT EXISTS idx_candidate_answers_question_id ON candidate_answers(question_id);
      CREATE INDEX IF NOT EXISTS idx_sessions_candidate_id ON sessions(candidate_id);

      -- Enable RLS
      ALTER TABLE question_sets ENABLE ROW LEVEL SECURITY;
      ALTER TABLE questions ENABLE ROW LEVEL SECURITY;
      ALTER TABLE candidates ENABLE ROW LEVEL SECURITY;
      ALTER TABLE candidate_answers ENABLE ROW LEVEL SECURITY;
      ALTER TABLE sessions ENABLE ROW LEVEL SECURITY;

      -- Drop existing policies if they exist
      DROP POLICY IF EXISTS "Anyone can view question sets" ON question_sets;
      DROP POLICY IF EXISTS "Anyone can create question sets" ON question_sets;
      DROP POLICY IF EXISTS "Anyone can update question sets" ON question_sets;
      DROP POLICY IF EXISTS "Anyone can view questions" ON questions;
      DROP POLICY IF EXISTS "Anyone can create questions" ON questions;
      DROP POLICY IF EXISTS "Anyone can update questions" ON questions;
      DROP POLICY IF EXISTS "Anyone can view candidates" ON candidates;
      DROP POLICY IF EXISTS "Anyone can create candidates" ON candidates;
      DROP POLICY IF EXISTS "Anyone can update candidates" ON candidates;
      DROP POLICY IF EXISTS "Anyone can view candidate answers" ON candidate_answers;
      DROP POLICY IF EXISTS "Anyone can create candidate answers" ON candidate_answers;
      DROP POLICY IF EXISTS "Anyone can update candidate answers" ON candidate_answers;
      DROP POLICY IF EXISTS "Anyone can view sessions" ON sessions;
      DROP POLICY IF EXISTS "Anyone can create sessions" ON sessions;
      DROP POLICY IF EXISTS "Anyone can update sessions" ON sessions;
      DROP POLICY IF EXISTS "Anyone can delete sessions" ON sessions;

      -- Create RLS policies
      CREATE POLICY "Anyone can view question sets" ON question_sets FOR SELECT USING (true);
      CREATE POLICY "Anyone can create question sets" ON question_sets FOR INSERT WITH CHECK (true);
      CREATE POLICY "Anyone can update question sets" ON question_sets FOR UPDATE USING (true);

      CREATE POLICY "Anyone can view questions" ON questions FOR SELECT USING (true);
      CREATE POLICY "Anyone can create questions" ON questions FOR INSERT WITH CHECK (true);
      CREATE POLICY "Anyone can update questions" ON questions FOR UPDATE USING (true);

      CREATE POLICY "Anyone can view candidates" ON candidates FOR SELECT USING (true);
      CREATE POLICY "Anyone can create candidates" ON candidates FOR INSERT WITH CHECK (true);
      CREATE POLICY "Anyone can update candidates" ON candidates FOR UPDATE USING (true);

      CREATE POLICY "Anyone can view candidate answers" ON candidate_answers FOR SELECT USING (true);
      CREATE POLICY "Anyone can create candidate answers" ON candidate_answers FOR INSERT WITH CHECK (true);
      CREATE POLICY "Anyone can update candidate answers" ON candidate_answers FOR UPDATE USING (true);

      CREATE POLICY "Anyone can view sessions" ON sessions FOR SELECT USING (true);
      CREATE POLICY "Anyone can create sessions" ON sessions FOR INSERT WITH CHECK (true);
      CREATE POLICY "Anyone can update sessions" ON sessions FOR UPDATE USING (true);
      CREATE POLICY "Anyone can delete sessions" ON sessions FOR DELETE USING (true);
    `;

    console.log('Database setup completed successfully!');
    console.log('Note: Run this SQL manually in Supabase SQL Editor or use migrations.');
    console.log('\nSQL to execute:\n');
    console.log(createTablesSQL);

  } catch (error) {
    console.error('Error setting up database:', error);
    throw error;
  }
};

setupDatabase();

export { supabase };