import express from 'express';
import { supabase } from '../db/client.js';

const router = express.Router();

router.post('/session/save', async (req, res) => {
  try {
    const {
      candidateId,
      currentQuestionIndex,
      selectedQuestions,
      timerRemaining
    } = req.body;

    if (!candidateId) {
      return res.status(400).json({ error: 'Missing candidate ID' });
    }

    const { data: existingSession, error: fetchError } = await supabase
      .from('sessions')
      .select('id')
      .eq('candidate_id', candidateId)
      .maybeSingle();

    let session;

    if (existingSession) {
      const { data, error } = await supabase
        .from('sessions')
        .update({
          current_question_index: currentQuestionIndex,
          selected_questions: selectedQuestions,
          timer_remaining: timerRemaining,
          updated_at: new Date().toISOString()
        })
        .eq('id', existingSession.id)
        .select()
        .maybeSingle();

      if (error) {
        console.error('Error updating session:', error);
        return res.status(500).json({ error: 'Failed to update session' });
      }
      session = data;
    } else {
      const { data, error } = await supabase
        .from('sessions')
        .insert({
          candidate_id: candidateId,
          current_question_index: currentQuestionIndex,
          selected_questions: selectedQuestions,
          timer_remaining: timerRemaining
        })
        .select()
        .maybeSingle();

      if (error) {
        console.error('Error creating session:', error);
        return res.status(500).json({ error: 'Failed to create session' });
      }
      session = data;
    }

    res.json({ session });
  } catch (error) {
    console.error('Error in session save:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.get('/session/:candidateId', async (req, res) => {
  try {
    const { candidateId } = req.params;

    const { data: session, error } = await supabase
      .from('sessions')
      .select('*')
      .eq('candidate_id', candidateId)
      .maybeSingle();

    if (error && error.code !== 'PGRST116') {
      console.error('Error fetching session:', error);
      return res.status(500).json({ error: 'Failed to fetch session' });
    }

    res.json({ session: session || null });
  } catch (error) {
    console.error('Error in get session:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.delete('/session/:candidateId', async (req, res) => {
  try {
    const { candidateId } = req.params;

    const { error } = await supabase
      .from('sessions')
      .delete()
      .eq('candidate_id', candidateId);

    if (error) {
      console.error('Error deleting session:', error);
      return res.status(500).json({ error: 'Failed to delete session' });
    }

    res.json({ success: true });
  } catch (error) {
    console.error('Error in delete session:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;