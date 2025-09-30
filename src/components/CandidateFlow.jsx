import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { setCandidateId, updateCandidateStatus } from '../store/slices/candidateSlice';
import { setQuestions, setSelectedQuestions, startInterview } from '../store/slices/interviewSlice';
import { getQuestions, saveCandidate } from '../services/api';
import EnterCode from './candidate/EnterCode';
import ResumeUpload from './candidate/ResumeUpload';
import InterviewSession from './candidate/InterviewSession';
import CompletionScreen from './candidate/CompletionScreen';

const CandidateFlow = () => {
  const [step, setStep] = useState('code');
  const [loading, setLoading] = useState(false);
  const dispatch = useDispatch();

  const { id, name, email, phone, interviewCode, resumeText } = useSelector(
    (state) => state.candidate
  );

  const handleCodeEntered = () => {
    setStep('resume');
  };

  const handleResumeUploaded = async () => {
    setLoading(true);

    try {
      const questionsResult = await getQuestions(interviewCode);
      const allQuestions = questionsResult.questions;

      const easyQuestions = allQuestions.filter(q => q.difficulty === 'easy');
      const mediumQuestions = allQuestions.filter(q => q.difficulty === 'medium');
      const hardQuestions = allQuestions.filter(q => q.difficulty === 'hard');

      const selectedEasy = easyQuestions.sort(() => 0.5 - Math.random()).slice(0, 2);
      const selectedMedium = mediumQuestions.sort(() => 0.5 - Math.random()).slice(0, 2);
      const selectedHard = hardQuestions.sort(() => 0.5 - Math.random()).slice(0, 2);

      const selectedQuestions = [...selectedEasy, ...selectedMedium, ...selectedHard];

      dispatch(setQuestions(allQuestions));
      dispatch(setSelectedQuestions(selectedQuestions));

      const candidateData = {
        interviewCode,
        name,
        email,
        phone,
        status: 'in_progress',
        resumeText
      };

      const result = await saveCandidate(candidateData);
      dispatch(setCandidateId(result.candidate.id));
      dispatch(updateCandidateStatus('in_progress'));
      dispatch(startInterview());

      setStep('interview');
    } catch (error) {
      console.error('Error starting interview:', error);
      alert(error.message || 'Failed to start interview. Please check the interview code and try again.');
      setStep('code');
    } finally {
      setLoading(false);
    }
  };

  const handleInterviewComplete = () => {
    dispatch(updateCandidateStatus('completed'));
    setStep('complete');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <p className="text-gray-600">Loading interview...</p>
      </div>
    );
  }

  return (
    <>
      {step === 'code' && <EnterCode onNext={handleCodeEntered} />}
      {step === 'resume' && <ResumeUpload onNext={handleResumeUploaded} />}
      {step === 'interview' && <InterviewSession onComplete={handleInterviewComplete} />}
      {step === 'complete' && <CompletionScreen />}
    </>
  );
};

export default CandidateFlow;