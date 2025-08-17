
import React from 'react';
import { NavFunction, Screen, RecordingSettings } from '../../types';
import ArrowLeftIcon from '../../components/icons/ArrowLeftIcon';

interface RecordingSettingsScreenProps {
  onNavigate: NavFunction;
  settings: RecordingSettings;
  onSaveSettings: (settings: RecordingSettings) => void;
}

const ToggleSwitch: React.FC<{ enabled: boolean, setEnabled: (enabled: boolean) => void }> = ({ enabled, setEnabled }) => (
    <button
        onClick={() => setEnabled(!enabled)}
        className={`${enabled ? 'bg-primary-start' : 'bg-slate-500'} relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-background focus:ring-primary-start`}
    >
        <span className={`${enabled ? 'translate-x-6' : 'translate-x-1'} inline-block h-4 w-4 transform rounded-full bg-white transition-transform`} />
    </button>
);

const SettingsOption: React.FC<{ title: string; subtitle: string; enabled: boolean; onToggle: (enabled: boolean) => void; }> = ({ title, subtitle, enabled, onToggle }) => (
    <div className="bg-surface rounded-lg p-4">
        <div className="flex justify-between items-center">
            <h3 className="font-semibold text-text-primary">{title}</h3>
            <ToggleSwitch enabled={enabled} setEnabled={onToggle} />
        </div>
        <p className="text-text-secondary text-sm mt-1">{subtitle}</p>
    </div>
)

const RecordingSettingsScreen: React.FC<RecordingSettingsScreenProps> = ({ onNavigate, settings, onSaveSettings }) => {
  return (
    <div className="flex flex-col h-full bg-background">
        <header className="flex items-center p-4 bg-background sticky top-0 z-10">
            <button onClick={() => onNavigate(Screen.Settings)} className="p-2 -ml-2">
                <ArrowLeftIcon className="w-6 h-6" />
            </button>
            <h1 className="text-xl font-bold text-center flex-1">Recording Preferences</h1>
            <div className="w-6"></div>
        </header>
        <div className="p-4 space-y-4">
             <SettingsOption 
                title="Automatic Titling"
                subtitle="Generate a title for your recording automatically."
                enabled={settings.autoTitle}
                onToggle={(val) => onSaveSettings({...settings, autoTitle: val})}
            />
             <SettingsOption 
                title="Automatic Summarization"
                subtitle="Generate a summary and action items automatically."
                enabled={settings.autoSummary}
                onToggle={(val) => onSaveSettings({...settings, autoSummary: val})}
            />
            <div className="bg-surface rounded-lg p-4">
                <p className="font-semibold text-text-primary">Audio Quality</p>
                <p className="text-sm text-text-secondary">High (Opus Codec)</p>
            </div>
        </div>
    </div>
  );
};

export default RecordingSettingsScreen;