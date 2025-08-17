
import React, { useState } from 'react';
import { NavFunction, Screen, Contact, CallRecording } from '../types';
import { useCallTimer } from '../hooks/useCallTimer';
import CloseIcon from '../components/icons/CloseIcon';

interface CallInProgressScreenProps {
  onNavigate: NavFunction;
  contact: Contact;
  addRecording: (recording: Omit<CallRecording, 'id' | 'created_at'>) => void;
}

const TimeBox: React.FC<{ value: string; label: string }> = ({ value, label }) => (
    <div className="text-center">
        <div className="bg-base-200 rounded-xl p-6 mb-2">
            <span className="text-5xl font-mono font-bold text-text-primary">{value}</span>
        </div>
        <span className="text-text-secondary uppercase text-sm">{label}</span>
    </div>
);


const CallInProgressScreen: React.FC<CallInProgressScreenProps> = ({ onNavigate, contact, addRecording }) => {
    const { time } = useCallTimer();
    const [isRecording, setIsRecording] = useState(true);

    const endCall = () => {
        if (isRecording) {
            const newRecording: Omit<CallRecording, 'id' | 'created_at'> = {
                contact_name: contact.name,
                contact_avatar_url: contact.avatar_url,
                timestamp: new Date().getTime(),
                duration: time.totalSeconds,
                size: parseFloat((time.totalSeconds * 0.015).toFixed(2)),
                transcript: [
                    { speaker: contact.name, text: "Hello, this is a sample transcript from our call." },
                    { speaker: "Me", text: "Great, thank you for this simulated conversation record." }
                ]
            };
            addRecording(newRecording);
        }
        onNavigate(Screen.CallHistory);
    };

  return (
    <div className="flex flex-col h-full bg-background text-text-primary p-8 justify-between">
        <header className="flex justify-end">
            <button onClick={endCall}>
                <CloseIcon className="w-8 h-8 text-text-secondary" />
            </button>
        </header>

        <div className="text-center">
            <p className="text-text-secondary mb-2">Call in progress</p>
            <h1 className="text-4xl font-bold text-text-primary mb-2">{contact.name}</h1>
            <p className="text-lg text-text-secondary">{contact.phone_type}</p>
        </div>

        <div className="flex justify-center space-x-4">
            <TimeBox value={time.hours} label="Hours" />
            <TimeBox value={time.minutes} label="Minutes" />
            <TimeBox value={time.seconds} label="Seconds" />
        </div>

        <div className="flex flex-col space-y-4">
            <button 
                onClick={() => setIsRecording(!isRecording)}
                style={{
                    backgroundColor: isRecording ? 'var(--destructive)' : 'var(--base-200)',
                    color: isRecording ? 'var(--destructive-content)' : 'var(--text-primary)'
                }}
                className="font-bold py-4 px-4 rounded-full text-lg transition-colors"
            >
                {isRecording ? 'Stop Recording' : 'Start Recording'}
            </button>
            <button 
                onClick={endCall}
                className="bg-primary text-primary-content font-bold py-4 px-4 rounded-full text-lg"
            >
                End call
            </button>
        </div>
    </div>
  );
};

export default CallInProgressScreen;