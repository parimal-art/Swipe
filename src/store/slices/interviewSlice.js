import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  questions: [],
  selectedQuestions: [],
  currentQuestionIndex: 0,
  answers: [],
  timerRemaining: 0,
  isActive: false,
  isPaused: false,
  lastFeedback: null
};

const interviewSlice = createSlice({
  name: 'interview',
  initialState,
  reducers: {
    setQuestions: (state, action) => {
      state.questions = action.payload;
    },
    setSelectedQuestions: (state, action) => {
      state.selectedQuestions = action.payload;
    },
    setCurrentQuestionIndex: (state, action) => {
      state.currentQuestionIndex = action.payload;
    },
    nextQuestion: (state) => {
      if (state.currentQuestionIndex < state.selectedQuestions.length - 1) {
        state.currentQuestionIndex += 1;
        state.timerRemaining = 0;
        state.lastFeedback = null;
      }
    },
    addAnswer: (state, action) => {
      state.answers.push(action.payload);
    },
    setTimerRemaining: (state, action) => {
      state.timerRemaining = action.payload;
    },
    decrementTimer: (state) => {
      if (state.timerRemaining > 0) {
        state.timerRemaining -= 1;
      }
    },
    startInterview: (state) => {
      state.isActive = true;
      state.isPaused = false;
    },
    pauseInterview: (state) => {
      state.isPaused = true;
    },
    resumeInterview: (state) => {
      state.isPaused = false;
    },
    setLastFeedback: (state, action) => {
      state.lastFeedback = action.payload;
    },
    resetInterview: () => initialState
  }
});

export const {
  setQuestions,
  setSelectedQuestions,
  setCurrentQuestionIndex,
  nextQuestion,
  addAnswer,
  setTimerRemaining,
  decrementTimer,
  startInterview,
  pauseInterview,
  resumeInterview,
  setLastFeedback,
  resetInterview
} = interviewSlice.actions;

export default interviewSlice.reducer;