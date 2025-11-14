import React, { useState, useEffect, useCallback } from 'react';
import type { AppView, StartupIdea, SurveyAnswers, AppMode, HelpSurveyAnswers } from './types';
import { parseCsv, startupDataCsv } from './services/dataService';
import { 
    generateIdeasFromScratch, 
    generateStrategyRoadmap, 
    generateMarketingRoadmapForExistingBusiness,
    summarizeBusinessDescription
} from './services/geminiService';
import { quotes } from './quotes';
import HomeScreen from './components/HomeScreen';
import InterestScreen from './components/InterestScreen';
import SurveyScreen from './components/SurveyScreen';
import HelpSurveyScreen from './components/HelpSurveyScreen';
import ResultsScreen from './components/ResultsScreen';
import RoadmapScreen from './components/RoadmapScreen';

const surveyQuestions = [
    { key: 'timeCommitment', question: 'How much time can you commit per week?', options: ['Less than 10 hours', '10-20 hours', '20-40 hours', '40+ hours (Full-time)'] },
    { key: 'technicalFamiliarity', question: 'What is your technical familiarity?', options: ['Beginner (I\'m new to tech)', 'Intermediate (I can handle some tools)', 'Advanced (I can code or manage complex systems)'] },
    { key: 'workStyle', question: 'What is your preferred work style?', options: ['Fully Remote', 'On-site (Physical location)', 'Hybrid (A mix of both)'] },
    { key: 'investmentBudget', question: 'What is your initial investment budget?', options: ['<$500 (Bootstrapping)', '$500 - $2000', '$2000+'] },
];

const getRandomQuote = () => quotes[Math.floor(Math.random() * quotes.length)];

type ScoredStartupIdea = StartupIdea & { score?: number };

