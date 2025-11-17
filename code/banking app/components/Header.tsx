import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import ErrorDisplay from './ErrorDisplay';

const UserIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-slate-100" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
    </svg>
);

interface HeaderProps {
    onNavigateToRegister: () => void;
    onNavigateToHome: () => void;
}

const Header: React.FC<HeaderProps> = ({ onNavigateToRegister, onNavigateToHome }) => {
    const { user, login, logout } = useAuth();
    const [showLoginModal, setShowLoginModal] = useState(false);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loginError, setLoginError] = useState<string | null>(null);
    const [isLoggingIn, setIsLoggingIn] = useState(false);

    const handleLoginSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoginError(null);
        setIsLoggingIn(true);
        try {
            await login(email, password);
            setShowLoginModal(false);
            setEmail('');
            setPassword('');
            onNavigateToHome(); // Navigate to home after successful login
        } catch (error: any) {
            setLoginError(error.message || "An unexpected error occurred during login.");
        } finally {
            setIsLoggingIn(false);
        }
    };

    return (
        <header className="bg-white shadow-sm">
            <div className="container mx-auto px-4 py-4 flex justify-between items-center">
                <div className="text-left">
                    <button onClick={onNavigateToHome} className="focus:outline-none">
                        <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">
                            AI Bank Statement <span className="text-cyan-400">Analyzer</span>
                        </h1>
                    </button>
                </div>
                <div className="flex items-center space-x-2 sm:space-x-4">
                    {user ? (
                        <div className="flex items-center space-x-4">
                            <div className="flex items-center space-x-2">
                                <div className="p-2 bg-slate-700 rounded-full">
                                   <UserIcon />
                                </div>
                                <span className="hidden sm:inline font-semibold text-slate-700">{user.name}</span>
                            </div>
                            <button
                                onClick={logout}
                                className="px-4 py-2 bg-slate-600 text-white text-sm font-bold rounded-lg hover:bg-slate-500 transition-colors"
                            >
                                Logout
                            </button>
                        </div>
                    ) : (
                        <>
                            <button
                                onClick={onNavigateToRegister}
                                className="px-4 py-2 bg-indigo-600 text-white text-sm font-bold rounded-lg hover:bg-indigo-500 transition-colors"
                            >
                                Register
                            </button>
                            <button
                                onClick={() => setShowLoginModal(true)}
                                className="px-4 py-2 bg-cyan-600 text-white text-sm font-bold rounded-lg hover:bg-cyan-500 transition-colors"
                            >
                                Login
                            </button>
                        </>
                    )}
                </div>
            </div>

            {showLoginModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
                    <div className="bg-white p-8 rounded-2xl shadow-2xl w-full max-w-md border border-slate-200">
                        <h2 className="text-2xl font-bold text-slate-800 mb-6 text-center">Login to your account</h2>
                        
                        {loginError && <ErrorDisplay message={loginError} />}

                        <form onSubmit={handleLoginSubmit} className="space-y-5">
                            <div>
                                <label htmlFor="email" className="block text-sm font-medium text-slate-700 mb-1">Email address</label>
                                <input
                                    type="email"
                                    id="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                    disabled={isLoggingIn}
                                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-cyan-500 focus:border-cyan-500 text-slate-800 bg-slate-50"
                                    placeholder="user@example.com"
                                />
                            </div>
                            <div>
                                <label htmlFor="password" className="block text-sm font-medium text-slate-700 mb-1">Password</label>
                                <input
                                    type="password"
                                    id="password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                    disabled={isLoggingIn}
                                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-cyan-500 focus:border-cyan-500 text-slate-800 bg-slate-50"
                                    placeholder="password123"
                                />
                            </div>
                            <div className="flex justify-end space-x-3 mt-6">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowLoginModal(false);
                                        setLoginError(null); // Clear error on cancel
                                        setEmail(''); // Clear inputs on cancel
                                        setPassword('');
                                    }}
                                    disabled={isLoggingIn}
                                    className="px-5 py-2.5 text-slate-700 font-bold rounded-lg hover:bg-slate-100 transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={isLoggingIn}
                                    className="px-5 py-2.5 bg-cyan-600 text-white font-bold rounded-lg hover:bg-cyan-500 disabled:bg-slate-400 disabled:cursor-not-allowed transition-colors duration-300 flex items-center justify-center space-x-2"
                                >
                                    {isLoggingIn ? (
                                        <>
                                            <svg className="animate-spin -ml-1 mr-2 h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                            </svg>
                                            <span>Logging in...</span>
                                        </>
                                    ) : (
                                        <span>Login</span>
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </header>
    );
};

export default Header;