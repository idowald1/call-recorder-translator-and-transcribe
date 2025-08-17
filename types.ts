
export enum Screen {
  Onboarding = 'Onboarding',
  Home = 'Home',
  RecordingDetails = 'RecordingDetails',
  Recorder = 'Recorder',
  Settings = 'Settings',
  Notifications = 'Notifications',
  Storage = 'Storage',
  Subscription = 'Subscription',
  Help = 'Help',
  RecordingSettings = 'RecordingSettings',
  LanguageSettings = 'LanguageSettings',
  ApiKeySettings = 'ApiKeySettings',
  Appearance = 'Appearance',
  CallHistory = 'CallHistory',
  CallInProgress = 'CallInProgress',
}

export interface ActionItem {
  text: string;
}

export interface CallInsights {
    summary: string;
    actionItems: ActionItem[];
}

export interface LanguageSegment {
  text: string;
  language: string;
}

export interface Recording {
  id: string;
  created_at: string;
  title: string;
  transcript: string;
  timestamp: number;
  duration: number; // in seconds
  size: number; // in MB
  insights?: CallInsights;
  tags: string[];
  audioBase64: string;
  mimeType: string;
  isFavorited: boolean;
}

export interface RecordingSettings {
  autoTitle: boolean;
  autoSummary: boolean;
}

export interface NavFunction {
  (screen: Screen, params?: any): void;
}

export type Theme = 'slate' | 'mosaic' | 'indigo';

export interface Contact {
  id: string;
  name: string;
  avatar_url: string;
  phone_type: string;
  location: string;
}

export interface TranscriptEntry {
  speaker: string;
  text: string;
}

export interface CallRecording {
  id: string;
  created_at: string;
  contact_name: string;
  contact_avatar_url: string;
  timestamp: number;
  duration: number;
  size: number;
  transcript: TranscriptEntry[];
}