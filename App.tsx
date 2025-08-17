
import React, { useState, useCallback, useRef, RefObject, useEffect } from 'react';
import { TransitionGroup, CSSTransition } from 'react-transition-group';
import { Screen, NavFunction, Recording, RecordingSettings, Theme } from './types';
import { initializeAi } from './services/geminiService';

import BottomNav from './components/BottomNav';
import OnboardingScreen from './screens/OnboardingScreen';
import HomeScreen from './screens/HomeScreen';
import RecordingDetailsScreen from './screens/RecordingDetailsScreen';
import RecorderScreen from './screens/RecorderScreen';
import SettingsScreen from './screens/SettingsScreen';
import NotificationsSettings from './screens/settings/NotificationsSettings';
import StorageSettings from './screens/settings/StorageSettings';
import SubscriptionScreen from './screens/settings/SubscriptionScreen';
import HelpScreen from './screens/settings/HelpScreen';
import RecordingSettingsScreen from './screens/settings/RecordingSettingsScreen';
import LanguageSettingsScreen from './screens/settings/LanguageSettingsScreen';
import ApiKeySettingsScreen from './screens/settings/ApiKeySettingsScreen';
import AppearanceSettings from './screens/settings/AppearanceSettings';


const DEFAULT_RECORDING_SETTINGS: RecordingSettings = {
    autoTitle: true,
    autoSummary: true,
};

