import React, { useState, useRef, useEffect, useCallback } from 'react';
import { NavFunction, Screen, Recording, RecordingSettings, LanguageSegment, Theme } from '../types';
import { getInsights, generateTitle, transcribeAudio, isAiAvailable, analyzeTranscriptForLanguages } from '../services/geminiService';
import MicrophoneIcon from '../components/icons/MicrophoneIcon';
import CloseIcon from '../components/icons/CloseIcon';
import StopIcon from '../components/icons/StopIcon';
import SoundWaveIcon from '../components/icons/SoundWaveIcon';
import TrashIcon from '../components/icons/TrashIcon';
import AudioVisualizer from '../components/AudioVisualizer';

interface RecorderScreenProps {
  onNavigate: NavFunction;
  addRecording: (recording: Omit<Recording, 'id' | 'created_at'>) => Promise<Recording>;
  recordingSettings: RecordingSettings;
  theme: Theme;
}

const languageColorCache: { [key: string]: string } = {};
const colorPalette = [
  '#3b82f6', // blue-500
  '#22c55e', // green-500
  '#eab308', // yellow-500
  '#f97316', // orange-500
  '#8b5cf6', // violet-500
  '#f43f5e', // rose-500
  '#14b8a6', // teal-500
];
let colorIndex = 0;

const getLanguageColor = (language: string): string => {
    if (!languageColorCache[language]) {
        languageColorCache[language] = colorPalette[colorIndex % colorPalette.length];
        colorIndex++;
    }
    return languageColorCache[language];
};


type Status = 'idle' | 'recording' | 'processing' | 'review' | 'error';
type ProcessingStep = 'transcribing' | 'analyzing' | 'titling' | 'summarizing' | null;

type RecordingData = {
  base64Audio: string;
  transcript: string;
  duration: number;
  audioBlob: Blob;
  mimeType: string;
};

const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60).toString().padStart(2, '0');
    const s = Math.floor(seconds % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
}

