
import React from 'react';
import { NavFunction, Screen, Theme } from '../../types';
import ArrowLeftIcon from '../../components/icons/ArrowLeftIcon';
import CheckIcon from '../../components/icons/CheckIcon';

interface AppearanceSettingsProps {
  onNavigate: NavFunction;
  theme: Theme;
  setTheme: (theme: Theme) => void;
}

const themes: { name: Theme; label: string; colors: string[] }[] = [
    { name: 'slate', label: 'Slate (Default)', colors: ['#0f172a', '#1e293b', '#3b82f6', '#8b5cf6'] },
    { name: 'mosaic', label: 'Mosaic', colors: ['#18181b', '#27272a', '#2dd4bf', '#fb923c'] },
    { name: 'indigo', label: 'Indigo', colors: ['#1e1b4b', '#312e81', '#818cf8', '#a78bfa'] },
];

const ThemeOption: React.FC<{
    label: string;
    colors: string[];
    isSelected: boolean;
    onSelect: () => void;
}> = ({ label, colors, isSelected, onSelect }) => (
    <button onClick={onSelect} className={`w-full text-left p-4 rounded-lg border-2 transition-colors ${isSelected ? 'border-primary-start' : 'border-border'}`}>
        <div className="flex justify-between items-center">
            <div>
                <p className="capitalize font-semibold text-text-primary">{label}</p>
                <div className="flex space-x-2 mt-2">
                    {colors.map((color, index) => (
                        <div key={index} className="w-6 h-6 rounded-full border border-black/10" style={{ backgroundColor: color }} />
                    ))}
                </div>
            </div>
            {isSelected && <CheckIcon className="w-6 h-6 text-primary-start" />}
        </div>
    </button>
);


const AppearanceSettings: React.FC<AppearanceSettingsProps> = ({ onNavigate, theme, setTheme }) => {
  return (
    <div className="flex flex-col h-full bg-background">
        <header className="flex items-center p-4 bg-background">
            <button onClick={() => onNavigate(Screen.Settings)} className="p-2 -ml-2">
                <ArrowLeftIcon className="w-6 h-6" />
            </button>
            <h1 className="text-xl font-bold text-center flex-1">Appearance</h1>
            <div className="w-6"></div>
        </header>
        <div className="p-4 space-y-4">
           {themes.map(t => (
             <ThemeOption 
                key={t.name}
                label={t.label}
                colors={t.colors}
                isSelected={theme === t.name}
                onSelect={() => setTheme(t.name)}
             />
           ))}
        </div>
    </div>
  );
};

export default AppearanceSettings;