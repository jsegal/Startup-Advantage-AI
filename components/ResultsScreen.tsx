import React from 'react';
import type { StartupIdea } from '../types';

declare const confetti: any;

// A more subtle hover sound
const hoverSound = new Audio('data:audio/wav;base64,UklGRl9gS19XQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YWBgS19PAN9s/n/7S/5N/kv+a/5e/2X/Zv9t/3H/df93/3f/dv90/2//df90/2v/av9q/2f/Z/9n/2b/aP9o/2j/aP9p/2n/af9q/2r/av9s/2z/b/9w/3D/cP9x/3H/cf9y/3L/cv9y/3L/cf9x/3D/cP9v/2//b/9u/27/bf9t/23/bf9u/27/bv9u/27/b/9v/3A/cP9w/3D/cQ==');
hoverSound.volume = 0.3;

// A "ching" sound for selection
const clickSound = new Audio('data:audio/wav;base64,UklGRlQDAABXQVZFZm10IBAAAAABAAIARKwAABCxAgAEABAAZGF0YQQDAAB/AAD/AgAC/+3/agGEA1QEEgX2Bv4I8QrWDPYPhhCgEfAT+BP8FYoX/hn6G7YgASGmI9UlliiaKzAvUDU4O5g96kG6Q+1FP0igSaVK/UyxTq1SAFXoV11ZHltaXF5fZ2BvYnlkf2t8e3+Bg4aLjpCSlZOYn6Soqq6vsLGzu73AxMfL0tba3uDh5ejs8PX4+/7/AIAA/gIBA/ME8gXzB/IK8gvtC/EM9w7zD/cR+xP4FPMV+xj5HPcf9iD5I/sl/Cb8Lvwz/jb7P/5E/0wATgBRAFcAWwBeAGgAagBsAHYAfQB/AIEAgwCEAIwAkQCVANYA3gDnAOsA9wD9AP8BAgEEAQgBCQEOARQBGgEcASQBKAEuATQBOQE9AVQBWAFfAWUBawFzAXYBewF+AYMBhAGMAYwBkAGXAZwBnwGkAawBsgG6AcIBxAHJAcoBzgHQAdUB2wHgAegB8AH0AfsB/gIAAQQCCAMMAxEDFwMjAykDLAMyAzgDPgNBA0sDUgNdA2UDbQNxA3YDfQOCA4gDjAOUA5wDoQOlA6wDsQO3A70DxAPIA8wD0QPUA9wD5APtA/QE+gX+Bv4H/goCDQIOAhQCGAIhAicCJwIsAjIDOQM9A0IDRgNSA1sDYQNoA2sDcAN1A30DgQOIA44DlQOcA6ADpQOtA7ADtQO9A8EDxgPMA9ED1QPeA+cD7gP3BAMEBQsGEgYXBx0IJAlECUoJXgpxCnMKewqDCosKkgrFCs8LDAs/C1sLgwyfDLkM5g0CDQ4NZA2TDckN8A4GDhAOGg4oDj4OTg5kDoYOqA7ODwcPIg8uD3AQchCsEQ4RPhGiEfISfxNaE4ATzBQPFLsVgxXzFv4XDBiLGUoauBv6HAYcCRxrHHUdhB37Huwe9x8BHwYfLiA4IHMgfyEjITYiuiMBI/8kcyWQJggnCSfMKAEo/ClPKl0qjSrUK+stAizOLgkuCS9/L54woDEiMeMyIjP+NUE2MDdaN5o38ziwOXU6BDu+PAY9eD5ePo4+yz95QBxAo0GzQotDPUQ/RKJErkTQRRgFZEWqBdDF5kYMxvBHFUcoBzsHhweYB6kHxYfaB+OH/AgDiDeIZ4h3iJyJMYlfiqiK3ovAiz6LsIv0jDSNbI3WjgyOfY+hkC+Q5pEBEXSRg5JUEtWTRZOAk/YUaRT+lViV4JYAln+W2ReeF+SYGplsmmSbvJzInhifAKBQoXCiKKNwo+CkEKVwpnCnsKkQqYCroKxgrgCvcLCgsfCzMLdAvAC9cL8QwuDI4MngyqDNYNAg1EDbAODQ40DlwOfA6eDsYO3w8DDykPXBCAENEQuBHHEh4TGBQeFWcVyxacF8kZ+BvXHFAcxxzpHgAepB9GH4kfxCALIeoj0CVTKjEt4C8PMBAxZDO8NUI2VjedOBs58Tp2O7o8ej2WPiI/eECbQatCvENPRGBEvkT4RQxFdEWbRe3GNcc1x/aIQYhqiOKJLgp7CxsLaQvXDBkMowzYDRkNuA4bDm0OsA7sDxoPThCGEbIS/hQBFd0WjRfeGTwa1RwYHLkeNh9vIAsh9CPiJT4qESwJLxww9TQjNwc4mDqQO4c9k0CLQtdElUWWRt9IA0lRS8tNo1A/Uv9VbFiaWgFdsGCQY5NnkGj0bHhvUnUbeB19IoDmg6+FjYe2iXiKlYysjciOQ5Grl7SY6pu6naqg0aV9rIWvhLqHv4rEjMqVzpxIoA==');
clickSound.volume = 0.5;

interface ResultsScreenProps {
  ideas: StartupIdea[];
  onSelectIdea: (idea: StartupIdea) => void;
  onBack: () => void;
}

const ResultsScreen: React.FC<ResultsScreenProps> = ({ ideas, onSelectIdea, onBack }) => {

  const handleSelect = (idea: StartupIdea) => {
    clickSound.currentTime = 0;
    clickSound.play();
    confetti({
      particleCount: 150,
      spread: 70,
      origin: { y: 0.6 }
    });
    onSelectIdea(idea);
  };

  const playHoverSound = () => {
    hoverSound.currentTime = 0;
    hoverSound.play();
  };

  return (
    <div className="flex flex-col items-center p-4 sm:p-6 lg:p-8">
      <div className="w-full max-w-4xl">
        <h1 className="text-3xl sm:text-4xl font-bold text-center mb-2">Your Personalized Startup Ideas</h1>
        <p className="text-center text-brand-text-blue text-lg mb-8">Here are 7 business ideas tailored to your interests and preferences. Click one to see the roadmap!</p>
        <div className="space-y-4">
          {ideas.map((idea, index) => (
            <div
              key={index}
              onClick={() => handleSelect(idea)}
              onMouseEnter={playHoverSound}
              className="bg-white border border-gray-200 text-brand-report-text p-6 rounded-lg shadow-lg cursor-pointer transition-transform transform hover:scale-105 hover:bg-yellow-50"
            >
              <h3 className="text-xl font-bold text-brand-primary">{idea.idea}</h3>
              <p className="text-brand-report-text mt-2 text-base">{idea.description}</p>
            </div>
          ))}
        </div>
         <div className="text-center mt-8">
            <button
                onClick={onBack}
                className="inline-flex items-center px-6 py-3 border border-gray-300 text-base font-medium rounded-md text-brand-text-secondary bg-brand-surface hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-brand-background focus:ring-brand-primary transition"
            >
                Start Over
            </button>
        </div>
      </div>
    </div>
  );
};

export default ResultsScreen;