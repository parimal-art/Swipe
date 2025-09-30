import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { setCurrentInterviewCode } from '../../store/slices/interviewerSlice';
import { createQuestionSet } from '../../services/api';
import { Plus, Trash2, Copy, Check } from 'lucide-react';

const CreateQuestionSet = ({ onNext }) => {
  const [questions, setQuestions] = useState([]);
  const [currentQuestion, setCurrentQuestion] = useState({
    difficulty: 'easy',
    question: '',
    keywords: '',
    maxScore: 10
  });
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState('');

  const dispatch = useDispatch();
  const interviewerId = useSelector((state) => state.interviewer.interviewerId);

  const addQuestion = () => {
    if (!currentQuestion.question.trim() || !currentQuestion.keywords.trim()) {
      setError('Question and keywords are required');
      return;
    }

    const keywordsArray = currentQuestion.keywords
      .split(',')
      .map(k => k.trim())
      .filter(k => k);

    if (keywordsArray.length === 0) {
      setError('At least one keyword is required');
      return;
    }

    const newQuestion = {
      id: Date.now().toString(),
      difficulty: currentQuestion.difficulty,
      question: currentQuestion.question,
      keywords: keywordsArray,
      maxScore: parseInt(currentQuestion.maxScore) || 10
    };

    setQuestions([...questions, newQuestion]);
    setCurrentQuestion({
      difficulty: 'easy',
      question: '',
      keywords: '',
      maxScore: 10
    });
    setError('');
  };

  const removeQuestion = (id) => {
    setQuestions(questions.filter(q => q.id !== id));
  };

  const validateQuestions = () => {
    const easyCount = questions.filter(q => q.difficulty === 'easy').length;
    const mediumCount = questions.filter(q => q.difficulty === 'medium').length;
    const hardCount = questions.filter(q => q.difficulty === 'hard').length;

    return {
      valid: easyCount >= 2 && mediumCount >= 2 && hardCount >= 2,
      easyCount,
      mediumCount,
      hardCount
    };
  };

  const handleCreate = async () => {
    const validation = validateQuestions();

    if (!validation.valid) {
      setError('You need at least 2 easy, 2 medium, and 2 hard questions');
      return;
    }

    setCreating(true);
    setError('');

    try {
      const result = await createQuestionSet(interviewerId, questions);
      dispatch(setCurrentInterviewCode(result.interviewCode));
      onNext(result.interviewCode);
    } catch (err) {
      setError(err.message || 'Failed to create question set');
    } finally {
      setCreating(false);
    }
  };

  const validation = validateQuestions();

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="bg-white rounded-2xl shadow-xl p-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Create Interview Question Set
          </h1>
          <p className="text-gray-600 mb-8">
            Add questions with different difficulty levels. Minimum: 2 easy, 2 medium, 2 hard.
          </p>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div>
              <h2 className="text-xl font-semibold text-gray-900 mb-4">
                Add New Question
              </h2>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Difficulty Level
                  </label>
                  <select
                    value={currentQuestion.difficulty}
                    onChange={(e) => setCurrentQuestion({ ...currentQuestion, difficulty: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="easy">Easy</option>
                    <option value="medium">Medium</option>
                    <option value="hard">Hard</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Question
                  </label>
                  <textarea
                    value={currentQuestion.question}
                    onChange={(e) => setCurrentQuestion({ ...currentQuestion, question: e.target.value })}
                    placeholder="What is hoisting in JavaScript?"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent h-24 resize-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Keywords (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={currentQuestion.keywords}
                    onChange={(e) => setCurrentQuestion({ ...currentQuestion, keywords: e.target.value })}
                    placeholder="hoisting, var, let, const, scope"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Max Score
                  </label>
                  <input
                    type="number"
                    value={currentQuestion.maxScore}
                    onChange={(e) => setCurrentQuestion({ ...currentQuestion, maxScore: e.target.value })}
                    min="1"
                    max="20"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                <button
                  onClick={addQuestion}
                  className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg font-semibold hover:bg-blue-700 transition-colors flex items-center justify-center gap-2"
                >
                  <Plus className="w-5 h-5" />
                  Add Question
                </button>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold text-gray-900">
                  Questions ({questions.length})
                </h2>
                <div className="flex gap-4 text-sm">
                  <span className={validation.easyCount >= 2 ? 'text-green-600' : 'text-red-600'}>
                    Easy: {validation.easyCount}/2
                  </span>
                  <span className={validation.mediumCount >= 2 ? 'text-green-600' : 'text-red-600'}>
                    Medium: {validation.mediumCount}/2
                  </span>
                  <span className={validation.hardCount >= 2 ? 'text-green-600' : 'text-red-600'}>
                    Hard: {validation.hardCount}/2
                  </span>
                </div>
              </div>

              <div className="space-y-3 max-h-96 overflow-y-auto">
                {questions.length === 0 ? (
                  <p className="text-gray-500 text-center py-8">
                    No questions added yet
                  </p>
                ) : (
                  questions.map((q) => (
                    <div key={q.id} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex items-start justify-between mb-2">
                        <span className={`px-2 py-1 rounded text-xs font-semibold ${
                          q.difficulty === 'easy' ? 'bg-green-100 text-green-800' :
                          q.difficulty === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-red-100 text-red-800'
                        }`}>
                          {q.difficulty.toUpperCase()}
                        </span>
                        <button
                          onClick={() => removeQuestion(q.id)}
                          className="text-red-600 hover:text-red-700"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <p className="text-sm text-gray-900 mb-2">{q.question}</p>
                      <div className="flex flex-wrap gap-1">
                        {q.keywords.map((k, idx) => (
                          <span key={idx} className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded">
                            {k}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {error && (
            <p className="mt-6 text-sm text-red-600 text-center">{error}</p>
          )}

          <div className="mt-8 pt-6 border-t border-gray-200">
            <button
              onClick={handleCreate}
              disabled={!validation.valid || creating}
              className="w-full bg-green-600 text-white py-3 px-6 rounded-lg font-semibold hover:bg-green-700 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
            >
              {creating ? 'Creating...' : 'Create Question Set'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CreateQuestionSet;