import { useState, useEffect } from 'react';
import { getCandidateDetails } from '../../services/api';
import { ArrowLeft, Check, X, User, Mail, Phone, Calendar } from 'lucide-react';

const CandidateDetails = ({ candidateId, onBack }) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadCandidateDetails();
  }, [candidateId]);

  const loadCandidateDetails = async () => {
    try {
      setLoading(true);
      const result = await getCandidateDetails(candidateId);
      setData(result);
    } catch (err) {
      setError(err.message || 'Failed to load candidate details');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <p className="text-gray-600">Loading candidate details...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 mb-4">{error}</p>
          <button
            onClick={onBack}
            className="text-blue-600 hover:text-blue-700 font-medium"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const { candidate, answers, finalScore } = data;

  const getDifficultyColor = (difficulty) => {
    switch (difficulty) {
      case 'easy':
        return 'bg-green-100 text-green-800';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800';
      case 'hard':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-6xl mx-auto">
        <button
          onClick={onBack}
          className="mb-6 flex items-center gap-2 text-blue-600 hover:text-blue-700 font-medium"
        >
          <ArrowLeft className="w-5 h-5" />
          Back to Dashboard
        </button>

        <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
          <div className="bg-gradient-to-r from-blue-600 to-indigo-600 px-8 py-6">
            <h1 className="text-3xl font-bold text-white mb-4">
              Candidate Report
            </h1>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-white">
              <div className="flex items-center gap-3">
                <User className="w-5 h-5" />
                <div>
                  <p className="text-sm text-blue-100">Name</p>
                  <p className="font-semibold">{candidate.name}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Mail className="w-5 h-5" />
                <div>
                  <p className="text-sm text-blue-100">Email</p>
                  <p className="font-semibold">{candidate.email}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="w-5 h-5" />
                <div>
                  <p className="text-sm text-blue-100">Phone</p>
                  <p className="font-semibold">{candidate.phone}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Calendar className="w-5 h-5" />
                <div>
                  <p className="text-sm text-blue-100">Submitted</p>
                  <p className="font-semibold text-sm">{formatDate(candidate.created_at)}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="p-8">
            <div className="bg-gradient-to-br from-green-50 to-emerald-50 border-2 border-green-200 rounded-xl p-6 mb-8">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-1">Final Score</p>
                  <p className="text-5xl font-bold text-green-600">{finalScore.toFixed(1)}</p>
                  <p className="text-sm text-gray-600 mt-1">out of 10.0</p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-600 mb-1">Total Questions</p>
                  <p className="text-3xl font-bold text-gray-900">{answers.length}</p>
                </div>
              </div>
            </div>

            <h2 className="text-2xl font-bold text-gray-900 mb-6">
              Question-by-Question Breakdown
            </h2>

            <div className="space-y-6">
              {answers.map((answer, idx) => (
                <div key={answer.questionId} className="border border-gray-200 rounded-lg overflow-hidden">
                  <div className="bg-gray-50 px-6 py-4 border-b border-gray-200">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <span className="text-sm font-semibold text-gray-600">
                            Question {idx + 1}
                          </span>
                          <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getDifficultyColor(answer.difficulty)}`}>
                            {answer.difficulty.toUpperCase()}
                          </span>
                        </div>
                        <p className="text-lg font-semibold text-gray-900">
                          {answer.question}
                        </p>
                      </div>
                      <div className="ml-4 text-right">
                        <p className="text-sm text-gray-600 mb-1">Score</p>
                        <p className="text-2xl font-bold text-blue-600">
                          {answer.score.toFixed(1)} / {answer.maxScore}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="px-6 py-4">
                    <div className="mb-4">
                      <p className="text-sm font-semibold text-gray-700 mb-2">
                        Candidate Answer:
                      </p>
                      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                        <p className="text-gray-800 whitespace-pre-wrap">
                          {answer.answer || '(No answer provided)'}
                        </p>
                      </div>
                    </div>

                    <div>
                      <p className="text-sm font-semibold text-gray-700 mb-3">
                        Keyword Analysis:
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {answer.matchedKeywords && answer.matchedKeywords.map((keyword, kidx) => (
                          <span
                            key={kidx}
                            className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-medium flex items-center gap-1"
                          >
                            <Check className="w-4 h-4" />
                            {keyword}
                          </span>
                        ))}
                      </div>
                      <p className="text-sm text-gray-600 mt-2">
                        Matched {answer.matchedKeywords?.length || 0} keywords
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CandidateDetails;