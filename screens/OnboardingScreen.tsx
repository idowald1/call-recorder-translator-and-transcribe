
import React, { useState } from 'react';
import { NavFunction, Screen } from '../types';
import MicrophoneIcon from '../components/icons/MicrophoneIcon';
import SparklesIcon from '../components/icons/SparklesIcon';

interface OnboardingScreenProps {
  onNavigate: NavFunction;
}

const OnboardingScreen: React.FC<OnboardingScreenProps> = ({ onNavigate }) => {
  const [step, setStep] = useState(0);

  const steps = [
    {
      icon: <MicrophoneIcon className="w-16 h-16 text-primary-text" />,
      title: "Welcome to Echo AI",
      description: "Capture your thoughts, meetings, and ideas with high-quality voice memos."
    },
    {
      icon: <SparklesIcon className="w-16 h-16 text-primary-text" />,
      title: "AI-Powered Insights",
      description: "Automatically transcribe, summarize, and title your recordings with the power of Gemini."
    }
  ];

  const currentStep = steps[step];

  const handleNext = () => {
    if (step < steps.length - 1) {
      setStep(s => s + 1);
    } else {
      localStorage.setItem('hasOnboarded', 'true');
      onNavigate(Screen.Home);
    }
  };

  return (
    <div className="flex flex-col h-full bg-background p-8 justify-between">
      <div className="flex-1 flex flex-col items-center justify-center">
        <div 
          className="w-48 h-48 rounded-full flex items-center justify-center mb-12 shadow-2xl"
          style={{background: 'var(--primary-gradient)'}}
        >
          {currentStep.icon}
        </div>
        <h1 className="text-3xl font-bold text-text-primary mb-4 text-center">{currentStep.title}</h1>
        <p className="text-text-secondary mb-8 min-h-[40px] text-center max-w-sm">
          {currentStep.description}
        </p>
      </div>

      <div className="w-full">
        <div className="flex justify-center space-x-2 mb-8">
            {steps.map((_, index) => (
                <div key={index} className={`w-2.5 h-2.5 rounded-full transition-colors ${index === step ? 'bg-text-primary' : 'bg-surface'}`}></div>
            ))}
        </div>
        <button 
          onClick={handleNext} 
          className="w-full text-primary-text font-bold py-4 px-4 rounded-full text-lg hover:opacity-90 transition-opacity"
          style={{background: 'var(--primary-gradient)'}}
        >
          {step < steps.length - 1 ? 'Next' : 'Get Started'}
        </button>
      </div>
    </div>
  );
};

export default OnboardingScreen;