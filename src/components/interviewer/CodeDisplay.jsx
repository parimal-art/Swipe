import { useState } from 'react';
import { Copy, Check } from 'lucide-react';

const CodeDisplay = ({ interviewCode, onViewDashboard }) => {
  const [copied, setCopied] = useState(false);

  const copyToClipboard = () => {
    navigator.clipboard.writeText(interviewCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8">
        <div className="flex justify-center mb-6">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center">
            <Check className="w-12 h-12 text-green-600" />
          </div>
        </div>

        <h1 className="text-3xl font-bold text-gray-900 text-center mb-2">
          Question Set Created!
        </h1>
        <p className="text-gray-600 text-center mb-8">
          Share this code with candidates to start the interview
        </p>

        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl p-6 mb-6">
          <p className="text-white text-sm font-medium mb-2 text-center">
            Interview Code
          </p>
          <div className="flex items-center justify-center gap-3">
            <span className="text-4xl font-bold text-white tracking-widest font-mono">
              {interviewCode}
            </span>
            <button
              onClick={copyToClipboard}
              className="bg-white/20 hover:bg-white/30 text-white p-2 rounded-lg transition-colors"
              title="Copy to clipboard"
            >
              {copied ? (
                <Check className="w-6 h-6" />
              ) : (
                <Copy className="w-6 h-6" />
              )}
            </button>
          </div>
        </div>

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
          <p className="text-sm text-gray-700">
            Candidates will use this code to access the interview. You can view all submissions in the dashboard.
          </p>
        </div>

        <button
          onClick={onViewDashboard}
          className="w-full bg-blue-600 text-white py-3 px-6 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
        >
          View Dashboard
        </button>
      </div>
    </div>
  );
};

export default CodeDisplay;