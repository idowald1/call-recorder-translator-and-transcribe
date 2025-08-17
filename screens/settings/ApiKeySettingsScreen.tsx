
import React, { useState, useEffect } from 'react';
import { NavFunction, Screen } from '../../types';
import ArrowLeftIcon from '../../components/icons/ArrowLeftIcon';

// Custom hook for debouncing a value
function useDebounce(value: string, delay: number) {
  const [debouncedValue, setDebouncedValue] = useState(value);
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);
    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);
  return debouncedValue;
}


interface ApiKeySettingsScreenProps {
  onNavigate: NavFunction;
  apiKey: string | null;
  onSaveKey: (key: string) => void;
}

const ApiKeySettingsScreen: React.FC<ApiKeySettingsScreenProps> = ({ onNavigate, apiKey, onSaveKey }) => {
  const [currentKey, setCurrentKey] = useState(apiKey || '');
  const debouncedKey = useDebounce(currentKey, 500); // 500ms delay

  // Effect to save the debounced key
  useEffect(() => {
    // Only save if the debounced key is not empty and has actually changed from the prop
    if (debouncedKey.trim() && debouncedKey !== apiKey) {
      onSaveKey(debouncedKey);
    }
  }, [debouncedKey, apiKey, onSaveKey]);

  // Effect to update local state if the apiKey prop changes from above
  useEffect(() => {
    if (apiKey !== currentKey) {
        setCurrentKey(apiKey || '');
    }
  }, [apiKey]);


  return (
    <div className="flex flex-col h-full bg-background">
        <header className="flex items-center p-4 bg-background sticky top-0 z-10 border-b border-border">
            <button onClick={() => onNavigate(Screen.Settings)} className="p-2 -ml-2">
                <ArrowLeftIcon className="w-6 h-6 text-text-primary" />
            </button>
            <h1 className="text-xl font-bold text-center flex-1 text-text-primary">API Key Management</h1>
            <div className="w-6"></div>
        </header>
        <div className="p-4 space-y-4">
            <p className="text-sm text-text-secondary">
                Your Google Gemini API key is required for all AI features. Your key is stored in your browser's local storage.
            </p>
            <div>
                <label htmlFor="apiKey" className="block text-sm font-medium text-text-primary mb-2">
                    Gemini API Key
                </label>
                <input
                    type="password"
                    id="apiKey"
                    value={currentKey}
                    onChange={(e) => setCurrentKey(e.target.value)}
                    placeholder="Enter your API key here"
                    className="w-full bg-surface border border-border rounded-lg p-3 text-text-primary placeholder-text-secondary focus:outline-none focus:ring-2 focus:ring-primary-start"
                />
            </div>
            <p className="text-xs text-text-secondary text-center pt-2">
                Your API key is saved automatically.
            </p>
        </div>
    </div>
  );
};

export default ApiKeySettingsScreen;