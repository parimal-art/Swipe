import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  id: null,
  name: '',
  email: '',
  phone: '',
  interviewCode: '',
  resumeText: '',
  status: 'not_started'
};

const candidateSlice = createSlice({
  name: 'candidate',
  initialState,
  reducers: {
    setCandidate: (state, action) => {
      return { ...state, ...action.payload };
    },
    setCandidateId: (state, action) => {
      state.id = action.payload;
    },
    setInterviewCode: (state, action) => {
      state.interviewCode = action.payload;
    },
    setResumeData: (state, action) => {
      const { name, email, phone, resumeText } = action.payload;
      if (name) state.name = name;
      if (email) state.email = email;
      if (phone) state.phone = phone;
      if (resumeText) state.resumeText = resumeText;
    },
    updateCandidateStatus: (state, action) => {
      state.status = action.payload;
    },
    resetCandidate: () => initialState
  }
});

export const {
  setCandidate,
  setCandidateId,
  setInterviewCode,
  setResumeData,
  updateCandidateStatus,
  resetCandidate
} = candidateSlice.actions;

export default candidateSlice.reducer;