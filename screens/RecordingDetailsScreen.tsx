
import React, { useState, useCallback, useEffect, useRef } from 'react';
import { NavFunction, Screen, Recording, CallInsights, LanguageSegment } from '../types';
import { translateText, getInsights, analyzeTranscriptForLanguages, isAiAvailable } from '../services/geminiService';
import { generateSubtitledVideo } from '../services/videoService';
import ArrowLeftIcon from '../components/icons/ArrowLeftIcon';
import PlayIcon from '../components/icons/PlayIcon';
import PauseIcon from '../components/icons/PauseIcon';
import StopIcon from '../components/icons/StopIcon';
import TrashIcon from '../components/icons/TrashIcon';
import SparklesIcon from '../components/icons/SparklesIcon';
import StarIcon from '../components/icons/StarIcon';
import PencilIcon from '../components/icons/PencilIcon';
import TagIcon from '../components/icons/TagIcon';
import TranslateIcon from '../components/icons/TranslateIcon';
import ShareIcon from '../components/icons/ShareIcon';
import CloseIcon from '../components/icons/CloseIcon';
import DownloadIcon from '../components/icons/DownloadIcon';

interface RecordingDetailsScreenProps {
  onNavigate: NavFunction;
  recording: Recording;
  onUpdate: (updatedCall: Recording) => void;
  onDelete: (callId: string) => void;
}

const LANGUAGES = ['English', 'Spanish', 'French', 'German', 'Japanese', 'Chinese', 'Hausa', 'Igbo', 'Yoruba', 'Lingala', 'Swahili'].sort();

