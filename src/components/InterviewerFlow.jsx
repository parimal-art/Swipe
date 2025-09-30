import { useState } from 'react';
import CreateQuestionSet from './interviewer/CreateQuestionSet';
import CodeDisplay from './interviewer/CodeDisplay';
import Dashboard from './interviewer/Dashboard';
import CandidateDetails from './interviewer/CandidateDetails';

const InterviewerFlow = () => {
  const [step, setStep] = useState('create');
  const [interviewCode, setInterviewCode] = useState(null);
  const [selectedCandidateId, setSelectedCandidateId] = useState(null);

  const handleQuestionSetCreated = (code) => {
    setInterviewCode(code);
    setStep('code');
  };

  const handleViewDashboard = () => {
    setStep('dashboard');
  };

  const handleSelectCandidate = (candidateId) => {
    setSelectedCandidateId(candidateId);
    setStep('details');
  };

  const handleBackToDashboard = () => {
    setSelectedCandidateId(null);
    setStep('dashboard');
  };

  return (
    <>
      {step === 'create' && <CreateQuestionSet onNext={handleQuestionSetCreated} />}
      {step === 'code' && <CodeDisplay interviewCode={interviewCode} onViewDashboard={handleViewDashboard} />}
      {step === 'dashboard' && <Dashboard onSelectCandidate={handleSelectCandidate} />}
      {step === 'details' && <CandidateDetails candidateId={selectedCandidateId} onBack={handleBackToDashboard} />}
    </>
  );
};

export default InterviewerFlow;