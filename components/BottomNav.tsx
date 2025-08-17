
import React from 'react';
import { NavFunction, Screen } from '../types';
import HistoryIcon from './icons/HistoryIcon';
import GearIcon from './icons/GearIcon';
import MicrophoneIcon from './icons/MicrophoneIcon';

interface BottomNavProps {
  activeScreen: Screen;
  onNavigate: NavFunction;
}

const NavItem: React.FC<{
  icon: React.ReactNode;
  label: string;
  isActive: boolean;
  onClick: () => void;
}> = ({ icon, label, isActive, onClick }) => (
  <button 
    onClick={onClick} 
    className={`flex flex-col items-center justify-center space-y-1 w-20 h-16 transition-colors duration-200 ${isActive ? 'text-text-primary' : 'text-text-secondary hover:text-text-primary'}`}
    aria-label={label}
  >
    {icon}
    <span className="text-xs font-medium">{label}</span>
  </button>
);

const BottomNav: React.FC<BottomNavProps> = ({ activeScreen, onNavigate }) => {
  return (
    <div className="relative bg-surface" style={{boxShadow: '0 -4px 12px rgba(0,0,0,0.1)'}}>
      <div className="flex justify-around items-center h-16">
        <NavItem 
          label="History" 
          icon={<HistoryIcon className="w-6 h-6" />} 
          isActive={activeScreen === Screen.Home} 
          onClick={() => onNavigate(Screen.Home)} 
        />
        
        {/* Placeholder for the central button */}
        <div className="w-20" /> 
        
        <NavItem 
          label="Settings" 
          icon={<GearIcon className="w-6 h-6" />} 
          isActive={activeScreen === Screen.Settings} 
          onClick={() => onNavigate(Screen.Settings)} 
        />
      </div>
      {/* Central Floating Action Button */}
      <div className="absolute left-1/2 top-0 -translate-x-1/2 -translate-y-1/3">
        <button 
          onClick={() => onNavigate(Screen.Recorder)} 
          className="w-16 h-16 rounded-full flex items-center justify-center bg-primary-gradient text-primary-text shadow-lg transform hover:scale-105 transition-transform"
          aria-label="New Recording"
          style={{ background: 'var(--primary-gradient)' }}
        >
          <MicrophoneIcon className="w-8 h-8" />
        </button>
      </div>
    </div>
  );
};

export default BottomNav;