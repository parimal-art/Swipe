import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  interviewerId: 'default-interviewer',
  currentInterviewCode: null,
  questionSets: [],
  candidates: [],
  selectedCandidate: null
};

const interviewerSlice = createSlice({
  name: 'interviewer',
  initialState,
  reducers: {
    setInterviewerId: (state, action) => {
      state.interviewerId = action.payload;
    },
    setCurrentInterviewCode: (state, action) => {
      state.currentInterviewCode = action.payload;
    },
    addQuestionSet: (state, action) => {
      state.questionSets.push(action.payload);
    },
    setCandidates: (state, action) => {
      state.candidates = action.payload;
    },
    setSelectedCandidate: (state, action) => {
      state.selectedCandidate = action.payload;
    },
    resetInterviewer: () => initialState
  }
});

export const {
  setInterviewerId,
  setCurrentInterviewCode,
  addQuestionSet,
  setCandidates,
  setSelectedCandidate,
  resetInterviewer
} = interviewerSlice.actions;

export default interviewerSlice.reducer;