const RecorderScreen: React.FC<RecorderScreenProps> = ({ onNavigate, addRecording, recordingSettings, theme }) => {
  const [status, setStatus] = useState<Status>('idle');
  const [processingStep, setProcessingStep] = useState<ProcessingStep>(null);
  const [error, setError] = useState<string | null>(null);
  const [duration, setDuration] = useState(0);
  const [stream, setStream] = useState<MediaStream | null>(null);

  const [recordingData, setRecordingData] = useState<RecordingData | null>(null);
  const [analysisResult, setAnalysisResult] = useState<{ segments: LanguageSegment[] } | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);
  const isDiscardedRef = useRef(false);
  
  const mimeType = 'audio/webm;codecs=opus';

  const resetState = useCallback(() => {
    setStatus('idle');
    setProcessingStep(null);
    setError(null);
    setDuration(0);
    setRecordingData(null);
    setAnalysisResult(null);
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      mediaRecorderRef.current.stop();
    }
    mediaRecorderRef.current = null;
    audioChunksRef.current = [];
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = null;
  }, []);

  const handleStartRecording = async () => {
    if (!isAiAvailable()) {
      setError("Please set your Gemini API key in Settings to use AI features.");
      setStatus('error');
      return;
    }
    
    resetState();
    isDiscardedRef.current = false;
    setStatus('recording');

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      setStream(stream);
      mediaRecorderRef.current = new MediaRecorder(stream, { mimeType });
      
      mediaRecorderRef.current.ondataavailable = (event) => {
        if (event.data.size > 0) {
            audioChunksRef.current.push(event.data);
        }
      };
      
      mediaRecorderRef.current.onstop = () => {
         stream.getTracks().forEach(track => track.stop()); // Clean up media stream
         setStream(null);
         if (isDiscardedRef.current) {
             return;
         }
         const audioBlob = new Blob(audioChunksRef.current, { type: mimeType });
         processInitial(audioBlob);
      };
      
      mediaRecorderRef.current.start();
      
      timerRef.current = window.setInterval(() => {
        setDuration(d => d + 1);
      }, 1000);

    } catch (err) {
      console.error("Error starting recording:", err);
      setError("Could not start recording. Please ensure microphone permissions are granted.");
      setStatus('error');
    }
  };

  const handleStopRecording = () => {
    setStatus('processing');
    if (mediaRecorderRef.current) {
        mediaRecorderRef.current.stop();
    }
    if (timerRef.current) clearInterval(timerRef.current);
  };
  
  const handleDiscard = () => {
    isDiscardedRef.current = true;
    resetState();
    onNavigate(Screen.Home);
  };

  const processInitial = async (audioBlob: Blob) => {
    if (audioBlob.size === 0) {
        setError("No audio was recorded. The recording might have been too short.");
        setStatus('error');
        return;
    }

    setProcessingStep('transcribing');
    const reader = new FileReader();
    reader.readAsDataURL(audioBlob);
    reader.onloadend = async () => {
        const base64Audio = (reader.result as string).split(',')[1];
        
        const finalTranscript = await transcribeAudio(base64Audio, mimeType);
        
        if (finalTranscript.startsWith('Error') || finalTranscript.trim().length === 0) {
            setError(finalTranscript.startsWith('Error') ? finalTranscript : "The transcript is empty, cannot proceed.");
            setStatus('error');
            return;
        }

        setProcessingStep('analyzing');
        const analysis = await analyzeTranscriptForLanguages(finalTranscript);
        if ('error' in analysis) {
            setError(`Language analysis failed: ${analysis.error}`);
            setStatus('error');
            return;
        }

        setRecordingData({ base64Audio, transcript: finalTranscript, duration, audioBlob, mimeType });
        setAnalysisResult(analysis);
        setStatus('review');
        setProcessingStep(null);
    };
  };
  
  const handleSaveAndFinish = async () => {
    if (!recordingData) {
      setError("Recording data is missing. Cannot save.");
      setStatus('error');
      return;
    }

    setStatus('processing');
    const { base64Audio, transcript, duration, audioBlob, mimeType } = recordingData;

    // Title Generation
    setProcessingStep('titling');
    const title = recordingSettings.autoTitle ? await generateTitle(transcript) : 'New Recording';

    // Insights Generation
    setProcessingStep('summarizing');
    const insights = recordingSettings.autoSummary ? await getInsights(transcript) : undefined;
    if (insights && 'error' in insights) {
        console.warn("Could not generate insights:", insights.error);
    }

    const newRecording: Omit<Recording, 'id' | 'created_at'> = {
        title,
        transcript,
        timestamp: Date.now(),
        duration,
        size: audioBlob.size / (1024 * 1024), // MB
        insights: (insights && !('error' in insights)) ? insights : undefined,
        tags: [],
        audioBase64: base64Audio,
        mimeType,
        isFavorited: false,
    };

    setProcessingStep(null);
    const savedRecording = await addRecording(newRecording);
    onNavigate(Screen.RecordingDetails, { recordingId: savedRecording.id });
    resetState();
  };

  const renderContent = () => {
    switch (status) {
        case 'processing':
            return (
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-start mx-auto mb-6"></div>
                    <p className="text-xl font-bold text-text-primary capitalize">{processingStep || 'Processing'}...</p>
                    <p className="text-text-secondary">AI is working its magic.</p>
                </div>
            );
        case 'error':
            return (
                <div className="text-center p-4 bg-destructive/10 rounded-lg">
                    <p className="text-lg font-bold text-destructive mb-2">An Error Occurred</p>
                    <p className="text-destructive/80 mb-6">{error}</p>
                    <button onClick={handleStartRecording} className="bg-primary-gradient text-primary-text font-semibold py-2 px-6 rounded-full" style={{background: 'var(--primary-gradient)'}}>
                        Try Again
                    </button>
                </div>
            );
        case 'review':
             if (!analysisResult) return <p>Preparing review...</p>;
                return (
                <div className="h-full w-full flex flex-col text-left">
                    <h3 className="text-xl font-bold mb-4 text-center">Recording Analysis</h3>
                    <div className="flex-1 overflow-y-auto bg-surface p-3 rounded-lg space-y-3 -mx-4 px-4">
                    {analysisResult.segments.map((segment, index) => (
                        <div key={index}>
                            <div className="flex items-center space-x-2 mb-1">
                                <div className="w-2 h-2 rounded-full" style={{backgroundColor: getLanguageColor(segment.language)}}></div>
                                <span className="text-xs font-bold uppercase text-text-secondary tracking-wider">{segment.language}</span>
                            </div>
                            <p className="text-text-primary whitespace-pre-wrap">{segment.text}</p>
                        </div>
                    ))}
                    </div>
                </div>
                );
        case 'recording':
             return (
                <div className="flex flex-col items-center justify-center h-full">
                    {stream ? (
                        <AudioVisualizer stream={stream} theme={theme} />
                    ) : (
                        <div className="animate-pulse w-48 h-48 flex items-center justify-center text-text-secondary">
                            <SoundWaveIcon className="w-48 h-48 text-surface" />
                        </div>
                    )}
                </div>
            );
        default:
             return (
                <div className="flex items-center justify-center h-full">
                    <SoundWaveIcon className="w-48 h-48 text-surface" />
                </div>
            );
    }
  };

  const renderBottomControls = () => {
    switch(status) {
        case 'recording':
            return (
                <button onClick={handleStopRecording} className="w-24 h-24 bg-destructive text-destructive-text rounded-full flex items-center justify-center shadow-lg">
                    <StopIcon className="w-10 h-10" />
                </button>
            );
        case 'review':
            return (
                <div className="w-full flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-4">
                     <button onClick={handleDiscard} className="w-full flex-1 flex items-center justify-center space-x-2 bg-surface text-text-primary font-semibold py-3 px-4 rounded-lg hover:bg-border transition-colors">
                        <TrashIcon className="w-5 h-5"/>
                        <span>Discard</span>
                     </button>
                     <button onClick={handleSaveAndFinish} className="w-full flex-1 bg-primary-gradient text-primary-text font-bold py-3 px-4 rounded-lg hover:opacity-90 transition-opacity" style={{background: 'var(--primary-gradient)'}}>
                        Save Recording
                    </button>
                </div>
            );
        case 'idle':
        case 'error':
        default:
            return (
                 <button onClick={handleStartRecording} className={`w-24 h-24 rounded-full flex items-center justify-center text-primary-text shadow-lg ${status === 'idle' ? 'record-button-shadow' : ''}`} style={{background: 'var(--primary-gradient)'}}>
                    <MicrophoneIcon className="w-12 h-12"/>
                </button>
            );
    }
  }

  return (
    <div className="flex flex-col h-full bg-background p-4">
        <header className="flex justify-between items-center z-10">
            <h1 className="text-2xl font-bold">Recorder</h1>
            {status !== 'idle' && (
                <button onClick={handleDiscard} className="text-text-secondary hover:text-text-primary">
                    <CloseIcon className="w-7 h-7" />
                </button>
            )}
        </header>

        <div className="flex-1 flex flex-col justify-center items-center my-4 relative">
           {status === 'recording' || status === 'review' ? (
                <div className="absolute top-0 text-5xl font-mono tracking-widest text-text-primary">{formatTime(duration)}</div>
           ) : null}
            {status === 'idle' && <div className="text-center"><p className="text-lg text-text-secondary">Tap the button to start recording.</p></div>}
           <div className={`w-full mt-12 ${status === 'review' ? 'h-full pb-8' : 'h-2/3'}`}>
            {renderContent()}
           </div>
        </div>

        <div className="flex items-center justify-center py-4">
           {renderBottomControls()}
        </div>
    </div>
  );
};

export default RecorderScreen;
