
import React from 'react';
import { NavFunction, Screen } from '../../types';
import ArrowLeftIcon from '../../components/icons/ArrowLeftIcon';
import CheckIcon from '../../components/icons/CheckIcon';

interface LanguageSettingsScreenProps {
  onNavigate: NavFunction;
}

const LanguageSettingsScreen: React.FC<LanguageSettingsScreenProps> = ({ onNavigate }) => {
  const languages = ['English', 'Spanish', 'French', 'German', 'Japanese', 'Chinese', 'Hausa', 'Igbo', 'Yoruba', 'Lingala', 'Swahili'].sort();
  const currentLanguage = 'English';

  return (
    <div className="flex flex-col h-full bg-background">
        <header className="flex items-center p-4 bg-background sticky top-0 z-10">
            <button onClick={() => onNavigate(Screen.Settings)} className="p-2 -ml-2">
                <ArrowLeftIcon className="w-6 h-6" />
            </button>
            <h1 className="text-xl font-bold text-center flex-1">Transcription Language</h1>
            <div className="w-6"></div>
        </header>
        <div className="p-4">
            <p className="text-sm text-text-secondary mb-4">Select the primary language spoken in your memos for the most accurate transcription.</p>
            <div className="space-y-2">
                {languages.map(lang => (
                    <div key={lang} className={`bg-surface rounded-lg p-4 flex justify-between items-center cursor-pointer transition-all ${currentLanguage === lang ? 'ring-2 ring-primary-start' : 'hover:bg-border'}`}>
                        <span className={`font-semibold ${currentLanguage === lang ? 'text-text-primary' : 'text-text-secondary'}`}>{lang}</span>
                        {currentLanguage === lang && (
                             <CheckIcon className="w-6 h-6 text-primary-start" />
                        )}
                    </div>
                ))}
            </div>
        </div>
    </div>
  );
};

export default LanguageSettingsScreen;
