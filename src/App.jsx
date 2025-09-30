import { useState } from 'react';
import CandidateFlow from './components/CandidateFlow';
import InterviewerFlow from './components/InterviewerFlow';
import { Users, Briefcase } from 'lucide-react';

function App() {
  const [mode, setMode] = useState(null);

  if (!mode) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-600 flex items-center justify-center p-4">
        <div className="max-w-4xl w-full">
          <div className="text-center mb-12">
            <h1 className="text-5xl font-bold text-white mb-4">
              AI Interview Assistant
            </h1>
            <p className="text-xl text-blue-100">
              Streamline your interview process with automated evaluation
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <button
              onClick={() => setMode('candidate')}
              className="bg-white rounded-2xl shadow-2xl p-8 hover:scale-105 transition-transform duration-200"
            >
              <div className="flex justify-center mb-6">
                <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center">
                  <Users className="w-10 h-10 text-blue-600" />
                </div>
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-3">
                I'm a Candidate
              </h2>
              <p className="text-gray-600 mb-4">
                Take your interview by entering the code provided by your interviewer
              </p>
              <div className="text-blue-600 font-semibold">
                Start Interview →
              </div>
            </button>

            <button
              onClick={() => setMode('interviewer')}
              className="bg-white rounded-2xl shadow-2xl p-8 hover:scale-105 transition-transform duration-200"
            >
              <div className="flex justify-center mb-6">
                <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center">
                  <Briefcase className="w-10 h-10 text-green-600" />
                </div>
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-3">
                I'm an Interviewer
              </h2>
              <p className="text-gray-600 mb-4">
                Create question sets and review candidate performance
              </p>
              <div className="text-green-600 font-semibold">
                Create Questions →
              </div>
            </button>
          </div>

          <div className="mt-12 text-center text-white text-sm">
            <p>Powered by AI-driven keyword matching and intelligent scoring</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      {mode === 'candidate' && <CandidateFlow />}
      {mode === 'interviewer' && <InterviewerFlow />}
    </>
  );
}

export default App;
