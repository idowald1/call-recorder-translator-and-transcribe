
import React, { useState } from 'react';
import { NavFunction, Screen } from '../../types';
import ArrowLeftIcon from '../../components/icons/ArrowLeftIcon';

interface NotificationsSettingsProps {
  onNavigate: NavFunction;
}

const ToggleSwitch: React.FC<{ enabled: boolean, setEnabled: (enabled: boolean) => void }> = ({ enabled, setEnabled }) => (
    <button
        onClick={() => setEnabled(!enabled)}
        className={`${enabled ? 'bg-primary-start' : 'bg-slate-500'} relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-background focus:ring-primary-start`}
    >
        <span className={`${enabled ? 'translate-x-6' : 'translate-x-1'} inline-block h-4 w-4 transform rounded-full bg-white transition-transform`} />
    </button>
);

const NotificationItem: React.FC<{ title: string; subtitle: string; enabled: boolean; setEnabled: (enabled: boolean) => void; }> = ({ title, subtitle, enabled, setEnabled }) => (
    <div className="bg-surface rounded-lg p-4">
        <div className="flex justify-between items-center">
            <h3 className="font-semibold text-text-primary">{title}</h3>
            <ToggleSwitch enabled={enabled} setEnabled={setEnabled} />
        </div>
        <p className="text-text-secondary text-sm mt-1">{subtitle}</p>
    </div>
)

const NotificationsSettings: React.FC<NotificationsSettingsProps> = ({ onNavigate }) => {
    const [transcriptionAlerts, setTranscriptionAlerts] = useState(true);
    const [summaryAlerts, setSummaryAlerts] = useState(true);
    const [appUpdates, setAppUpdates] = useState(true);

  return (
    <div className="flex flex-col h-full bg-background">
        <header className="flex items-center p-4 bg-background sticky top-0 z-10">
            <button onClick={() => onNavigate(Screen.Settings)} className="p-2 -ml-2">
                <ArrowLeftIcon className="w-6 h-6" />
            </button>
            <h1 className="text-xl font-bold text-center flex-1">Notifications</h1>
            <div className="w-6"></div>
        </header>

        <div className="p-4 space-y-6">
            <div>
                <h2 className="text-lg font-bold mb-2 text-text-primary">AI Features</h2>
                <div className="space-y-2">
                    <NotificationItem title="Transcription Complete" subtitle="Notify when transcription is ready" enabled={transcriptionAlerts} setEnabled={setTranscriptionAlerts}/>
                    <NotificationItem title="Summary Ready" subtitle="Notify when AI summary is generated" enabled={summaryAlerts} setEnabled={setSummaryAlerts}/>
                </div>
            </div>
            <div>
                <h2 className="text-lg font-bold mb-2 text-text-primary">General</h2>
                 <div className="space-y-2">
                    <NotificationItem title="App Updates" subtitle="Alerts about new features and updates" enabled={appUpdates} setEnabled={setAppUpdates}/>
                </div>
            </div>
        </div>
    </div>
  );
};

export default NotificationsSettings;