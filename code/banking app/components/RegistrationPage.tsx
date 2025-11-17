import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import ErrorDisplay from './ErrorDisplay';
import Loader from './Loader';

interface RegistrationPageProps {
  onRegisterSuccess: () => void;
  onNavigateToHome: () => void;
}

const RegistrationPage: React.FC<RegistrationPageProps> = ({ onRegisterSuccess, onNavigateToHome }) => {
  const { register } = useAuth();
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [registrationError, setRegistrationError] = useState<string | null>(null);
  const [isRegistering, setIsRegistering] = useState(false);

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setRegistrationError(null);

    if (password !== confirmPassword) {
      setRegistrationError("Passwords do not match.");
      return;
    }

    if (!name.trim()) {
      setRegistrationError("Please enter your name.");
      return;
    }

    setIsRegistering(true);
    try {
      await register(email, password, name);
      onRegisterSuccess(); // Call callback to navigate to main app
    } catch (error: any) {
      setRegistrationError(error.message || "An unexpected error occurred during registration.");
    } finally {
      setIsRegistering(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-slate-100 p-4">
      <div className="bg-white p-8 rounded-2xl shadow-2xl w-full max-w-md border border-slate-200">
        <h2 className="text-3xl font-bold text-slate-800 mb-6 text-center">Create Your Profile</h2>

        {registrationError && <ErrorDisplay message={registrationError} />}

        <form onSubmit={handleRegisterSubmit} className="space-y-5">
            <div>
                <label htmlFor="name" className="block text-sm font-medium text-slate-700 mb-1">Your Name</label>
                <input
                    type="text"
                    id="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    disabled={isRegistering}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-cyan-500 focus:border-cyan-500 text-slate-800 bg-slate-50"
                    placeholder="John Doe"
                />
            </div>
          <div>
            <label htmlFor="email-register" className="block text-sm font-medium text-slate-700 mb-1">Email address</label>
            <input
              type="email"
              id="email-register"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              disabled={isRegistering}
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-cyan-500 focus:border-cyan-500 text-slate-800 bg-slate-50"
              placeholder="your@example.com"
            />
          </div>
          <div>
            <label htmlFor="password-register" className="block text-sm font-medium text-slate-700 mb-1">Password</label>
            <input
              type="password"
              id="password-register"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              disabled={isRegistering}
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-cyan-500 focus:border-cyan-500 text-slate-800 bg-slate-50"
              placeholder="••••••••"
              aria-describedby="password-requirements"
            />
             <p id="password-requirements" className="mt-1 text-xs text-slate-500">
                Password should be at least 8 characters long (for a real app).
            </p>
          </div>
          <div>
            <label htmlFor="confirm-password-register" className="block text-sm font-medium text-slate-700 mb-1">Confirm Password</label>
            <input
              type="password"
              id="confirm-password-register"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              disabled={isRegistering}
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-cyan-500 focus:border-cyan-500 text-slate-800 bg-slate-50"
              placeholder="••••••••"
            />
          </div>
          <button
            type="submit"
            disabled={isRegistering || !email || !password || !confirmPassword || !name || password !== confirmPassword}
            className="w-full px-5 py-2.5 bg-cyan-600 text-white font-bold rounded-lg hover:bg-cyan-500 disabled:bg-slate-400 disabled:cursor-not-allowed transition-colors duration-300 flex items-center justify-center space-x-2"
          >
            {isRegistering ? (
              <>
                <svg className="animate-spin -ml-1 mr-2 h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <span>Registering...</span>
              </>
            ) : (
              <span>Register</span>
            )}
          </button>
        </form>
        <p className="mt-6 text-center text-sm text-slate-600">
          Already have an account?{' '}
          <button
            type="button"
            onClick={onNavigateToHome}
            disabled={isRegistering}
            className="font-semibold text-cyan-600 hover:text-cyan-500 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:ring-offset-2"
          >
            Log in
          </button>
        </p>
      </div>
    </div>
  );
};

export default RegistrationPage;