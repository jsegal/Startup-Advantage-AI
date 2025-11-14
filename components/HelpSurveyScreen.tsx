import React, { useState, useEffect, useRef } from 'react';
import type { HelpSurveyAnswers } from '../types';
import LoadingModal from './LoadingModal';
import { quotes } from '../quotes';

interface HelpSurveyScreenProps {
  onSubmit: (answers: HelpSurveyAnswers) => void;
  onBack: () => void;
  isLoading: boolean;
}

const HelpSurveyScreen: React.FC<HelpSurveyScreenProps> = ({ onSubmit, onBack, isLoading }) => {
  const [answers, setAnswers] = useState<HelpSurveyAnswers>({
    businessDescription: '',
    customerProfile: '',
    biggestChallenge: '',
    incomeGoal: '',
  });
  const [isMuted, setIsMuted] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const fadeOutIntervalRef = useRef<number | null>(null);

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


  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setAnswers(prev => ({ ...prev, [name]: value }));
  };

  const isFormValid = Object.values(answers).every(answer => typeof answer === 'string' && answer.trim() !== '');
  const loadingQuote = quotes[Math.floor(Math.random() * quotes.length)];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isFormValid) {
      onSubmit(answers);
    }
  };

  return (
    <>
      <LoadingModal
        isActive={isLoading}
        text="Generating your custom growth plan..."
        quote={loadingQuote}
        onMute={() => setIsMuted(!isMuted)}
        isMuted={isMuted}
      />
      <div className={`flex flex-col items-center p-4 sm:p-6 lg:p-8 ${isLoading ? 'blur-sm' : ''}`}>
        <div className="w-full max-w-3xl">
          <h1 className="text-4xl sm:text-5xl font-extrabold text-brand-text text-center mb-4">
            Let's Grow Your <span className="text-brand-secondary">Business</span>
          </h1>
          <p className="text-center text-lg text-brand-text-blue mb-10">
            Tell us about your startup so we can create a personalized roadmap for success.
          </p>
          
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="businessDescription" className="block text-lg font-medium text-brand-text-secondary mb-2">
                Describe your current startup business.
              </label>
              <textarea
                id="businessDescription"
                name="businessDescription"
                value={answers.businessDescription}
                onChange={handleChange}
                rows={3}
                className="w-full p-3 bg-brand-surface border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-secondary focus:border-brand-secondary transition duration-200 text-brand-text placeholder-gray-400"
                placeholder="e.g., I run a subscription box service for eco-friendly dog toys."
                required
              />
            </div>

            <div>
              <label htmlFor="customerProfile" className="block text-lg font-medium text-brand-text-secondary mb-2">
                Who do you help and what problems do you solve for them?
              </label>
              <textarea
                id="customerProfile"
                name="customerProfile"
                value={answers.customerProfile}
                onChange={handleChange}
                rows={3}
                className="w-full p-3 bg-brand-surface border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-secondary focus:border-brand-secondary transition duration-200 text-brand-text placeholder-gray-400"
                placeholder="e.g., We help environmentally-conscious dog owners who feel guilty about buying plastic toys that end up in landfills."
                required
              />
            </div>

            <div>
              <label htmlFor="biggestChallenge" className="block text-lg font-medium text-brand-text-secondary mb-2">
                What is your biggest challenge right now?
              </label>
              <textarea
                id="biggestChallenge"
                name="biggestChallenge"
                value={answers.biggestChallenge}
                onChange={handleChange}
                rows={3}
                className="w-full p-3 bg-brand-surface border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-secondary focus:border-brand-secondary transition duration-200 text-brand-text placeholder-gray-400"
                placeholder="e.g., Getting new subscribers. Our growth has slowed down recently."
                required
              />
            </div>
            
            <div>
              <label htmlFor="incomeGoal" className="block text-lg font-medium text-brand-text-secondary mb-2">
                What is your next income goal you want to reach (e.g., per month)?
              </label>
              <textarea
                id="incomeGoal"
                name="incomeGoal"
                value={answers.incomeGoal}
                onChange={handleChange}
                rows={1}
                className="w-full p-3 bg-brand-surface border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-secondary focus:border-brand-secondary transition duration-200 text-brand-text placeholder-gray-400"
                placeholder="e.g., $10,000 per month in recurring revenue."
                required
              />
            </div>

            <div className="flex flex-col sm:flex-row-reverse items-center justify-center gap-4 pt-4">
              <button
                type="submit"
                disabled={!isFormValid || isLoading}
                className="w-full sm:w-auto inline-flex items-center justify-center px-8 py-4 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-brand-secondary hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-brand-background focus:ring-brand-secondary transition duration-200 disabled:bg-gray-500 disabled:cursor-not-allowed"
              >
                 {isLoading ? 'Generating Plan...' : 'Get My Growth Plan'}
              </button>
              <button
                type="button"
                onClick={onBack}
                disabled={isLoading}
                className="w-full sm:w-auto inline-flex items-center justify-center px-6 py-3 border border-gray-300 text-base font-medium rounded-md text-brand-text-secondary bg-brand-surface hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-brand-background focus:ring-brand-primary transition"
              >
                Back
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
};

export default HelpSurveyScreen;