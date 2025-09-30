import express from 'express';
import { supabase } from '../db/client.js';
import { generateInterviewCode } from '../utils/codeGenerator.js';

const router = express.Router();

router.post('/create-question-set', async (req, res) => {
  try {
    const { interviewerId, questions } = req.body;

    if (!interviewerId || !questions || !Array.isArray(questions)) {
      return res.status(400).json({ error: 'Invalid request data' });
    }

    const easyCount = questions.filter(q => q.difficulty === 'easy').length;
    const mediumCount = questions.filter(q => q.difficulty === 'medium').length;
    const hardCount = questions.filter(q => q.difficulty === 'hard').length;

    if (easyCount < 2 || mediumCount < 2 || hardCount < 2) {
      return res.status(400).json({
        error: 'Must have at least 2 easy, 2 medium, and 2 hard questions'
      });
    }

    const interviewCode = generateInterviewCode();

    const { data: questionSet, error: setError } = await supabase
      .from('question_sets')
      .insert({
        interview_code: interviewCode,
        interviewer_id: interviewerId
      })
      .select()
      .maybeSingle();

    if (setError) {
      console.error('Error creating question set:', setError);
      return res.status(500).json({ error: 'Failed to create question set' });
    }

    const questionsToInsert = questions.map(q => ({
      question_set_id: questionSet.id,
      difficulty: q.difficulty,
      question: q.question,
      keywords: q.keywords || [],
      max_score: q.maxScore || 10
    }));

    const { error: questionsError } = await supabase
      .from('questions')
      .insert(questionsToInsert);

    if (questionsError) {
      console.error('Error creating questions:', questionsError);
      return res.status(500).json({ error: 'Failed to create questions' });
    }

    res.json({ interviewCode, questionSetId: questionSet.id });
  } catch (error) {
    console.error('Error in create-question-set:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.post('/add-question/:interviewCode', async (req, res) => {
  try {
    const { interviewCode } = req.params;
    const { questions } = req.body;

    if (!questions || !Array.isArray(questions)) {
      return res.status(400).json({ error: 'Invalid questions data' });
    }

    const { data: questionSet, error: setError } = await supabase
      .from('question_sets')
      .select('id')
      .eq('interview_code', interviewCode)
      .maybeSingle();

    if (setError || !questionSet) {
      return res.status(404).json({ error: 'Invalid interview code' });
    }

    const questionsToInsert = questions.map(q => ({
      question_set_id: questionSet.id,
      difficulty: q.difficulty,
      question: q.question,
      keywords: q.keywords || [],
      max_score: q.maxScore || 10
    }));

    const { error: insertError } = await supabase
      .from('questions')
      .insert(questionsToInsert);

    if (insertError) {
      console.error('Error adding questions:', insertError);
      return res.status(500).json({ error: 'Failed to add questions' });
    }

    res.json({ success: true, message: 'Questions added successfully' });
  } catch (error) {
    console.error('Error in add-question:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.get('/questions/:interviewCode', async (req, res) => {
  try {
    const { interviewCode } = req.params;

    const { data: questionSet, error: setError } = await supabase
      .from('question_sets')
      .select('id')
      .eq('interview_code', interviewCode)
      .maybeSingle();

    if (setError || !questionSet) {
      return res.status(404).json({ error: 'Invalid interview code' });
    }

    const { data: questions, error: questionsError } = await supabase
      .from('questions')
      .select('*')
      .eq('question_set_id', questionSet.id)
      .order('created_at', { ascending: true });

    if (questionsError) {
      console.error('Error fetching questions:', questionsError);
      return res.status(500).json({ error: 'Failed to fetch questions' });
    }

    res.json({ questions });
  } catch (error) {
    console.error('Error in get questions:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;