const formatPlayerTime = (seconds: number) => {
    if (isNaN(seconds)) return '00:00';
    const m = Math.floor(seconds / 60).toString().padStart(2, '0');
    const s = Math.floor(seconds % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
}

const TabButton: React.FC<{label: string, isActive: boolean, onClick: () => void}> = ({ label, isActive, onClick }) => (
    <button onClick={onClick} className={`px-4 py-2 text-sm font-semibold rounded-full transition-colors ${isActive ? 'bg-primary-text text-background' : 'text-text-secondary hover:text-text-primary'}`}>
        {label}
    </button>
)

const RecordingDetailsScreen: React.FC<RecordingDetailsScreenProps> = ({ onNavigate, recording, onUpdate, onDelete }) => {
    const [activeTab, setActiveTab] = useState('summary');
    
    const [isEditingTitle, setIsEditingTitle] = useState(false);
    const [editedTitle, setEditedTitle] = useState(recording.title);

    const [isPlaying, setIsPlaying] = useState(false);
    const [currentTime, setCurrentTime] = useState(0);
    const [duration, setDuration] = useState(recording.duration);
    const audioRef = useRef<HTMLAudioElement | null>(null);

    const [translation, setTranslation] = useState<{
        isLanguageModalOpen: boolean;
        isTranslating: boolean;
        text: string | null;
        error: string | null;
        targetLanguage: string | null;
    }>({
        isLanguageModalOpen: false,
        isTranslating: false,
        text: null,
        error: null,
        targetLanguage: null,
    });

    const [languageAnalysis, setLanguageAnalysis] = useState<{
        segments: LanguageSegment[];
        primaryLanguage: string;
    } | null>(null);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [analysisError, setAnalysisError] = useState<string | null>(null);
    const [isVideoGenerating, setIsVideoGenerating] = useState(false);

    useEffect(() => {
        if (!recording.audioBase64) return;

        const audioSrc = `data:${recording.mimeType};base64,${recording.audioBase64}`;
        const audio = new Audio(audioSrc);
        audioRef.current = audio;

        const onLoadedMetadata = () => setDuration(audio.duration);
        const onTimeUpdate = () => setCurrentTime(audio.currentTime);
        const onEnded = () => setIsPlaying(false);

        audio.addEventListener('loadedmetadata', onLoadedMetadata);
        audio.addEventListener('timeupdate', onTimeUpdate);
        audio.addEventListener('ended', onEnded);
        
        return () => {
            audio.pause();
            audio.removeEventListener('loadedmetadata', onLoadedMetadata);
            audio.removeEventListener('timeupdate', onTimeUpdate);
            audio.removeEventListener('ended', onEnded);
            audioRef.current = null;
        }
    }, [recording.id, recording.audioBase64, recording.mimeType]);
    
    const clearLanguageAnalysis = useCallback(() => {
        setLanguageAnalysis(null);
        setAnalysisError(null);
    }, []);

    const clearTranslation = useCallback(() => {
        setTranslation({
            isLanguageModalOpen: false,
            isTranslating: false,
            text: null,
            error: null,
            targetLanguage: null,
        });
    }, []);
    
    useEffect(() => {
        clearTranslation();
        clearLanguageAnalysis();
    }, [recording.id, clearTranslation, clearLanguageAnalysis]);


    const handlePlayPause = () => {
        if (!audioRef.current) return;
        if (isPlaying) {
            audioRef.current.pause();
        } else {
            audioRef.current.play();
        }
        setIsPlaying(!isPlaying);
    };
    
    const handleStop = () => {
        if (!audioRef.current) return;
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
        setIsPlaying(false);
    };


    const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!audioRef.current) return;
        const newTime = Number(e.target.value);
        audioRef.current.currentTime = newTime;
        setCurrentTime(newTime);
    };
    
    const handleSaveTitle = () => {
        if (editedTitle.trim()) {
            onUpdate({ ...recording, title: editedTitle.trim() });
            setIsEditingTitle(false);
        }
    };

    const toggleFavorite = () => {
        onUpdate({ ...recording, isFavorited: !recording.isFavorited });
    };

    const handleDelete = () => {
        if(window.confirm("Are you sure you want to delete this recording? This action cannot be undone.")){
            onDelete(recording.id);
        }
    }

    const handleTranslateRequest = () => {
        if (!isAiAvailable()) {
            alert("Please set your Gemini API key in the settings to use translation.");
            return;
        }
        setTranslation(s => ({ ...s, isLanguageModalOpen: true, text: null, error: null }));
    };

    const handleLanguageSelect = async (language: string) => {
        setTranslation({
            isLanguageModalOpen: false,
            isTranslating: true,
            text: null,
            error: null,
            targetLanguage: language,
        });

        const result = await translateText(recording.transcript, language);

        if (result.startsWith('Error')) {
            setTranslation(s => ({ ...s, isTranslating: false, error: result }));
        } else {
            setTranslation(s => ({ ...s, isTranslating: false, text: result }));
        }
    };

    const handleAnalyzeLanguages = useCallback(async () => {
        if (!isAiAvailable()) {
            setAnalysisError("Please set your Gemini API key in the settings to use language analysis.");
            return;
        }
        setIsAnalyzing(true);
        setAnalysisError(null);
        const result = await analyzeTranscriptForLanguages(recording.transcript);
        if ('error' in result) {
            setAnalysisError(result.error);
        } else {
            const langCounts = result.segments.reduce((acc, seg) => {
                acc[seg.language] = (acc[seg.language] || 0) + seg.text.length;
                return acc;
            }, {} as Record<string, number>);
            const primaryLanguage = Object.keys(langCounts).length > 0
                ? Object.keys(langCounts).reduce((a, b) => langCounts[a] > langCounts[b] ? a : b)
                : 'English';
            setLanguageAnalysis({ segments: result.segments, primaryLanguage });
        }
        setIsAnalyzing(false);
    }, [recording.transcript]);

    const handleDownloadVideo = useCallback(async () => {
        if (!recording.audioBase64) {
            alert("Audio data is not available to generate a video.");
            return;
        }
        setIsVideoGenerating(true);
        try {
            const videoBlob = await generateSubtitledVideo(recording);
            const url = URL.createObjectURL(videoBlob);
            const link = document.createElement('a');
            const safeTitle = recording.title.replace(/[^a-z0-9]/gi, '_').toLowerCase();
            link.download = `${safeTitle}_subtitled.webm`;
            link.href = url;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(url);
        } catch (error) {
            const message = error instanceof Error ? error.message : 'An unknown error occurred.';
            console.error("Error generating video:", error);
            alert(`Failed to generate video: ${message}`);
        } finally {
            setIsVideoGenerating(false);
        }
    }, [recording]);
    
  return (
    <div className="flex flex-col h-full bg-background">
        <header className="flex items-center p-4 z-10 sticky top-0 bg-background/80 backdrop-blur-sm border-b border-border">
            <button onClick={() => onNavigate(Screen.Home)} className="p-2">
                <ArrowLeftIcon className="w-6 h-6" />
            </button>
            <div className="flex-1 mx-4 text-center">
            {isEditingTitle ? (
                <input 
                    type="text" 
                    value={editedTitle}
                    onChange={(e) => setEditedTitle(e.target.value)}
                    onBlur={handleSaveTitle}
                    onKeyDown={(e) => e.key === 'Enter' && handleSaveTitle()}
                    className="w-full bg-surface text-text-primary text-center font-bold text-lg rounded-md px-2 py-1"
                    autoFocus
                />
            ) : (
                <h1 onDoubleClick={() => setIsEditingTitle(true)} className="text-lg font-bold truncate">
                    {recording.title}
                </h1>
            )}
            </div>
            <button onClick={toggleFavorite} className="p-2">
                <StarIcon className={`w-6 h-6 transition-colors ${recording.isFavorited ? 'text-yellow-400' : 'text-text-secondary'}`} filled={recording.isFavorited} />
            </button>
        </header>
        
        <div className="flex-1 overflow-y-auto pb-32">
            <div className="p-4">
                 <div className="flex items-center justify-center space-x-2 bg-surface p-1 rounded-full mb-6">
                    <TabButton label="Summary" isActive={activeTab === 'summary'} onClick={() => setActiveTab('summary')} />
                    <TabButton label="Transcript" isActive={activeTab === 'transcript'} onClick={() => setActiveTab('transcript')} />
                    <TabButton label="Actions" isActive={activeTab === 'actions'} onClick={() => setActiveTab('actions')} />
                </div>
            </div>

            <div className="px-4">
                {activeTab === 'summary' && <SummaryTab insights={recording.insights} />}
                {activeTab === 'transcript' && (
                    <TranscriptTab 
                        transcript={recording.transcript}
                        translation={translation}
                        onTranslate={handleTranslateRequest}
                        onClearTranslation={clearTranslation}
                        languageAnalysis={languageAnalysis}
                        isAnalyzing={isAnalyzing}
                        analysisError={analysisError}
                        onAnalyze={handleAnalyzeLanguages}
                        onClearAnalysis={clearLanguageAnalysis}
                    />
                )}
                {activeTab === 'actions' && <ActionsTab recording={recording} onDelete={handleDelete} onUpdate={onUpdate} onDownloadVideo={handleDownloadVideo} isVideoGenerating={isVideoGenerating} />}
            </div>
        </div>

        {/* Player Section */}
        <div className="fixed bottom-0 left-0 right-0 w-full max-w-md mx-auto p-4 bg-surface/80 backdrop-blur-lg border-t border-border">
            {recording.audioBase64 ? (
                <div className="flex items-center space-x-4">
                    <div className="flex items-center space-x-2">
                        <button onClick={handlePlayPause} className="p-2 bg-primary-gradient rounded-full text-primary-text shadow-lg" style={{ background: 'var(--primary-gradient)' }}>
                            {isPlaying ? <PauseIcon className="w-7 h-7"/> : <PlayIcon className="w-7 h-7"/>}
                        </button>
                        <button onClick={handleStop} className="p-2 bg-surface rounded-full text-text-primary shadow-md">
                            <StopIcon className="w-7 h-7" />
                        </button>
                    </div>
                    <div className="flex-1">
                        <input
                            type="range"
                            min="0"
                            max={duration}
                            value={currentTime}
                            onChange={handleSeek}
                            className="w-full h-1 bg-border rounded-lg appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3.5 [&::-webkit-slider-thumb]:h-3.5 [&::-webkit-slider-thumb]:bg-primary-text [&::-webkit-slider-thumb]:rounded-full"
                        />
                        <div className="flex justify-between text-xs text-text-secondary mt-1">
                            <span>{formatPlayerTime(currentTime)}</span>
                            <span>{formatPlayerTime(duration)}</span>
                        </div>
                    </div>
                </div>
            ) : (
                <div className="text-center text-text-secondary py-2">
                    <p>Audio data for this recording is not available.</p>
                </div>
            )}
        </div>

        {/* Translation Language Modal */}
        {translation.isLanguageModalOpen && (
            <LanguageSelectionModal onSelect={handleLanguageSelect} onClose={() => setTranslation(s => ({ ...s, isLanguageModalOpen: false }))} />
        )}
    </div>
  );
};


