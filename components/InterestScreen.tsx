import React, { useState } from 'react';
import CheckIcon from './icons/CheckIcon';

interface InterestScreenProps {
  onStartSurvey: (interests: string) => void;
  onBack: () => void;
}

const InterestScreen: React.FC<InterestScreenProps> = ({ onStartSurvey, onBack }) => {
  const [interests, setInterests] = useState('');

  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInterests(e.target.value);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const userInterests = interests.trim();
    if (userInterests) {
      onStartSurvey(userInterests);
    }
  };

  const isSubmitDisabled = !interests.trim();

  return (
    <div className="flex flex-col items-center p-4 sm:p-6 lg:p-8">
      <div className="max-w-4xl w-full text-center">
        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-brand-text mb-6">
         Let's Discover Your <span className="text-brand-primary">Passion</span>
        </h1>

        <form onSubmit={handleSubmit} className="w-full max-w-2xl mx-auto">
          <label htmlFor="interests" className="block text-lg sm:text-xl font-medium text-brand-text mb-4">
            What type of work interests you, excites you, and you might do if money were not even part of the equation?
          </label>
          <textarea
            id="interests"
            value={interests}
            onChange={handleTextChange}
            className="w-full h-32 p-4 bg-brand-surface border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-primary focus:border-brand-primary transition duration-200 text-brand-text placeholder-gray-400 resize-none"
            placeholder="e.g., I love creative writing, helping people with technology, and outdoor activities..."
            autoFocus
          />

          <div className="flex flex-col sm:flex-row-reverse items-center justify-center gap-4 mt-8">
            <button
              type="submit"
              disabled={isSubmitDisabled}
              className="w-full sm:w-auto inline-flex items-center justify-center px-8 py-4 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-brand-primary hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-brand-background focus:ring-brand-primary transition duration-200 disabled:bg-gray-500 disabled:cursor-not-allowed"
            >
              Continue To The Questions
            </button>
            <button
                type="button"
                onClick={onBack}
                className="w-full sm:w-auto inline-flex items-center justify-center px-6 py-3 border border-gray-300 text-base font-medium rounded-md text-brand-text-secondary bg-brand-surface hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-brand-background focus:ring-brand-primary transition"
            >
                Back
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default InterestScreen;