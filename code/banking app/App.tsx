import React, { useState, useCallback } from 'react';
import { analyzeStatement } from './services/geminiService';
import { AnalysisData } from './types';
import Loader from './components/Loader';
import ErrorDisplay from './components/ErrorDisplay';
import AnalysisResult from './components/AnalysisResult';
import Header from './components/Header';
import RegistrationPage from './components/RegistrationPage'; // Import the new registration page
import { useAuth } from './contexts/AuthContext';

const toBase64 = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
        const result = reader.result as string;
        resolve(result.split(',')[1]);
    };
    reader.onerror = (error) => reject(error);
  });

const currencies: { [key: string]: string } = {
  "USD": "United States Dollar",
  "EUR": "Euro",
  "JPY": "Japanese Yen",
  "GBP": "British Pound Sterling",
  "AUD": "Australian Dollar",
  "CAD": "Canadian Dollar",
  "CHF": "Swiss Franc",
  "CNY": "Chinese Yuan",
  "INR": "Indian Rupee",
  "BRL": "Brazilian Real",
  "RUB": "Russian Ruble",
  "ZAR": "South African Rand"
};

const App: React.FC = () => {
  const { user } = useAuth();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [analysisResult, setAnalysisResult] = useState<AnalysisData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [selectedCurrency, setSelectedCurrency] = useState<string>('USD');
  const [currentPage, setCurrentPage] = useState<'home' | 'register'>('home'); // New state for routing

  const handleFileChange = (files: FileList | null) => {
      if (files && files[0]) {
          const file = files[0];
          const allowedTypes = ['application/pdf', 'application/vnd.ms-excel', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'text/csv', 'image/jpeg', 'image/png'];
          if (!allowedTypes.includes(file.type)) {
              setError("Invalid file type. Please upload a PDF, Excel, CSV, or Image (JPG, PNG) file.");
              setSelectedFile(null);
              return;
          }
          setSelectedFile(file);
          setError(null);
          setAnalysisResult(null);
      }
  };

  const handleDragEnter = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };
  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };
  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
  };
  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    handleFileChange(e.dataTransfer.files);
  };

  const handleAnalyze = useCallback(async () => {
    if (!selectedFile) {
      setError("Please select a file to analyze.");
      return;
    }
    setError(null);
    setIsLoading(true);
    setAnalysisResult(null);

    try {
      const fileData = await toBase64(selectedFile);
      const result = await analyzeStatement({
          data: fileData,
          mimeType: selectedFile.type
      }, selectedCurrency);
      setAnalysisResult(result);
    } catch (e: any) {
      setError(e.message || "An unknown error occurred.");
    } finally {
      setIsLoading(false);
    }
  }, [selectedFile, selectedCurrency]);

  const handleRegisterSuccess = useCallback(() => {
    // After successful registration, the user is automatically logged in.
    // We can then navigate them to the home page (analysis view).
    setCurrentPage('home');
  }, []);

  const handleNavigateToRegister = useCallback(() => {
    setCurrentPage('register');
  }, []);

  const handleNavigateToHome = useCallback(() => {
    setCurrentPage('home');
  }, []);

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 font-sans">
      <Header onNavigateToRegister={handleNavigateToRegister} onNavigateToHome={handleNavigateToHome} />
      <main className="container mx-auto px-4 py-8 md:py-12">
        {user ? (
          <>
            {/* Main analysis application content */}
            <div className="max-w-4xl mx-auto bg-white p-6 md:p-8 rounded-2xl shadow-lg border border-slate-200">
              <div className="text-center mb-6">
                  <p className="max-w-2xl mx-auto text-lg text-slate-600">
                      Instantly categorize transactions and get a clear financial summary. Just upload your statement below.
                  </p>
              </div>

              <div className="flex flex-col space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label htmlFor="file-upload" className="text-lg font-medium text-slate-700">
                        Upload Statement:
                        </label>
                        <p className="text-xs text-slate-500 mb-2">PDF, Excel, CSV, or Image (JPG, PNG) formats.</p>
                    </div>
                    <div>
                        <label htmlFor="currency-select" className="text-lg font-medium text-slate-700">
                        Select Currency:
                        </label>
                        <p className="text-xs text-slate-500 mb-2">Choose the currency of the statement.</p>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div 
                      onDrop={handleDrop}
                      onDragOver={handleDragOver}
                      onDragEnter={handleDragEnter}
                      onDragLeave={handleDragLeave}
                      className={`relative flex flex-col items-center justify-center w-full h-40 border-2 border-dashed rounded-lg cursor-pointer transition-colors duration-300 ${isDragging ? 'border-cyan-500 bg-cyan-50/50' : 'border-slate-300 bg-slate-50 hover:border-slate-400 hover:bg-slate-100'}`}
                    >
                      <input 
                        id="file-upload" 
                        type="file" 
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" 
                        onChange={(e) => handleFileChange(e.target.files)} 
                        accept=".pdf,.xls,.xlsx,.csv,.jpg,.jpeg,.png"
                        disabled={isLoading}
                      />
                      <div className="text-center pointer-events-none">
                        <svg className="mx-auto h-10 w-10 text-slate-400" stroke="currentColor" fill="none" viewBox="0 0 48 48" aria-hidden="true">
                          <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                        {selectedFile ? (
                            <>
                                <p className="mt-2 text-sm text-slate-700 font-semibold">{selectedFile.name}</p>
                                <p className="text-xs text-slate-500">{(selectedFile.size / 1024).toFixed(2)} KB</p>
                            </>
                        ) : (
                            <>
                                <p className="mt-1 text-sm text-slate-500"><span className="font-semibold text-cyan-400">Click to upload</span> or drop</p>
                            </>
                        )}
                      </div>
                    </div>

                    <select 
                        id="currency-select"
                        value={selectedCurrency}
                        onChange={(e) => setSelectedCurrency(e.target.value)}
                        disabled={isLoading}
                        className="w-full h-40 bg-white border-2 border-slate-300 rounded-lg text-slate-800 text-base focus:ring-cyan-500 focus:border-cyan-500"
                    >
                        {Object.entries(currencies).map(([code, name]) => (
                            <option key={code} value={code} className="py-2">
                                {code} - {name}
                            </option>
                        ))}
                    </select>
                </div>
                
                <button
                  onClick={handleAnalyze}
                  disabled={isLoading || !selectedFile}
                  className="w-full md:w-auto self-end px-8 py-3 bg-cyan-600 text-white font-bold rounded-lg hover:bg-cyan-500 disabled:bg-slate-400 disabled:text-slate-600 disabled:cursor-not-allowed transition-colors duration-300 flex items-center justify-center space-x-2 shadow-lg hover:shadow-cyan-500/30"
                >
                  {isLoading ? (
                    <>
                      <svg className="animate-spin -ml-1 mr-2 h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      <span>Analyzing...</span>
                    </>
                  ) : (
                    <span>Analyze Statement</span>
                  )}
                </button>
              </div>
            </div>

            {error && (
                <div className="max-w-4xl mx-auto mt-6">
                    <ErrorDisplay message={error} />
                </div>
            )}
            
            {isLoading && <Loader />}

            {analysisResult && (
              <div className="max-w-7xl mx-auto">
                <AnalysisResult data={analysisResult} />
              </div>
            )}
          </>
        ) : (
          currentPage === 'register' ? (
            <RegistrationPage onRegisterSuccess={handleRegisterSuccess} onNavigateToHome={handleNavigateToHome} />
          ) : (
            <div className="text-center mt-16 max-w-lg mx-auto bg-white p-12 rounded-2xl shadow-lg border border-slate-200">
                <h2 className="text-3xl font-bold text-slate-800">Welcome!</h2>
                <p className="mt-4 text-slate-600">
                    Please log in or register to analyze your bank statements.
                </p>
            </div>
          )
        )}
      </main>
    </div>
  );
};

export default App;