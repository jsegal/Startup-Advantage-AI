import React, { useState, useEffect } from 'react';

interface LoadingModalProps {
    isActive: boolean;
    text: string;
    quote?: { text: string; author: string };
    onMute: () => void;
    isMuted: boolean;
}

const LoadingModal: React.FC<LoadingModalProps> = ({ isActive, text, quote, onMute, isMuted }) => {
    const [progress, setProgress] = useState(0);

    useEffect(() => {
        let timer: number | undefined;
        if (isActive) {
            setProgress(0); // Reset progress when modal becomes active
            timer = window.setInterval(() => {
                setProgress((oldProgress) => {
                    if (oldProgress >= 95) {
                        clearInterval(timer);
                        return 95;
                    }
                    // Non-linear increment for a more "natural" feel
                    const diff = Math.random() * 10;
                    return Math.min(oldProgress + diff, 95);
                });
            }, 800);
        }

        return () => {
            if (timer) {
                clearInterval(timer);
            }
        };
    }, [isActive]);

    if (!isActive) {
        return null;
    }

    return (
        <div className="fixed inset-0 bg-black bg-opacity-80 flex flex-col items-center justify-center z-50 p-4">
            <div className="bg-brand-surface p-8 rounded-lg text-center max-w-2xl w-full shadow-2xl">
                {quote && (
                     <>
                        <p className="text-xl italic text-brand-text-blue mb-2">"{quote.text}"</p>
                        <p className="text-md text-brand-text-secondary mb-6">- {quote.author}</p>
                     </>
                )}

                <h2 className="text-2xl sm:text-3xl font-bold text-brand-text mb-6">{text}</h2>

                <div className="w-full bg-gray-200 rounded-full h-4 mb-2">
                    <div
                        className="bg-brand-secondary h-4 rounded-full transition-all duration-500 ease-linear"
                        style={{ width: `${progress}%` }}
                    ></div>
                </div>
                <p className="text-brand-text-secondary mb-4">{Math.round(progress)}% Complete</p>

                <div className="flex items-center justify-center space-x-2 mb-6">
                    <div className="w-4 h-4 rounded-full bg-brand-primary animate-pulse [animation-delay:-0.3s]"></div>
                    <div className="w-4 h-4 rounded-full bg-brand-primary animate-pulse [animation-delay:-0.15s]"></div>
                    <div className="w-4 h-4 rounded-full bg-brand-primary animate-pulse"></div>
                </div>

                <button
                    onClick={onMute}
                    className="px-4 py-2 bg-brand-text-secondary text-white rounded-md hover:bg-gray-600 transition"
                >
                    {isMuted ? 'Unmute' : 'Mute'}
                </button>
            </div>
        </div>
    );
};

export default LoadingModal;