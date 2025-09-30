import { configureStore } from '@reduxjs/toolkit';
import { persistStore, persistReducer } from 'redux-persist';
import localforage from 'localforage';
import candidateReducer from './slices/candidateSlice';
import interviewReducer from './slices/interviewSlice';
import interviewerReducer from './slices/interviewerSlice';

const candidatePersistConfig = {
  key: 'candidate',
  storage: localforage,
  whitelist: ['id', 'name', 'email', 'phone', 'interviewCode', 'resumeText']
};

const interviewPersistConfig = {
  key: 'interview',
  storage: localforage,
  whitelist: [
    'questions',
    'selectedQuestions',
    'currentQuestionIndex',
    'answers',
    'timerRemaining',
    'isActive',
    'isPaused'
  ]
};

const persistedCandidateReducer = persistReducer(
  candidatePersistConfig,
  candidateReducer
);

const persistedInterviewReducer = persistReducer(
  interviewPersistConfig,
  interviewReducer
);

export const store = configureStore({
  reducer: {
    candidate: persistedCandidateReducer,
    interview: persistedInterviewReducer,
    interviewer: interviewerReducer
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['persist/PERSIST', 'persist/REHYDRATE']
      }
    })
});

export const persistor = persistStore(store);