const SummaryTab: React.FC<{insights?: CallInsights}> = ({ insights }) => {
    if (!insights) {
        return <div className="text-center text-text-secondary p-8">No summary available for this recording.</div>
    }
    return (
        <div className="space-y-6">
            <div>
                <h3 className="font-semibold text-text-primary mb-2">Summary</h3>
                <p className="text-text-secondary">{insights.summary}</p>
            </div>
            {insights.actionItems && insights.actionItems.length > 0 && (
                <div>
                    <h3 className="font-semibold text-text-primary mb-2">Action Items</h3>
                    <ul className="list-disc list-inside space-y-2 text-text-secondary">
                        {insights.actionItems.map((item, i) => <li key={i}>{item.text}</li>)}
                    </ul>
                </div>
            )}
        </div>
    );
};

interface TranscriptTabProps {
    transcript: string;
    translation: {
        isTranslating: boolean;
        text: string | null;
        error: string | null;
        targetLanguage: string | null;
    };
    onTranslate: () => void;
    onClearTranslation: () => void;
    languageAnalysis: { segments: LanguageSegment[]; primaryLanguage: string; } | null;
    isAnalyzing: boolean;
    analysisError: string | null;
    onAnalyze: () => void;
    onClearAnalysis: () => void;
}

const TranscriptTab: React.FC<TranscriptTabProps> = ({
    transcript,
    translation,
    onTranslate,
    onClearTranslation,
    languageAnalysis,
    isAnalyzing,
    analysisError,
    onAnalyze,
    onClearAnalysis,
}) => (
    <div className="space-y-4">
        {languageAnalysis ? (
            <div>
                <div className="flex justify-between items-center mb-2">
                    <h3 className="font-semibold text-text-primary">Analyzed Transcript</h3>
                    <button onClick={onClearAnalysis} className="text-sm font-semibold text-text-secondary hover:underline">Clear</button>
                </div>
                <div className="text-text-secondary whitespace-pre-wrap leading-relaxed bg-surface p-3 rounded-lg">
                    {languageAnalysis.segments.map((segment, index) => {
                        const isPrimary = segment.language === languageAnalysis.primaryLanguage;
                        const showLabel = index === 0 || segment.language !== languageAnalysis.segments[index - 1].language;
                        return (
                            <React.Fragment key={index}>
                                {showLabel && (
                                    <div className="pt-2 pb-1">
                                        <span className="text-xs font-bold uppercase bg-background px-2 py-1 rounded-md tracking-wider text-text-secondary">
                                            {segment.language}
                                        </span>
                                    </div>
                                )}
                                <span className={!isPrimary ? 'text-blue-400' : 'text-text-secondary'}>
                                    {segment.text}
                                </span>
                            </React.Fragment>
                        );
                    })}
                </div>
            </div>
        ) : (
            <div>
                <div className="flex justify-between items-center">
                    <h3 className="font-semibold text-text-primary">Full Transcript</h3>
                    <div className="flex items-center space-x-2">
                        {isAnalyzing ? (
                             <div className="flex items-center space-x-2 text-sm text-text-secondary">
                                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-l-2" style={{borderColor: 'var(--primary-start)'}}></div>
                                <span>Analyzing...</span>
                            </div>
                        ) : (
                            <button onClick={onAnalyze} className="flex items-center space-x-1 text-sm font-semibold text-primary-start p-1 rounded-md hover:bg-surface disabled:opacity-50" disabled={!!translation.text}>
                                <SparklesIcon className="w-4 h-4" />
                                <span>Analyze</span>
                            </button>
                        )}
                        {!translation.text && (
                             <button onClick={onTranslate} className="flex items-center space-x-1 text-sm font-semibold text-primary-start p-1 rounded-md hover:bg-surface">
                                <TranslateIcon className="w-4 h-4" />
                            </button>
                        )}
                    </div>
                </div>
                {analysisError && (
                    <div className="p-3 bg-destructive/10 text-destructive rounded-lg text-sm mt-2">
                        <p className="font-semibold">Analysis Error</p>
                        <p>{analysisError}</p>
                    </div>
                )}
                <p className="text-text-secondary whitespace-pre-wrap leading-relaxed mt-2">{transcript}</p>
            </div>
        )}

        {/* Translation Section remains separate */}
        {translation.isTranslating && (
            <div className="flex items-center space-x-2 text-text-secondary pt-4">
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-l-2" style={{borderColor: 'var(--primary-start)'}}></div>
                <span>Translating to {translation.targetLanguage}...</span>
            </div>
        )}
        {translation.error && (
             <div className="pt-4 border-t border-border mt-4">
                <div className="flex justify-between items-center">
                    <h4 className="font-semibold text-destructive">Translation Error</h4>
                    <button onClick={onClearTranslation} className="text-sm font-semibold text-text-secondary hover:underline">Try again</button>
                </div>
                <p className="text-destructive/80 mt-2">{translation.error}</p>
             </div>
        )}
        {translation.text && (
            <div className="pt-4 border-t border-border mt-4">
                 <div className="flex justify-between items-center">
                    <h3 className="font-semibold text-text-primary">Translation ({translation.targetLanguage})</h3>
                    <button onClick={onClearTranslation} className="text-sm font-semibold text-text-secondary hover:underline">Clear</button>
                 </div>
                <p className="text-text-secondary whitespace-pre-wrap leading-relaxed mt-2">{translation.text}</p>
            </div>
        )}
    </div>
);