const App: React.FC = () => {
    const [view, setView] = useState<AppView>('home');
    const [appMode, setAppMode] = useState<AppMode | null>(null);
    const [allIdeas, setAllIdeas] = useState<StartupIdea[]>([]);
    const [matchedIdeas, setMatchedIdeas] = useState<ScoredStartupIdea[]>([]);
    const [selectedIdea, setSelectedIdea] = useState<StartupIdea | null>(null);
    const [surveyStep, setSurveyStep] = useState(0);
    const [currentSurveyQuote, setCurrentSurveyQuote] = useState(getRandomQuote());
    const [isLoading, setIsLoading] = useState(false);
    const [generatedRoadmaps, setGeneratedRoadmaps] = useState<{ startup: string; marketing: string } | null>(null);

    const [answers, setAnswers] = useState<SurveyAnswers>({
        interests: '',
        timeCommitment: '',
        technicalFamiliarity: '',
        workStyle: '',
        investmentBudget: '',
    });

    useEffect(() => {
        const parsedData = parseCsv(startupDataCsv);
        setAllIdeas(parsedData);
    }, []);
    
    const handleSetMode = (mode: AppMode) => {
        setAppMode(mode);
        setView(mode === 'idea-generation' ? 'interest' : 'help-survey');
    };

    const handleStartSurvey = (interests: string) => {
        setAnswers(prev => ({ ...prev, interests }));
        setCurrentSurveyQuote(getRandomQuote());
        setView('survey');
    };

    const handleAnswer = (answer: string) => {
        const currentQuestionKey = surveyQuestions[surveyStep].key as keyof Omit<SurveyAnswers, 'interests'>;
        setAnswers(prev => ({ ...prev, [currentQuestionKey]: answer }));
    };

    const calculateScores = useCallback((finalAnswers: SurveyAnswers): ScoredStartupIdea[] => {
      // This is the fallback logic if AI generation fails.
      return allIdeas.map(idea => ({ ...idea, score: 0 })).sort(() => 0.5 - Math.random()).slice(0, 7);
    }, [allIdeas]);

    const handleNextSurveyStep = async () => {
        if (surveyStep < surveyQuestions.length - 1) {
            setSurveyStep(prev => prev + 1);
            setCurrentSurveyQuote(getRandomQuote());
        } else {
            setIsLoading(true);
            try {
                console.log("Generating personalized ideas using AI...");
                const generatedIdeas = await generateIdeasFromScratch(answers);
                
                if (generatedIdeas && generatedIdeas.length > 0) {
                    setMatchedIdeas(generatedIdeas);
                } else {
                    console.log("AI returned no ideas, falling back to random CSV ideas.");
                    setMatchedIdeas(calculateScores(answers));
                }
            } catch (error) {
                console.error("Failed to generate ideas from scratch, falling back to random CSV ideas.", error);
                setMatchedIdeas(calculateScores(answers));
            }
            setIsLoading(false);
            setView('results');
        }
    };

    const handleHelpSurveySubmit = async (data: HelpSurveyAnswers) => {
        setIsLoading(true);

        const summarizedTitle = await summarizeBusinessDescription(data.businessDescription);

        const ideaForRoadmap: StartupIdea = {
            idea: summarizedTitle,
            description: data.businessDescription,
            idealCustomer: data.customerProfile,
            problemSolved: data.biggestChallenge,
            trainingRequired: '', toolsNeeded: '', toolSuggestions: '', freeAppsPossible: '',
            aiVaHelp: '', remote: '', licenseInsurance: '', howMuchCanYouCharge: '',
            whereToFindCustomers: '', firstStep: ''
        };
        setSelectedIdea(ideaForRoadmap);

        try {
            const [startup, marketing] = await Promise.all([
                generateStrategyRoadmap(data),
                generateMarketingRoadmapForExistingBusiness(data)
            ]);
            setGeneratedRoadmaps({ startup, marketing });
        } catch (error) {
             console.error("Failed to generate help roadmaps", error);
             setGeneratedRoadmaps({
                startup: "<h2>Error</h2><p>Could not generate the strategy roadmap.</p>",
                marketing: "<h2>Error</h2><p>Could not generate the marketing roadmap.</p>"
             });
        }
        
        setIsLoading(false);
        setView('roadmap');
    };
    
    const handleBack = () => {
        if (view === 'interest' || view === 'help-survey') {
            setView('home');
        } else if (view === 'survey') {
            if (surveyStep > 0) {
                setSurveyStep(prev => prev - 1);
                setCurrentSurveyQuote(getRandomQuote());
            } else {
                setView('interest');
            }
        } else if (view === 'results') {
             setView('survey');
        } else if (view === 'roadmap') {
            if (appMode === 'idea-generation') {
                setView('results');
            } else {
                handleStartOver(); // For help flow, back goes to home.
            }
        }
    };

    const handleSelectIdea = (idea: StartupIdea) => {
        setSelectedIdea(idea);
        setGeneratedRoadmaps(null); // Clear any previous generated content
        setView('roadmap');
    };
    
    const handleStartOver = () => {
        setAnswers({ interests: '', timeCommitment: '', technicalFamiliarity: '', workStyle: '', investmentBudget: '' });
        setSurveyStep(0);
        setAppMode(null);
        setView('home');
        setSelectedIdea(null);
        setMatchedIdeas([]);
        setGeneratedRoadmaps(null);
    }
    
    const currentQuestion = surveyQuestions[surveyStep];
    const currentAnswerKey = currentQuestion?.key as keyof SurveyAnswers;

    const renderContent = () => {
        switch (view) {
            case 'home':
                return <HomeScreen onSetMode={handleSetMode} />;
            case 'interest':
                return <InterestScreen onStartSurvey={handleStartSurvey} onBack={handleBack} />;
            case 'help-survey':
                return <HelpSurveyScreen onSubmit={handleHelpSurveySubmit} onBack={handleBack} isLoading={isLoading} />;
            case 'survey':
                return <SurveyScreen
                    currentStep={surveyStep + 1}
                    totalSteps={surveyQuestions.length}
                    question={currentQuestion.question}
                    options={currentQuestion.options}
                    currentAnswer={answers[currentAnswerKey]}
                    onAnswer={handleAnswer}
                    onNext={handleNextSurveyStep}
                    onBack={handleBack}
                    quote={currentSurveyQuote}
                    isLoading={surveyStep === surveyQuestions.length - 1 && isLoading}
                />;
            case 'results':
                return <ResultsScreen ideas={matchedIdeas} onSelectIdea={handleSelectIdea} onBack={handleStartOver} />;
            case 'roadmap':
                if (selectedIdea) {
                    return <RoadmapScreen 
                        idea={selectedIdea} 
                        answers={answers} 
                        onBack={handleBack} 
                        initialRoadmaps={generatedRoadmaps}
                    />;
                }
                setView('home');
                return null;
            default:
                return <HomeScreen onSetMode={handleSetMode} />;
        }
    }

    return (
        <main className="bg-brand-background min-h-screen font-sans flex flex-col">
            <header className="w-full text-center p-4">
                <a href="https://businessadvantageai.ai" target="_blank" rel="noopener noreferrer" className="text-brand-text-blue hover:underline">
                    Created by Business Advantage AI
                </a>
            </header>
            <div className="flex-grow">
             {renderContent()}
            </div>
            <footer className="w-full text-center p-4 mt-auto">
            </footer>
        </main>
    );
};

export default App;