export default function App() {
  const [isInitialized, setIsInitialized] = useState(false);
  const [currentScreen, setCurrentScreen] = useState<Screen>(Screen.Home);
  const [screenParams, setScreenParams] = useState<any>({});
  const [recordings, setRecordings] = useState<Recording[]>([]);
  const [recordingSettings, setRecordingSettings] = useState<RecordingSettings>(DEFAULT_RECORDING_SETTINGS);
  const [apiKey, setApiKey] = useState<string | null>(null);
  const [theme, setTheme] = useState<Theme>('slate');
  const nodeRefs = useRef<Record<string, RefObject<HTMLDivElement>>>({});
  const [isLoadingData, setIsLoadingData] = useState(true);

  // App Initialization
  useEffect(() => {
    // Load Recordings Meta
    const storedRecordingsRaw = localStorage.getItem('recordings');
    const storedRecordingsMeta = storedRecordingsRaw ? JSON.parse(storedRecordingsRaw) : [];
    
    // Load full recordings with audio data
    const fullRecordings = storedRecordingsMeta.map((meta: Omit<Recording, 'audioBase64'>) => {
      const audioBase64 = localStorage.getItem(`audio_${meta.id}`) || '';
      return { ...meta, audioBase64 };
    });
    setRecordings(fullRecordings.sort((a: Recording, b: Recording) => b.timestamp - a.timestamp));
    
    // Load Recording Settings
    const storedSettingsRaw = localStorage.getItem('recordingSettings');
    if (storedSettingsRaw) {
        setRecordingSettings(JSON.parse(storedSettingsRaw));
    }
    
    // Load API Key and initialize AI
    const storedApiKey = localStorage.getItem('geminiApiKey');
    if (storedApiKey) {
      setApiKey(storedApiKey);
      initializeAi(storedApiKey);
    }

    // Load Theme
    const storedTheme = localStorage.getItem('appTheme') as Theme | null;
    if (storedTheme) {
      setTheme(storedTheme);
    }

    setIsLoadingData(false);

    const hasOnboarded = localStorage.getItem('hasOnboarded') === 'true';
    if (!hasOnboarded && !storedApiKey) {
      setCurrentScreen(Screen.Onboarding);
    } else {
      setCurrentScreen(Screen.Home);
    }
    
    setIsInitialized(true);
  }, []);
  
  // Theme application effect
  useEffect(() => {
    document.documentElement.classList.remove('theme-mosaic', 'theme-indigo');
    if (theme !== 'slate') {
        document.documentElement.classList.add(`theme-${theme}`);
    }
    localStorage.setItem('appTheme', theme);
  }, [theme]);


  const navigate: NavFunction = useCallback((screen, params = {}) => {
    setCurrentScreen(screen);
    setScreenParams(params);
  }, []);

  const addRecording = async (newRecordingData: Omit<Recording, 'id' | 'created_at'>) => {
    const newRecording: Recording = {
        ...newRecordingData,
        id: crypto.randomUUID(),
        created_at: new Date().toISOString(),
    };
    
    try {
      if (newRecording.audioBase64) {
        localStorage.setItem(`audio_${newRecording.id}`, newRecording.audioBase64);
      }
    } catch (e) {
      if (e instanceof DOMException && (e.name === 'QuotaExceededError' || e.name === 'NS_ERROR_DOM_QUOTA_REACHED')) {
        alert('Storage limit reached. Audio for this recording could not be saved. Please free up space in Settings > Storage.');
        newRecording.audioBase64 = ''; // Clear audio data from the object to be stored in state
      } else {
        console.error("Failed to save audio data:", e);
        throw e;
      }
    }

    const { audioBase64: _a, ...meta } = newRecording;

    const currentMeta = recordings.map(r => {
        const { audioBase64: _b, ...rest } = r;
        return rest;
    });

    const updatedMeta = [meta, ...currentMeta];
    localStorage.setItem('recordings', JSON.stringify(updatedMeta.sort((a,b) => b.timestamp - a.timestamp)));

    const updatedRecordings = [newRecording, ...recordings].sort((a, b) => b.timestamp - a.timestamp);
    setRecordings(updatedRecordings);
    
    return newRecording;
  };
  
  const updateRecording = async (updatedRecording: Recording) => {
    const updatedRecordings = recordings.map(rec => rec.id === updatedRecording.id ? updatedRecording : rec);
    setRecordings(updatedRecordings.sort((a, b) => b.timestamp - a.timestamp));

    const updatedMeta = updatedRecordings.map(r => {
        const { audioBase64, ...meta } = r;
        return meta;
    });
    localStorage.setItem('recordings', JSON.stringify(updatedMeta));
  };

  const deleteMultipleRecordings = async (recordingIds: string[]) => {
    const updatedRecordings = recordings.filter(rec => !recordingIds.includes(rec.id));
    setRecordings(updatedRecordings); // They are already sorted

    const updatedMeta = updatedRecordings.map(r => {
        const { audioBase64, ...meta } = r;
        return meta;
    });
    localStorage.setItem('recordings', JSON.stringify(updatedMeta));

    recordingIds.forEach(id => {
        localStorage.removeItem(`audio_${id}`);
    });

    if (currentScreen === Screen.RecordingDetails && recordingIds.includes(screenParams.recordingId)) {
        navigate(Screen.Home);
    }
  };
  
  const handleSaveRecordingSettings = (newSettings: RecordingSettings) => {
    setRecordingSettings(newSettings);
    localStorage.setItem('recordingSettings', JSON.stringify(newSettings));
  };

  const handleSaveApiKey = (key: string) => {
    setApiKey(key);
    localStorage.setItem('geminiApiKey', key);
    initializeAi(key);
  };

  if (!isInitialized || isLoadingData) {
      return <div className="w-full h-dvh flex items-center justify-center bg-background text-text-primary">Loading...</div>;
  }

  // Create ref for the current screen if it doesn't exist
  if (!nodeRefs.current[currentScreen]) {
    nodeRefs.current[currentScreen] = React.createRef<HTMLDivElement>();
  }

  const renderScreen = () => {
    switch (currentScreen) {
      case Screen.Onboarding:
        return <OnboardingScreen onNavigate={navigate} />;
      case Screen.Recorder:
        return <RecorderScreen onNavigate={navigate} addRecording={addRecording} recordingSettings={recordingSettings} theme={theme} />;
      case Screen.Home:
        return <HomeScreen onNavigate={navigate} recordings={recordings} theme={theme} />;
      case Screen.RecordingDetails:
        const recording = recordings.find(r => r.id === screenParams.recordingId);
        return recording ? <RecordingDetailsScreen onNavigate={navigate} recording={recording} onUpdate={updateRecording} onDelete={(id) => deleteMultipleRecordings([id])} /> : <div className="p-4 text-text-primary">Recording not found</div>;
      case Screen.Settings:
        return <SettingsScreen onNavigate={navigate} />;
      case Screen.Notifications:
        return <NotificationsSettings onNavigate={navigate} />;
      case Screen.Storage:
        return <StorageSettings onNavigate={navigate} recordings={recordings} onDeleteMultiple={deleteMultipleRecordings} />;
      case Screen.Subscription:
        return <SubscriptionScreen onNavigate={navigate} />;
      case Screen.Help:
        return <HelpScreen onNavigate={navigate} />;
      case Screen.Appearance:
          return <AppearanceSettings onNavigate={navigate} theme={theme} setTheme={setTheme} />;
      case Screen.RecordingSettings:
          return <RecordingSettingsScreen onNavigate={navigate} settings={recordingSettings} onSaveSettings={handleSaveRecordingSettings} />;
      case Screen.LanguageSettings:
          return <LanguageSettingsScreen onNavigate={navigate} />;
      case Screen.ApiKeySettings:
          return <ApiKeySettingsScreen onNavigate={navigate} apiKey={apiKey} onSaveKey={handleSaveApiKey} />;
      default:
        return <HomeScreen onNavigate={navigate} recordings={recordings} theme={theme} />;
    }
  };

  const showBottomNav = [Screen.Home, Screen.Recorder, Screen.Settings].includes(currentScreen);

  return (
    <div className="w-full max-w-md mx-auto h-dvh bg-background text-text-primary font-sans flex flex-col">
       <div className="flex-1 relative overflow-hidden">
        <TransitionGroup component={null}>
          <CSSTransition
            key={currentScreen}
            nodeRef={nodeRefs.current[currentScreen]}
            timeout={300}
            classNames="page-transition"
            unmountOnExit
          >
            <div ref={nodeRefs.current[currentScreen]} className="absolute top-0 left-0 w-full h-full bg-background overflow-y-auto">
              {renderScreen()}
            </div>
          </CSSTransition>
        </TransitionGroup>
       </div>
       {showBottomNav && <BottomNav activeScreen={currentScreen} onNavigate={navigate} />}
    </div>
  );
}