const ActionsTab: React.FC<{
    recording: Recording;
    onDelete: () => void;
    onUpdate: (rec: Recording) => void;
    onDownloadVideo: () => void;
    isVideoGenerating: boolean;
}> = ({ recording, onDelete, onUpdate, onDownloadVideo, isVideoGenerating }) => {
    const [tags, setTags] = useState(recording.tags.join(', '));
    
    const handleSaveTags = () => {
        const newTags = tags.split(',').map(t => t.trim()).filter(Boolean);
        onUpdate({...recording, tags: newTags});
    };

    const handleDownloadAudio = () => {
        if (!recording.audioBase64) {
            alert("Audio data is not available for download.");
            return;
        }
        const link = document.createElement('a');
        link.href = `data:${recording.mimeType};base64,${recording.audioBase64}`;
        const fileExtension = recording.mimeType.split('/')[1]?.split(';')[0] || 'webm';
        const safeTitle = recording.title.replace(/[^a-z0-9]/gi, '_').toLowerCase();
        link.download = `${safeTitle}.${fileExtension}`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const handleDownloadTranscript = () => {
        const blob = new Blob([recording.transcript], { type: 'text/plain;charset=utf-8' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        const safeTitle = recording.title.replace(/[^a-z0-9]/gi, '_').toLowerCase();
        link.download = `${safeTitle}_transcript.txt`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(link.href);
    };

    return (
        <div className="space-y-6">
             <div>
                <h3 className="font-semibold text-text-primary mb-2">Tags</h3>
                <p className="text-sm text-text-secondary mb-2">Separate tags with a comma.</p>
                <div className="flex space-x-2">
                    <input 
                        type="text"
                        value={tags}
                        onChange={(e) => setTags(e.target.value)}
                        placeholder="e.g. meeting, project-x, idea"
                        className="flex-1 bg-surface border border-border rounded-lg py-2 px-3 text-text-primary placeholder-text-secondary focus:outline-none focus:ring-2 focus:ring-primary-start"
                    />
                    <button onClick={handleSaveTags} className="bg-surface px-4 rounded-lg font-semibold hover:bg-border">Save</button>
                </div>
            </div>
            <ActionButton icon={<ShareIcon className="w-5 h-5"/>} text="Share" />
            <ActionButton icon={<DownloadIcon className="w-5 h-5"/>} text="Download Audio" onClick={handleDownloadAudio} />
            <ActionButton icon={<DownloadIcon className="w-5 h-5"/>} text="Download Transcript" onClick={handleDownloadTranscript} />
            <ActionButton 
                icon={isVideoGenerating ? <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-current"></div> : <DownloadIcon className="w-5 h-5"/>}
                text={isVideoGenerating ? "Generating Video..." : "Download Subtitled Video"} 
                onClick={onDownloadVideo} 
                disabled={isVideoGenerating} 
            />
            <button
              onClick={onDelete}
              className="w-full flex items-center justify-center space-x-3 bg-destructive/10 text-destructive font-semibold py-3 px-4 rounded-lg transition-colors hover:bg-destructive hover:text-destructive-text"
            >
              <TrashIcon className="w-5 h-5" />
              <span>Delete Recording</span>
            </button>
        </div>
    )
}

const ActionButton: React.FC<{
    icon: React.ReactNode;
    text: string;
    onClick?: () => void;
    disabled?: boolean;
}> = ({ icon, text, onClick, disabled }) => (
    <button
        onClick={onClick}
        disabled={disabled}
        className="w-full flex items-center justify-center space-x-3 bg-surface text-text-primary font-semibold py-3 px-4 rounded-lg hover:bg-border transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
    >
        {icon}
        <span>{text}</span>
    </button>
);

const LanguageSelectionModal: React.FC<{onSelect: (lang: string) => void, onClose: () => void}> = ({ onSelect, onClose }) => (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
        <div className="bg-surface rounded-xl w-full max-w-sm max-h-[80dvh] flex flex-col">
            <header className="p-4 flex justify-between items-center border-b border-border">
                <h2 className="font-bold text-lg">Select Language</h2>
                <button onClick={onClose}><CloseIcon className="w-6 h-6 text-text-secondary"/></button>
            </header>
            <div className="p-4 overflow-y-auto space-y-2">
                {LANGUAGES.map(lang => (
                    <button key={lang} onClick={() => onSelect(lang)} className="w-full text-left p-3 rounded-lg hover:bg-border transition-colors">
                        {lang}
                    </button>
                ))}
            </div>
        </div>
    </div>
);

export default RecordingDetailsScreen;
