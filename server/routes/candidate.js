import express from 'express';
import { supabase } from '../db/client.js';
import { evaluateAnswer, calculateFinalScore } from '../utils/evaluator.js';

const router = express.Router();

router.post('/candidate/save', async (req, res) => {
  try {
    const {
      id,
      interviewCode,
      name,
      email,
      phone,
      status,
      resumeText
    } = req.body;

    if (!interviewCode || !name || !email || !phone) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const { data: questionSet, error: setError } = await supabase
      .from('question_sets')
      .select('id')
      .eq('interview_code', interviewCode)
      .maybeSingle();

    if (setError || !questionSet) {
      return res.status(404).json({ error: 'Invalid interview code' });
    }

    let candidate;

    if (id) {
      const { data, error } = await supabase
        .from('candidates')
        .update({
          name,
          email,
          phone,
          status,
          resume_text: resumeText,
          updated_at: new Date().toISOString()
        })
        .eq('id', id)
        .select()
        .maybeSingle();

      if (error) {
        console.error('Error updating candidate:', error);
        return res.status(500).json({ error: 'Failed to update candidate' });
      }
      candidate = data;
    } else {
      const { data, error } = await supabase
        .from('candidates')
        .insert({
          interview_code: interviewCode,
          name,
          email,
          phone,
          status: status || 'in_progress',
          resume_text: resumeText
        })
        .select()
        .maybeSingle();

      if (error) {
        console.error('Error creating candidate:', error);
        return res.status(500).json({ error: 'Failed to create candidate' });
      }
      candidate = data;
    }

    res.json({ candidate });
  } catch (error) {
    console.error('Error in candidate save:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.post('/submit-answer', async (req, res) => {
  try {
    const { candidateId, questionId, answer, difficulty } = req.body;

    if (!candidateId || !questionId || answer === undefined) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const { data: question, error: questionError } = await supabase
      .from('questions')
      .select('*')
      .eq('id', questionId)
      .maybeSingle();

    if (questionError || !question) {
      return res.status(404).json({ error: 'Question not found' });
    }

    const evaluation = evaluateAnswer(
      answer,
      question.keywords || [],
      question.max_score
    );

    const { data: savedAnswer, error: answerError } = await supabase
      .from('candidate_answers')
      .insert({
        candidate_id: candidateId,
        question_id: questionId,
        answer: answer,
        matched_keywords: evaluation.matchedKeywords,
        score: evaluation.score,
        timestamp: Date.now()
      })
      .select()
      .maybeSingle();

    if (answerError) {
      console.error('Error saving answer:', answerError);
      return res.status(500).json({ error: 'Failed to save answer' });
    }

    res.json({
      questionId,
      answer,
      matchedKeywords: evaluation.matchedKeywords,
      score: evaluation.score,
      totalKeywords: evaluation.totalKeywords,
      wordCount: evaluation.wordCount,
      timestamp: savedAnswer.timestamp
    });
  } catch (error) {
    console.error('Error in submit-answer:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.get('/candidates/:interviewCode', async (req, res) => {
  try {
    const { interviewCode } = req.params;

    const { data: candidates, error } = await supabase
      .from('candidates')
      .select('*')
      .eq('interview_code', interviewCode)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching candidates:', error);
      return res.status(500).json({ error: 'Failed to fetch candidates' });
    }

    res.json({ candidates });
  } catch (error) {
    console.error('Error in get candidates:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.get('/candidate/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const { data: candidate, error: candidateError } = await supabase
      .from('candidates')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (candidateError || !candidate) {
      return res.status(404).json({ error: 'Candidate not found' });
    }

    const { data: answers, error: answersError } = await supabase
      .from('candidate_answers')
      .select(`
        *,
        questions (
          id,
          question,
          difficulty,
          keywords,
          max_score
        )
      `)
      .eq('candidate_id', id)
      .order('timestamp', { ascending: true });

    if (answersError) {
      console.error('Error fetching answers:', answersError);
      return res.status(500).json({ error: 'Failed to fetch answers' });
    }

    const detailedAnswers = answers.map(a => ({
      questionId: a.question_id,
      question: a.questions.question,
      difficulty: a.questions.difficulty,
      answer: a.answer,
      matchedKeywords: a.matched_keywords,
      score: a.score,
      maxScore: a.questions.max_score,
      timestamp: a.timestamp
    }));

    const finalScore = calculateFinalScore(
      detailedAnswers.map(a => ({
        score: a.score,
        difficulty: a.difficulty
      }))
    );

    if (candidate.status === 'completed' && candidate.final_score !== finalScore) {
      await supabase
        .from('candidates')
        .update({ final_score: finalScore })
        .eq('id', id);

      candidate.final_score = finalScore;
    }

    res.json({
      candidate,
      answers: detailedAnswers,
      finalScore
    });
  } catch (error) {
    console.error('Error in get candidate details:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.post('/candidate/:id/complete', async (req, res) => {
  try {
    const { id } = req.params;

    const { data: answers, error: answersError } = await supabase
      .from('candidate_answers')
      .select(`
        *,
        questions (difficulty)
      `)
      .eq('candidate_id', id);

    if (answersError) {
      console.error('Error fetching answers for completion:', answersError);
      return res.status(500).json({ error: 'Failed to fetch answers' });
    }

    const answersWithDifficulty = answers.map(a => ({
      score: a.score,
      difficulty: a.questions.difficulty
    }));

    const finalScore = calculateFinalScore(answersWithDifficulty);

    const { data: candidate, error: updateError } = await supabase
      .from('candidates')
      .update({
        status: 'completed',
        final_score: finalScore,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .select()
      .maybeSingle();

    if (updateError) {
      console.error('Error completing candidate:', updateError);
      return res.status(500).json({ error: 'Failed to complete candidate' });
    }

    res.json({ candidate, finalScore });
  } catch (error) {
    console.error('Error in complete candidate:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;