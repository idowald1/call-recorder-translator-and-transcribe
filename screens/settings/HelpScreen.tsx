
import React from 'react';
import { NavFunction, Screen } from '../../types';
import ArrowLeftIcon from '../../components/icons/ArrowLeftIcon';
import QuestionIcon from '../../components/icons/QuestionIcon';
import SearchIcon from '../../components/icons/SearchIcon';

interface HelpScreenProps {
  onNavigate: NavFunction;
}

const HelpCategory: React.FC<{ title: string, children: React.ReactNode }> = ({ title, children }) => (
    <div className="mb-8">
        <h2 className="text-xl font-bold mb-4 text-text-primary">{title}</h2>
        <div className="grid grid-cols-2 gap-4">
            {children}
        </div>
    </div>
);

const HelpItem: React.FC<{ text: string }> = ({ text }) => (
    <div className="bg-surface rounded-lg p-4 flex flex-col items-start justify-between h-28 shadow-md hover:bg-border transition-colors cursor-pointer">
        <QuestionIcon className="w-6 h-6 text-text-secondary"/>
        <p className="text-text-primary font-medium">{text}</p>
    </div>
);

const HelpScreen: React.FC<HelpScreenProps> = ({ onNavigate }) => {
  return (
    <div className="flex flex-col h-full bg-background">
        <header className="flex items-center p-4 bg-background sticky top-0 z-10">
            <button onClick={() => onNavigate(Screen.Settings)} className="p-2 -ml-2">
                <ArrowLeftIcon className="w-6 h-6 text-text-primary" />
            </button>
            <h1 className="text-xl font-bold text-center flex-1 text-text-primary">Help Center</h1>
            <div className="w-6"></div>
        </header>

        <div className="p-4 overflow-y-auto">
             <div className="relative mb-8">
                <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-text-secondary" />
                <input
                type="text"
                placeholder="Search for help..."
                className="w-full bg-surface border border-border rounded-full py-3 pl-11 pr-4 placeholder-text-secondary text-text-primary focus:outline-none focus:ring-2 focus:ring-primary-start"
                />
            </div>

            <HelpCategory title="Getting Started">
                <HelpItem text="How to record a memo" />
                <HelpItem text="Understanding the summary" />
                <HelpItem text="How to tag recordings" />
                 <HelpItem text="Favoriting a memo" />
            </HelpCategory>

             <HelpCategory title="Troubleshooting">
                <HelpItem text="Recording issues" />
                <HelpItem text="Transcription errors" />
                <HelpItem text="AI features not working" />
                <HelpItem text="Playback problems" />
            </HelpCategory>

             <HelpCategory title="Account">
                <HelpItem text="Managing your subscription" />
                <HelpItem text="Privacy policy" />
            </HelpCategory>
        </div>
    </div>
  );
};

export default HelpScreen;