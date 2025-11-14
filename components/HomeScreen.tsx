import React from 'react';
import type { AppMode } from '../types';
import CheckIcon from './icons/CheckIcon';
import SUALogo from './icons/SUALogo';

interface HomeScreenProps {
  onSetMode: (mode: AppMode) => void;
}

const benefits = [
  'Get 7 personalized startup ideas tailored to you',
  'Receive AI-powered business & marketing roadmaps',
  'Discover ideas with $5k-$30k/month potential',
  'Avoid costly mistakes with a clear action plan',
  'Get a growth strategy for your existing business',
];


const HomeScreen: React.FC<HomeScreenProps> = ({ onSetMode }) => {
  return (
    <div className="flex flex-col items-center p-4 sm:p-6 lg:p-8">
      <div className="max-w-4xl w-full text-center">
        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-brand-text mb-4">
          Start Up <span className="text-brand-primary">Advantage</span>
        </h1>
        <p className="text-xl sm:text-2xl text-brand-text-blue mb-10">
          Your AI-powered co-founder for building and growing a successful business.
        </p>

        {/* Logo and Benefits Section */}
        <div className="max-w-4xl mx-auto mb-12 flex flex-col md:flex-row items-center justify-center gap-8 md:gap-12">
          {/* Logo */}
          <div className="flex-shrink-0">
              <SUALogo className="w-48 h-48 md:w-56 md:h-56" />
          </div>
          
          {/* Benefits Checklist */}
          <div className="text-left">
              <ul className="space-y-3">
                {benefits.map((benefit, index) => (
                  <li key={index} className="flex items-start">
                    <CheckIcon className="w-6 h-6 text-brand-secondary mr-3 flex-shrink-0 mt-1" />
                    <span className="text-lg text-brand-text">{benefit}</span>
                  </li>
                ))}
              </ul>
          </div>
        </div>


        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          {/* Option 1: Get a new idea */}
          <div className="bg-brand-surface p-8 rounded-lg border-2 border-gray-200 hover:border-brand-primary transition-all duration-300 flex flex-col shadow-sm">
            <h2 className="text-2xl font-bold text-brand-text mb-4">I Want A Startup Idea</h2>
            <p className="text-brand-text-blue flex-grow mb-6">
              Answer a few questions about your interests and resources, and get 7 unique, personalized startup ideas with a full business roadmap.
            </p>
            <button
              onClick={() => onSetMode('idea-generation')}
              className="w-full inline-flex items-center justify-center px-8 py-4 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-brand-primary hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-brand-background focus:ring-brand-primary transition duration-200"
            >
              Let's Find Your Idea
            </button>
          </div>

          {/* Option 2: Help with existing business */}
          <div className="bg-brand-surface p-8 rounded-lg border-2 border-gray-200 hover:border-brand-secondary transition-all duration-300 flex flex-col shadow-sm">
            <h2 className="text-2xl font-bold text-brand-text mb-4">I Want Help With My Startup</h2>
            <p className="text-brand-text-blue flex-grow mb-6">
              Already have a business? Describe your current situation, challenges, and goals to receive a custom-tailored growth and marketing plan.
            </p>
            <button
              onClick={() => onSetMode('business-help')}
              className="w-full inline-flex items-center justify-center px-8 py-4 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-brand-secondary hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-brand-background focus:ring-brand-secondary transition duration-200"
            >
              Let's Grow Your Business
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HomeScreen;