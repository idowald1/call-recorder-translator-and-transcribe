
import React, { useMemo, useState } from 'react';
import { NavFunction, Screen, Recording } from '../../types';
import ArrowLeftIcon from '../../components/icons/ArrowLeftIcon';
import TrashIcon from '../../components/icons/TrashIcon';

interface StorageSettingsProps {
  onNavigate: NavFunction;
  recordings: Recording[];
  onDeleteMultiple: (recordingIds: string[]) => void;
}

type SortDirection = 'asc' | 'desc';

const StorageSettings: React.FC<StorageSettingsProps> = ({ onNavigate, recordings, onDeleteMultiple }) => {
    const [sortDirection, setSortDirection] = useState<SortDirection>('desc');
    const [selectMode, setSelectMode] = useState(false);
    const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

    const totalStorage = 5; // ~5MB limit for LocalStorage
    const usedStorage = useMemo(() => recordings.reduce((acc, rec) => acc + rec.size, 0), [recordings]);
    const usedPercentage = (usedStorage / totalStorage) * 100;

    const sortedRecordings = useMemo(() => {
        return [...recordings].sort((a, b) => {
            if (sortDirection === 'desc') {
                return b.timestamp - a.timestamp;
            }
            return a.timestamp - b.timestamp;
        });
    }, [recordings, sortDirection]);
    
    const toggleSort = () => {
        setSortDirection(prev => prev === 'desc' ? 'asc' : 'desc');
    }
    
    const handleToggleSelect = (recordingId: string) => {
        setSelectedIds(prev => {
            const newSet = new Set(prev);
            if (newSet.has(recordingId)) {
                newSet.delete(recordingId);
            } else {
                newSet.add(recordingId);
            }
            return newSet;
        });
    };
    
    const handleBulkDelete = () => {
        if (selectedIds.size === 0) return;
        if (window.confirm(`Are you sure you want to delete ${selectedIds.size} recording(s)?`)) {
            onDeleteMultiple(Array.from(selectedIds));
            setSelectMode(false);
            setSelectedIds(new Set());
        }
    };
    
    const handleCancelSelectMode = () => {
        setSelectMode(false);
        setSelectedIds(new Set());
    };

  return (
    <div className="flex flex-col h-full bg-background">
        <header className="flex items-center p-4 bg-background sticky top-0 z-10">
            <button onClick={() => onNavigate(Screen.Settings)} className="p-2 -ml-2" disabled={selectMode}>
                <ArrowLeftIcon className="w-6 h-6" />
            </button>
            <h1 className="text-xl font-bold text-center flex-1">{selectMode ? `Selected (${selectedIds.size})` : 'Storage'}</h1>
            {!selectMode ? (
                 <button onClick={() => setSelectMode(true)} className="p-2 text-primary-start font-semibold">Select</button>
            ) : (
                <button onClick={handleCancelSelectMode} className="p-2 font-semibold">Cancel</button>
            )}
        </header>
        <div className="p-4 flex flex-col flex-1">
            <div className="mb-6">
                <div className="flex justify-between items-center text-text-secondary text-sm mb-2">
                    <span className="font-bold text-text-primary">Storage Used</span>
                    <span>{usedStorage.toFixed(1)} MB / {totalStorage} MB</span>
                </div>
                <div className="w-full bg-surface rounded-full h-2.5">
                    <div className="bg-primary-gradient h-2.5 rounded-full" style={{ width: `${usedPercentage}%`, background: 'var(--primary-gradient)' }}></div>
                </div>
            </div>

            <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-bold">All Recordings</h2>
                <button onClick={toggleSort} className="text-sm font-semibold text-primary-start" disabled={selectMode}>
                    Date ({sortDirection === 'desc' ? 'Newest' : 'Oldest'})
                </button>
            </div>
            <div className="flex-1 overflow-y-auto -mr-4 pr-4 space-y-2">
                {sortedRecordings.map(rec => (
                    <div 
                        key={rec.id} 
                        className={`flex items-center space-x-4 bg-surface p-3 rounded-lg transition-all ${selectMode ? 'cursor-pointer' : ''} ${selectedIds.has(rec.id) ? 'ring-2 ring-primary-start' : 'hover:bg-border'}`} 
                        onClick={() => selectMode ? handleToggleSelect(rec.id) : onNavigate(Screen.RecordingDetails, { recordingId: rec.id })}
                    >
                        {selectMode && (
                            <input 
                                type="checkbox"
                                checked={selectedIds.has(rec.id)}
                                readOnly
                                className="h-5 w-5 rounded-md border-border bg-surface text-primary-start focus:ring-primary-start focus:ring-offset-surface"
                            />
                        )}
                        <div className="flex-1">
                            <p className="text-text-primary font-semibold truncate">{rec.title}</p>
                            <p className="text-sm text-text-secondary">{new Date(rec.timestamp).toLocaleDateString()}</p>
                        </div>
                        <p className="text-text-secondary text-sm">{rec.size.toFixed(2)} MB</p>
                    </div>
                ))}
            </div>
        </div>
        {selectMode && (
            <div className="p-4 bg-background border-t border-border">
                <button 
                    onClick={handleBulkDelete}
                    disabled={selectedIds.size === 0}
                    className="w-full font-bold py-3 rounded-lg bg-destructive text-destructive-text disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    Delete Selected ({selectedIds.size})
                </button>
            </div>
        )}
    </div>
  );
};

export default StorageSettings;
