import React, { useState, useEffect, useRef } from 'react';
import { generatePersonalizedRoadmap, generateMarketingRoadmap } from '../services/geminiService';
import type { StartupIdea, SurveyAnswers, RoadmapTab } from '../types';
import { quotes } from '../quotes';
import ClipboardIcon from './icons/ClipboardIcon';
import CheckIcon from './icons/CheckIcon';
import ChevronLeftIcon from './icons/ChevronLeftIcon';
import AiToolsScreen from './AiToolsScreen';
import LoadingModal from './LoadingModal';
import UploadIcon from './icons/UploadIcon';

declare const html2pdf: any;

interface RoadmapScreenProps {
  idea: StartupIdea;
  answers: SurveyAnswers;
  onBack: () => void;
  initialRoadmaps?: { startup: string; marketing: string } | null;
}

const RoadmapScreen: React.FC<RoadmapScreenProps> = ({ idea, answers, onBack, initialRoadmaps }) => {
  const [startupRoadmap, setStartupRoadmap] = useState(initialRoadmaps?.startup || '');
  const [marketingRoadmap, setMarketingRoadmap] = useState(initialRoadmaps?.marketing || '');
  const [isLoadingStartup, setIsLoadingStartup] = useState(!initialRoadmaps);
  const [isLoadingMarketing, setIsLoadingMarketing] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  const [isDownloadingPdf, setIsDownloadingPdf] = useState(false);
  const [loadingQuote, setLoadingQuote] = useState(quotes[0]);
  const [activeTab, setActiveTab] = useState<RoadmapTab>('startup');
  const contentRef = useRef<HTMLDivElement>(null);
  const reportRef = useRef<HTMLDivElement>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const fadeOutIntervalRef = useRef<number | null>(null);
  const [isMuted, setIsMuted] = useState(false);

  const inactiveTabColorClasses: { [key in RoadmapTab]: string } = {
    startup: 'bg-brand-beige',
    marketing: 'bg-brand-tab-2',
    tools: 'bg-brand-tab-3',
  };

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
    if (initialRoadmaps) {
        return; // Data is already provided, no need to fetch.
    }
    
    setLoadingQuote(quotes[Math.floor(Math.random() * quotes.length)]);
    const fetchStartupRoadmap = async () => {
      setIsLoadingStartup(true);
      const personalizedContent = await generatePersonalizedRoadmap(idea, answers);
      setStartupRoadmap(personalizedContent);
      setIsLoadingStartup(false);
    };

    fetchStartupRoadmap();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idea, answers, initialRoadmaps]);
  
  const isLoading = isLoadingStartup || isLoadingMarketing;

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

    if (isLoadingStartup || isLoadingMarketing) {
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
  }, [isLoadingStartup, isLoadingMarketing, isMuted]);

  const handleTabChange = async (tab: RoadmapTab) => {
    setActiveTab(tab);
    if (tab === 'marketing' && !marketingRoadmap && !initialRoadmaps) {
      setLoadingQuote(quotes[Math.floor(Math.random() * quotes.length)]);
      setIsLoadingMarketing(true);
      const marketingContent = await generateMarketingRoadmap(idea, answers);
      setMarketingRoadmap(marketingContent);
      setIsLoadingMarketing(false);
    }
  };

  const handleCopy = () => {
    if (contentRef.current) {
      const textToCopy = contentRef.current.innerText;
      navigator.clipboard.writeText(textToCopy).then(() => {
        setIsCopied(true);
        setTimeout(() => setIsCopied(false), 2000);
      });
    }
  };
  
  const handleDownloadPdf = async () => {
    if (!reportRef.current || isDownloadingPdf) return;
    setIsDownloadingPdf(true);

    const ideaTitle = idea.idea.replace(/[^a-z0-9]/gi, '_').toLowerCase();
    const filename = `startup_roadmap_${ideaTitle}.pdf`;
    
    const sourceElement = reportRef.current;
    
    // 1. Clone the element to work on a non-DOM copy
    const clonedElement = sourceElement.cloneNode(true) as HTMLElement;

    // 2. Remove interactive elements that shouldn't be in the PDF
    const buttons = clonedElement.querySelector('.pdf-ignore');
    if (buttons) {
        buttons.remove();
    }
    
    // 3. Recursively capture all computed styles and apply them inline
    // This is the key to preserving the styling from TailwindCSS
    const applyStylesRecursive = (element: Element) => {
        if (element instanceof HTMLElement) {
            const computedStyle = window.getComputedStyle(element);
            let styleString = "";
            for (let i = 0; i < computedStyle.length; i++) {
                const propName = computedStyle[i];
                const propValue = computedStyle.getPropertyValue(propName);
                const propPriority = computedStyle.getPropertyPriority(propName);
                styleString += `${propName}: ${propValue} ${propPriority ? '!' + propPriority : ''}; `;
            }
            element.style.cssText = styleString;
        }
        
        for (const child of Array.from(element.children)) {
            applyStylesRecursive(child);
        }
    };
    
    applyStylesRecursive(clonedElement);

    // 4. Set fixed dimensions on the clone to ensure consistent rendering
    clonedElement.style.width = `${sourceElement.offsetWidth}px`;
    clonedElement.style.position = 'absolute';
    clonedElement.style.top = '-9999px';
    clonedElement.style.left = '-9999px';
    
    // 5. Temporarily append to the body for the PDF generator to render it
    document.body.appendChild(clonedElement);

    const options = {
        margin: 0.5,
        filename: filename,
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2, useCORS: true, logging: false },
        jsPDF: { unit: 'in', format: 'letter', orientation: 'portrait' }
    };

    try {
        await html2pdf().from(clonedElement).set(options).save();
    } catch (err) {
        console.error("Error generating PDF:", err);
    } finally {
        // 6. Clean up by removing the temporary element and resetting state
        document.body.removeChild(clonedElement);
        setIsDownloadingPdf(false);
    }
  };


  const loadingText = isLoadingStartup ? (initialRoadmaps ? "Generating your custom growth plan..." : "Generating your personalized AI roadmap...") : "Generating your marketing & lead gen plan...";

  const tabs: { id: RoadmapTab, label: string }[] = [
      { id: 'startup', label: initialRoadmaps ? 'Strategy Roadmap' : 'Startup Roadmap' },
      { id: 'marketing', label: 'Marketing & Lead Gen' },
      { id: 'tools', label: 'Best AI Tools' }
  ];

  return (
    <>
      <LoadingModal
        isActive={isLoading}
        quote={loadingQuote}
        text={loadingText}
        onMute={() => setIsMuted(!isMuted)}
        isMuted={isMuted}
      />
      <div className={`flex flex-col items-center p-4 sm:p-6 lg:p-8 ${isLoading ? 'blur-sm' : ''}`}>
        <div className="w-full max-w-5xl">
          <button
            onClick={onBack}
            className="inline-flex items-center mb-6 text-brand-text-blue hover:text-brand-text transition"
          >
            <ChevronLeftIcon className="w-5 h-5 mr-2" />
            {initialRoadmaps ? 'Back to Home' : 'Back to Ideas'}
          </button>

          <div className="flex">
              {tabs.map(tab => (
                  <button
                      key={tab.id}
                      onClick={() => handleTabChange(tab.id)}
                      className={`px-4 sm:px-6 py-3 text-base transition-colors duration-200 focus:outline-none rounded-t-lg ${
                          activeTab === tab.id
                          ? 'bg-white text-black font-semibold'
                          : `${inactiveTabColorClasses[tab.id]} text-black font-medium hover:brightness-110`
                      }`}
                  >
                      {tab.label}
                  </button>
              ))}
          </div>

          <div className="bg-white text-brand-report-text p-6 sm:p-8 rounded-b-lg shadow-2xl" ref={reportRef}>
            <div className="text-center mb-8">
                <h1 className="text-3xl sm:text-4xl font-bold text-brand-report-heading mb-2">My Business Advantage Roadmap</h1>
                <p className="text-24pt text-brand-report-text font-semibold">{idea.idea}</p>
            </div>
              <div ref={contentRef}>
                {activeTab === 'tools' ? (
                  <AiToolsScreen />
                ) : (
                  <div 
                    className="prose prose-lg max-w-none text-brand-report-text
                            prose-h2:font-semibold prose-h2:text-brand-report-heading
                            prose-p:mb-6
                            prose-strong:text-brand-report-text
                            prose-a:text-brand-primary hover:prose-a:underline
                            prose-li:marker:text-brand-report-text prose-li:my-2"
                  >
                    {activeTab === 'startup' && <div dangerouslySetInnerHTML={{ __html: startupRoadmap }} />}
                    {activeTab === 'marketing' && <div dangerouslySetInnerHTML={{ __html: marketingRoadmap }} />}
                  </div>
                )}
              </div>
            
            <div className="mt-10 border-t border-gray-300 pt-6 flex flex-col sm:flex-row gap-4 pdf-ignore">
                <button
                  onClick={handleCopy}
                  disabled={isCopied}
                  className="w-full sm:w-auto flex-1 inline-flex items-center justify-center px-6 py-4 border border-transparent text-lg font-medium rounded-md shadow-sm text-white bg-brand-secondary hover:bg-green-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-brand-report-bg focus:ring-brand-secondary transition disabled:bg-green-400"
                >
                  {isCopied ? <CheckIcon className="w-5 h-5 mr-2" /> : <ClipboardIcon className="w-5 h-5 mr-2" />}
                  {isCopied ? 'Copied!' : 'Copy Report'}
                </button>
                 <button
                  onClick={handleDownloadPdf}
                  disabled={isDownloadingPdf}
                  className="w-full sm:w-auto flex-1 inline-flex items-center justify-center px-6 py-4 border border-transparent text-lg font-medium rounded-md shadow-sm text-white bg-brand-primary hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-brand-report-bg focus:ring-brand-primary transition disabled:bg-indigo-400"
                >
                  {isDownloadingPdf ? (
                    <>
                      <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Downloading...
                    </>
                  ) : (
                    <>
                      <UploadIcon className="w-5 h-5 mr-2" />
                      Download as PDF
                    </>
                  )}
                </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default RoadmapScreen;