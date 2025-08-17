
import React, { useState, useMemo } from 'react';
import { NavFunction, Screen, Recording, Theme } from '../types';
import SearchIcon from '../components/icons/SearchIcon';
import StarIcon from '../components/icons/StarIcon';
import MicrophoneIcon from '../components/icons/MicrophoneIcon';
import PlayIcon from '../components/icons/PlayIcon';
import DotsVerticalIcon from '../components/icons/DotsVerticalIcon';

interface HomeScreenProps {
  onNavigate: NavFunction;
  recordings: Recording[];
  theme: Theme;
}

const formatTimestamp = (timestamp: number): string => {
    const date = new Date(timestamp);
    const now = new Date();

    const timeString = date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });

    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const startOfYesterday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
    
    if (date.getTime() >= startOfToday.getTime()) {
        return `Today, ${timeString}`;
    }
    if (date.getTime() >= startOfYesterday.getTime()) {
        return `Yesterday, ${timeString}`;
    }
    // For older dates, show "Mon Day, Time"
    const dateString = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    return `${dateString}, ${timeString}`;
};

const formatDuration = (seconds: number) => {
    const m = Math.floor(seconds / 60).toString();
    const s = Math.floor(seconds % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
}

const StaticSoundWave: React.FC<{ id: string; theme: Theme }> = ({ id, theme }) => {
    const waveData = useMemo(() => {
        return Array.from({ length: 40 }).map((_, i) => {
            const seed = id.charCodeAt(i % id.length) + i;
            return Math.abs(Math.sin(seed * 0.5)) * 16 + 4; // height between 4 and 20
        });
    }, [id]);

    const isMosaic = theme === 'mosaic';

    return (
        <div className={`flex items-center h-6 w-full ${isMosaic ? 'space-x-px' : 'space-x-1'}`}>
            {waveData.map((height, i) => {
                if (isMosaic) {
                    const size = Math.max(2, Math.floor(height / 3));
                    return <div key={i} className="bg-primary-start/80" style={{ width: `${size}px`, height: `${size}px` }} />;
                } else {
                    return <div key={i} className="bg-primary-start/60 w-1 rounded-full" style={{ height: `${height}px` }} />;
                }
            })}
        </div>
    );
};


const RecordingItem: React.FC<{ recording: Recording; onClick: () => void; theme: Theme; }> = ({ recording, onClick, theme }) => {
    const description = recording.insights?.summary
        ? recording.insights.summary.split('.').slice(0, 2).join('.').trim() + (recording.insights.summary.includes('.') ? '.' : '')
        : 'No summary available for this recording.';
    
    return (
        <div onClick={onClick} className="bg-surface p-4 rounded-2xl cursor-pointer hover:bg-border/60 transition-colors duration-200 shadow-lg flex flex-col space-y-3">
            <div className="flex justify-between items-start">
                <h3 className="text-text-primary font-bold text-lg pr-4 flex-1">{recording.title}</h3>
                <div className="flex items-center space-x-2">
                    {recording.isFavorited && <StarIcon className="w-5 h-5 text-yellow-400" filled />}
                    <button onClick={(e) => { e.stopPropagation(); alert('More options!'); }} className="text-text-secondary hover:text-text-primary p-1 -mr-1">
                        <DotsVerticalIcon className="w-5 h-5" />
                    </button>
                </div>
            </div>

            <p className="text-text-secondary text-sm leading-relaxed">{description}</p>
            
            <div className="flex items-end justify-between pt-2">
                <div className="flex-1 pr-4">
                    <StaticSoundWave id={recording.id} theme={theme} />
                     <div className="flex items-center text-xs text-text-secondary mt-2">
                        <span>{formatTimestamp(recording.timestamp)}</span>
                    </div>
                </div>
                <div className="flex-shrink-0 flex items-center space-x-3">
                    <span className="text-text-secondary text-sm font-mono">{formatDuration(recording.duration)}</span>
                    <div className="w-12 h-12 bg-primary-start/20 rounded-full flex items-center justify-center">
                        <PlayIcon className="w-7 h-7 text-primary-start ml-1" />
                    </div>
                </div>
            </div>
        </div>
    );
};

const HomeScreen: React.FC<HomeScreenProps> = ({ onNavigate, recordings, theme }) => {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredRecordings = recordings.filter(rec =>
    rec.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    rec.transcript.toLowerCase().includes(searchQuery.toLowerCase()) ||
    rec.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className="p-4 h-full flex flex-col bg-background">
      <header className="pt-4 pb-6">
        <h1 className="text-3xl font-bold text-text-primary">Echo AI</h1>
        <p className="text-text-secondary">Your voice memos, powered by AI</p>
      </header>
      
      <div className="relative mb-6">
        <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-text-secondary" />
        <MicrophoneIcon className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-text-secondary"/>
        <input
          type="text"
          placeholder="Search recordings"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full bg-surface border border-border rounded-full py-3 pl-11 pr-11 text-text-primary placeholder-text-secondary focus:outline-none focus:ring-2 focus:ring-primary-start"
        />
      </div>

      <h2 className="text-xl font-bold mb-3">Recent Recordings</h2>

      <div className="flex-1 overflow-y-auto -mr-4 pr-4 space-y-4 pb-4">
        {filteredRecordings.length > 0 ? (
            filteredRecordings.map(rec => (
              <RecordingItem key={rec.id} recording={rec} onClick={() => onNavigate(Screen.RecordingDetails, { recordingId: rec.id })} theme={theme} />
            ))
        ) : (
            <div className="flex flex-col items-center justify-center h-full text-center text-text-secondary pt-16">
                <div className="w-24 h-24 rounded-full bg-surface flex items-center justify-center mb-6">
                    <MicrophoneIcon className="w-12 h-12 text-text-secondary" />
                </div>
                <p className="text-lg font-semibold text-text-primary">No Recordings Yet</p>
                <p className="text-sm max-w-xs">Tap the record button below to capture your first voice memo.</p>
            </div>
        )}
      </div>
    </div>
  );
};

export default HomeScreen;