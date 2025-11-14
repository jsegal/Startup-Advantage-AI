import React, { useEffect, useRef, useState } from 'react';
import ProgressBar from './ProgressBar';
import ChevronLeftIcon from './icons/ChevronLeftIcon';
import ChevronRightIcon from './icons/ChevronRightIcon';
import LoadingModal from './LoadingModal';

interface SurveyScreenProps {
  currentStep: number;
  totalSteps: number;
  question: string;
  options: string[];
  currentAnswer: string;
  onAnswer: (answer: string) => void;
  onNext: () => void;
  onBack: () => void;
  quote: { text: string, author: string };
  isLoading?: boolean;
}

const SurveyScreen: React.FC<SurveyScreenProps> = ({
  currentStep,
  totalSteps,
  question,
  options,
  currentAnswer,
  onAnswer,
  onNext,
  onBack,
  quote,
  isLoading = false,
}) => {
  const isLastStep = currentStep === totalSteps;
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const fadeOutIntervalRef = useRef<number | null>(null);
  const [isMuted, setIsMuted] = useState(false);

  useEffect(() => {
    // Initialize audio element
    audioRef.current = new Audio('https://stream.adilo.com/adilo-encoding/xnRKDc7Q3mlY3dHF/x38iiPOf/mp3_192k.mp3');
    audioRef.current.volume = 0.5;

    // Cleanup on unmount
    return () => {
        if (audioRef.current) {
            audioRef.current.pause();
            audioRef.current = null;
        }
        if (fadeOutIntervalRef.current) {
            clearInterval(fadeOutIntervalRef.current);
        }
    };
  }, []);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.muted = isMuted;
    }
  }, [isMuted]);

  useEffect(() => {
    const fadeOutAudio = () => {
        if (audioRef.current && !fadeOutIntervalRef.current) {
            const audio = audioRef.current;
            fadeOutIntervalRef.current = window.setInterval(() => {
                if (audio.volume > 0.01) {
                    audio.volume -= 0.05;
                } else {
                    audio.pause();
                    audio.currentTime = 0;
                    if (fadeOutIntervalRef.current) {
                        clearInterval(fadeOutIntervalRef.current);
                        fadeOutIntervalRef.current = null;
                    }
                }
            }, 100);
        }
    };

    if (isLoading) {
        if (fadeOutIntervalRef.current) {
            clearInterval(fadeOutIntervalRef.current);
            fadeOutIntervalRef.current = null;
        }
        if (audioRef.current) {
            audioRef.current.volume = 0.5;
            audioRef.current.muted = isMuted;
            audioRef.current.currentTime = 0;
            audioRef.current.play().catch(e => console.error("Audio playback failed:", e));
        }
    } else {
        fadeOutAudio();
    }
  }, [isLoading, isMuted]);


  return (
    <>
        <LoadingModal
            isActive={isLoading}
            text="Generating Startup Ideas..."
            onMute={() => setIsMuted(!isMuted)}
            isMuted={isMuted}
        />
        <div className={`flex flex-col items-center p-4 sm:p-6 lg:p-8 ${isLoading ? 'blur-sm' : ''}`}>
        <div className="w-full max-w-2xl">
            <h1 className="text-4xl sm:text-5xl font-extrabold text-brand-text text-center mb-4">
                Start Up <span className="text-brand-primary">Advantage</span>
            </h1>
            <div className="text-center mb-20 h-16 flex flex-col justify-center">
                <p className="text-lg italic text-brand-text-blue">"{quote.text}"</p>
                <p className="text-md text-brand-gold mt-1">- {quote.author}</p>
            </div>
            <ProgressBar currentStep={currentStep} totalSteps={totalSteps} />
            <h2 className="text-2xl sm:text-3xl font-bold text-center mb-8">{question}</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
            {options.map((option) => (
                <button
                key={option}
                onClick={() => onAnswer(option)}
                className={`p-6 rounded-lg border-2 text-left transition duration-200 ${
                    currentAnswer === option
                    ? 'bg-brand-primary border-brand-primary text-white'
                    : 'bg-brand-surface border-gray-300 hover:border-brand-primary'
                }`}
                >
                <span className="text-lg font-medium">{option}</span>
                </button>
            ))}
            </div>
            <div className="flex justify-between items-center">
            <button
                onClick={onBack}
                className="inline-flex items-center px-6 py-3 border border-gray-300 text-base font-medium rounded-md text-brand-text-secondary bg-brand-surface hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-brand-background focus:ring-brand-primary transition"
            >
                <ChevronLeftIcon className="w-5 h-5 mr-2" />
                Back
            </button>
            <button
                onClick={onNext}
                disabled={!currentAnswer || isLoading}
                className="inline-flex items-center justify-center px-8 py-4 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-brand-primary hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-brand-background focus:ring-brand-primary transition duration-200 disabled:bg-gray-500 disabled:cursor-not-allowed"
            >
                {isLoading ? (
                    <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                ) : (
                    <>
                        {isLastStep ? 'Get My Ideas' : 'Next'}
                        <ChevronRightIcon className="w-5 h-5 ml-2" />
                    </>
                )}
            </button>
            </div>
        </div>
        </div>
    </>
  );
};

export default SurveyScreen;