import { useState, useEffect, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  setCurrentQuestionIndex,
  addAnswer,
  setTimerRemaining,
  decrementTimer,
  nextQuestion,
  setLastFeedback
} from '../../store/slices/interviewSlice';
import { submitAnswer, completeCandidate } from '../../services/api';
import { Clock, Check, X, ArrowRight } from 'lucide-react';

const TIMER_DURATION = 180;

const InterviewSession = ({ onComplete }) => {
  const dispatch = useDispatch();
  const {
    selectedQuestions,
    currentQuestionIndex,
    timerRemaining,
    answers,
    lastFeedback
  } = useSelector((state) => state.interview);

  const candidateId = useSelector((state) => state.candidate.id);

  const [currentAnswer, setCurrentAnswer] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showFeedback, setShowFeedback] = useState(false);

  const currentQuestion = selectedQuestions[currentQuestionIndex];
  const isLastQuestion = currentQuestionIndex === selectedQuestions.length - 1;

  useEffect(() => {
    if (!currentQuestion) return;

    if (timerRemaining === 0) {
      dispatch(setTimerRemaining(TIMER_DURATION));
    }
  }, [currentQuestion, dispatch]);

  useEffect(() => {
    if (timerRemaining === 0) return;

    const timer = setInterval(() => {
      dispatch(decrementTimer());
    }, 1000);

    return () => clearInterval(timer);
  }, [timerRemaining, dispatch]);

  useEffect(() => {
    if (timerRemaining === 1 && !submitting && !showFeedback) {
      handleSubmit();
    }
  }, [timerRemaining]);

  const handleSubmit = async () => {
    if (submitting || showFeedback) return;

    setSubmitting(true);

    try {
      const result = await submitAnswer({
        candidateId,
        questionId: currentQuestion.id,
        answer: currentAnswer || '',
        difficulty: currentQuestion.difficulty
      });

      dispatch(addAnswer({
        questionId: currentQuestion.id,
        answer: currentAnswer,
        score: result.score,
        matchedKeywords: result.matchedKeywords,
        difficulty: currentQuestion.difficulty
      }));

      dispatch(setLastFeedback(result));
      setShowFeedback(true);
    } catch (error) {
      console.error('Error submitting answer:', error);
      alert('Failed to submit answer. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleNext = () => {
    if (isLastQuestion) {
      handleComplete();
    } else {
      setCurrentAnswer('');
      setShowFeedback(false);
      dispatch(nextQuestion());
    }
  };

  const handleComplete = async () => {
    try {
      await completeCandidate(candidateId);
      onComplete();
    } catch (error) {
      console.error('Error completing interview:', error);
      onComplete();
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getTimerColor = () => {
    if (timerRemaining > 120) return 'text-green-600';
    if (timerRemaining > 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  if (!currentQuestion) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <p className="text-gray-600">Loading question...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 p-4">
      <div className="max-w-4xl mx-auto py-8">
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
          <div className="bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-4">
            <div className="flex items-center justify-between text-white">
              <div className="flex items-center gap-4">
                <span className="text-sm font-medium">
                  Question {currentQuestionIndex + 1} of {selectedQuestions.length}
                </span>
                <span className={`px-3 py-1 rounded-full text-xs font-semibold bg-white/20`}>
                  {currentQuestion.difficulty.toUpperCase()}
                </span>
              </div>
              <div className={`flex items-center gap-2 text-lg font-bold ${getTimerColor()} bg-white px-4 py-2 rounded-lg`}>
                <Clock className="w-5 h-5" />
                {formatTime(timerRemaining)}
              </div>
            </div>
          </div>

          <div className="p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">
              {currentQuestion.question}
            </h2>

            {!showFeedback ? (
              <>
                <textarea
                  value={currentAnswer}
                  onChange={(e) => setCurrentAnswer(e.target.value)}
                  placeholder="Type your answer here..."
                  className="w-full h-64 p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                  disabled={submitting}
                />

                <div className="mt-6 flex justify-end">
                  <button
                    onClick={handleSubmit}
                    disabled={submitting}
                    className="bg-blue-600 text-white py-3 px-8 rounded-lg font-semibold hover:bg-blue-700 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
                  >
                    {submitting ? 'Submitting...' : 'Submit Answer'}
                  </button>
                </div>
              </>
            ) : (
              <div className="space-y-6">
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-3">
                    Your Answer
                  </h3>
                  <p className="text-gray-700 whitespace-pre-wrap">
                    {currentAnswer || '(No answer provided)'}
                  </p>
                </div>

                <div className="bg-green-50 border border-green-200 rounded-lg p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-gray-900">
                      Feedback
                    </h3>
                    <div className="text-2xl font-bold text-green-600">
                      Score: {lastFeedback?.score || 0} / {currentQuestion.max_score}
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div>
                      <p className="text-sm font-medium text-gray-700 mb-2">
                        Keywords Matched: {lastFeedback?.matchedKeywords?.length || 0} of {lastFeedback?.totalKeywords || 0}
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {currentQuestion.keywords.map((keyword, idx) => {
                          const matched = lastFeedback?.matchedKeywords?.includes(keyword);
                          return (
                            <span
                              key={idx}
                              className={`px-3 py-1 rounded-full text-sm font-medium flex items-center gap-1 ${
                                matched
                                  ? 'bg-green-100 text-green-800'
                                  : 'bg-gray-100 text-gray-600'
                              }`}
                            >
                              {matched ? (
                                <Check className="w-4 h-4" />
                              ) : (
                                <X className="w-4 h-4" />
                              )}
                              {keyword}
                            </span>
                          );
                        })}
                      </div>
                    </div>

                    {lastFeedback?.wordCount > 20 && (
                      <p className="text-sm text-green-700">
                        Bonus point awarded for detailed answer ({lastFeedback.wordCount} words)
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    onClick={handleNext}
                    className="bg-blue-600 text-white py-3 px-8 rounded-lg font-semibold hover:bg-blue-700 transition-colors flex items-center gap-2"
                  >
                    {isLastQuestion ? 'Complete Interview' : 'Next Question'}
                    <ArrowRight className="w-5 h-5" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default InterviewSession;