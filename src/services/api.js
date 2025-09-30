const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

const handleResponse = async (response) => {
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || 'An error occurred');
  }

  return data;
};

export const createQuestionSet = async (interviewerId, questions) => {
  const response = await fetch(`${API_BASE_URL}/create-question-set`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ interviewerId, questions })
  });

  return handleResponse(response);
};

export const addQuestions = async (interviewCode, questions) => {
  const response = await fetch(`${API_BASE_URL}/add-question/${interviewCode}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ questions })
  });

  return handleResponse(response);
};

export const getQuestions = async (interviewCode) => {
  const response = await fetch(`${API_BASE_URL}/questions/${interviewCode}`);
  return handleResponse(response);
};

export const uploadResume = async (file) => {
  const formData = new FormData();
  formData.append('resume', file);

  const response = await fetch(`${API_BASE_URL}/upload-resume`, {
    method: 'POST',
    body: formData
  });

  return handleResponse(response);
};

export const saveCandidate = async (candidateData) => {
  const response = await fetch(`${API_BASE_URL}/candidate/save`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(candidateData)
  });

  return handleResponse(response);
};

export const submitAnswer = async (answerData) => {
  const response = await fetch(`${API_BASE_URL}/submit-answer`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(answerData)
  });

  return handleResponse(response);
};

export const getCandidates = async (interviewCode) => {
  const response = await fetch(`${API_BASE_URL}/candidates/${interviewCode}`);
  return handleResponse(response);
};

export const getCandidateDetails = async (candidateId) => {
  const response = await fetch(`${API_BASE_URL}/candidate/${candidateId}`);
  return handleResponse(response);
};

export const completeCandidate = async (candidateId) => {
  const response = await fetch(`${API_BASE_URL}/candidate/${candidateId}/complete`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' }
  });

  return handleResponse(response);
};

export const saveSession = async (sessionData) => {
  const response = await fetch(`${API_BASE_URL}/session/save`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(sessionData)
  });

  return handleResponse(response);
};

export const getSession = async (candidateId) => {
  const response = await fetch(`${API_BASE_URL}/session/${candidateId}`);
  return handleResponse(response);
};

export const deleteSession = async (candidateId) => {
  const response = await fetch(`${API_BASE_URL}/session/${candidateId}`, {
    method: 'DELETE'
  });

  return handleResponse(response);
};