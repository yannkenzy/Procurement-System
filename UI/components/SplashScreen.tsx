import React, { useState, useEffect } from 'react';
import { Shield } from 'lucide-react';

interface SplashScreenProps {
  onLoadingComplete: () => void;
}

const SplashScreen: React.FC<SplashScreenProps> = ({ onLoadingComplete }) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [progress, setProgress] = useState(0);

  const loadingSteps = [
    'Initializing Tender Monitoring System...',
    'Loading NLP Processing Engine...',
    'Connecting to Web Scraping Services...',
    'Setting up RISA Framework Validators...',
    'Configuring Compliance Rules...',
    'Establishing Secure Connections...',
    'Loading Dashboard Components...',
    'Finalizing System Initialization...'
  ];

  useEffect(() => {
    let timer: NodeJS.Timeout;
    let stepTimer: NodeJS.Timeout;

    // Progress timer
    timer = setInterval(() => {
      setProgress((prev) => {
        const newProgress = prev + 2;
        if (newProgress >= 100) {
          clearInterval(timer);
          setTimeout(() => onLoadingComplete(), 500);
          return 100;
        }
        return newProgress;
      });
    }, 80);

    // Step timer
    stepTimer = setInterval(() => {
      setCurrentStep((prev) => {
        if (prev < loadingSteps.length - 1) {
          return prev + 1;
        }
        clearInterval(stepTimer);
        return prev;
      });
    }, 600);

    return () => {
      clearInterval(timer);
      clearInterval(stepTimer);
    };
  }, [onLoadingComplete, loadingSteps.length]);

  return (
    <div className="fixed inset-0 bg-gradient-to-br from-blue-50 via-white to-indigo-50 flex items-center justify-center z-50">
      <div className="text-center max-w-4xl px-8">
        {/* RISA Logo */}
        <div className="mb-8 flex justify-center">
          <div className="relative">
            <img
              src="/risalogo.jpg"
              alt="RISA Logo"
              className="w-32 h-32 object-contain rounded-lg"
            />
          </div>
        </div>

        {/* System Title */}
        <h1 className="text-6xl font-bold text-gray-800 mb-4 tracking-wide">
          A.R.C
        </h1>
        <p className="text-xl text-blue-600 mb-2 font-semibold">
          AI Review for Compliance
        </p>

        {/* System Description */}
        <div className="bg-white border border-blue-200 rounded-lg p-6 mb-8 shadow-lg">
          <h2 className="text-2xl font-semibold text-blue-700 mb-4">
            Tender Compliance Monitoring System
          </h2>
          <p className="text-gray-700 text-lg leading-relaxed mb-4">
            An advanced AI-powered platform designed to scrape, analyze, and validate government,
            private, and NGO tenders against RISA frameworks for compliance monitoring.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-gray-600">
            <div className="flex items-center justify-center">
              <span className="w-2 h-2 bg-green-500 rounded-full mr-2"></span>
              Real-time Tender Scraping
            </div>
            <div className="flex items-center justify-center">
              <span className="w-2 h-2 bg-blue-500 rounded-full mr-2"></span>
              NLP Document Processing
            </div>
            <div className="flex items-center justify-center">
              <span className="w-2 h-2 bg-purple-500 rounded-full mr-2"></span>
              RISA Framework Validation
            </div>
          </div>
        </div>

        {/* Loading Progress */}
        <div className="mb-6">
          <div className="bg-gray-200 rounded-full h-3 mb-4 overflow-hidden">
            <div
              className="bg-gradient-to-r from-blue-500 to-purple-500 h-full transition-all duration-300 ease-out"
              style={{ width: `${progress}%` }}
            ></div>
          </div>
          <p className="text-blue-700 text-lg font-medium">
            {loadingSteps[currentStep]}
          </p>
          <p className="text-gray-600 text-sm mt-2">
            {progress}% Complete
          </p>
        </div>

        {/* Loading Animation */}
        <div className="flex justify-center space-x-2">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="w-3 h-3 bg-blue-500 rounded-full animate-pulse"
              style={{
                animationDelay: `${i * 0.2}s`,
                animationDuration: '1s'
              }}
            ></div>
          ))}
        </div>

        {/* Security Notice */}
        <div className="mt-8 text-xs text-gray-500">
          <p>AUTHORIZED ACCESS ONLY • MINISTRY OF ICT & RISA</p>
          <p>Republic of Rwanda • Procurement Compliance Platform</p>
        </div>
      </div>
    </div>
  );
};

export default SplashScreen;
