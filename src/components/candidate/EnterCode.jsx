import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { setInterviewCode } from '../../store/slices/candidateSlice';
import { FileText } from 'lucide-react';

const EnterCode = ({ onNext }) => {
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const dispatch = useDispatch();

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    const trimmedCode = code.trim().toUpperCase();

    if (!trimmedCode) {
      setError('Please enter an interview code');
      return;
    }

    if (trimmedCode.length !== 6) {
      setError('Interview code must be 6 characters');
      return;
    }

    dispatch(setInterviewCode(trimmedCode));
    onNext();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8">
        <div className="flex justify-center mb-6">
          <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center">
            <FileText className="w-8 h-8 text-blue-600" />
          </div>
        </div>

        <h1 className="text-3xl font-bold text-gray-900 text-center mb-2">
          Welcome to Your Interview
        </h1>
        <p className="text-gray-600 text-center mb-8">
          Enter the code provided by your interviewer
        </p>

        <form onSubmit={handleSubmit}>
          <div className="mb-6">
            <label htmlFor="code" className="block text-sm font-medium text-gray-700 mb-2">
              Interview Code
            </label>
            <input
              type="text"
              id="code"
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              placeholder="ABC123"
              maxLength={6}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-center text-2xl tracking-widest font-mono uppercase"
            />
            {error && (
              <p className="mt-2 text-sm text-red-600">{error}</p>
            )}
          </div>

          <button
            type="submit"
            className="w-full bg-blue-600 text-white py-3 px-6 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
          >
            Continue
          </button>
        </form>

        <div className="mt-6 pt-6 border-t border-gray-200">
          <p className="text-sm text-gray-500 text-center">
            Make sure you have a stable internet connection and are in a quiet environment
          </p>
        </div>
      </div>
    </div>
  );
};

export default EnterCode;