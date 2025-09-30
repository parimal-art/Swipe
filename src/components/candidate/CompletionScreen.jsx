import { CheckCircle } from 'lucide-react';

const CompletionScreen = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 text-center">
        <div className="flex justify-center mb-6">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center">
            <CheckCircle className="w-12 h-12 text-green-600" />
          </div>
        </div>

        <h1 className="text-3xl font-bold text-gray-900 mb-4">
          Interview Complete!
        </h1>

        <p className="text-gray-600 mb-6">
          Thank you for taking the time to complete this interview. Your responses have been submitted successfully.
        </p>

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
          <p className="text-sm text-gray-700">
            The interviewer will review your answers and contact you soon with the next steps.
          </p>
        </div>

        <div className="pt-6 border-t border-gray-200">
          <p className="text-sm text-gray-500">
            You can now close this window
          </p>
        </div>
      </div>
    </div>
  );
};

export default CompletionScreen;