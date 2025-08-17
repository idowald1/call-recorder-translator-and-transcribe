
import React from 'react';
import { NavFunction, Screen } from '../types';
import ChevronRightIcon from '../components/icons/ChevronRightIcon';

interface SettingsScreenProps {
  onNavigate: NavFunction;
}

const SettingsItem: React.FC<{ title: string, subtitle: string, onClick: () => void }> = ({ title, subtitle, onClick }) => (
    <div onClick={onClick} className="flex justify-between items-center p-4 cursor-pointer bg-surface hover:bg-border transition-colors rounded-lg">
        <div>
            <p className="text-text-primary font-semibold">{title}</p>
            <p className="text-text-secondary text-sm">{subtitle}</p>
        </div>
        <ChevronRightIcon className="w-5 h-5 text-text-secondary" />
    </div>
)

const SettingsGroup: React.FC<{title: string, children: React.ReactNode}> = ({ title, children }) => (
    <div>
        <h2 className="text-text-secondary text-sm font-bold uppercase px-4 mb-2">{title}</h2>
        <div className="space-y-2">
            {children}
        </div>
    </div>
)

const SettingsScreen: React.FC<SettingsScreenProps> = ({ onNavigate }) => {
  return (
    <div className="flex flex-col h-full bg-background">
        <header className="p-4 pt-8 text-center">
            <h1 className="text-2xl font-bold">Settings</h1>
        </header>
        <div className="p-4 space-y-8 overflow-y-auto">
            <SettingsGroup title="General">
                <SettingsItem title="Appearance" subtitle="Change the look and feel" onClick={() => onNavigate(Screen.Appearance)} />
                <SettingsItem title="Notifications" subtitle="Customize notification settings" onClick={() => onNavigate(Screen.Notifications)} />
            </SettingsGroup>
            
            <SettingsGroup title="Recording">
                <SettingsItem title="Recording Preferences" subtitle="Choose your preferred recording settings" onClick={() => onNavigate(Screen.RecordingSettings)} />
                <SettingsItem title="Transcription Language" subtitle="Select the language for call transcription" onClick={() => onNavigate(Screen.LanguageSettings)} />
            </SettingsGroup>
            
            <SettingsGroup title="Data & Account">
                <SettingsItem title="API Key" subtitle="Manage your Gemini API key" onClick={() => onNavigate(Screen.ApiKeySettings)} />
                <SettingsItem title="Storage" subtitle="Manage your recordings" onClick={() => onNavigate(Screen.Storage)} />
                <SettingsItem title="Subscription" subtitle="Manage your plan" onClick={() => onNavigate(Screen.Subscription)} />
                <SettingsItem title="Help" subtitle="Find answers to your questions" onClick={() => onNavigate(Screen.Help)} />
            </SettingsGroup>
        </div>
    </div>
  );
};

export default SettingsScreen;