import React from 'react';
import { User } from '../types';
import BackArrowIcon from './icons/BackArrowIcon';
import CheckIcon from './icons/CheckIcon';
// FIX: Changed import path from '../App' to '../MainApp' where AppTheme is exported.
import { AppTheme } from '../MainApp';

interface SettingsProps {
  onGoBack: () => void;
  currentTheme: AppTheme;
  onThemeChange: (theme: AppTheme) => void;
  user: User;
}

const Settings: React.FC<SettingsProps> = ({ 
    onGoBack, 
    currentTheme, 
    onThemeChange, 
    user 
}) => {
    
  const themes = [
      { id: 'light', name: 'Cream (Default)', color: '#F0EEE8', accent: '#8b5cf6' },
      { id: 'dark', name: 'Midnight', color: '#18181b', accent: '#8b5cf6' },
      { id: 'rosie', name: 'Rosie', color: '#fff0f5', accent: '#ec4899' },
      { id: 'leaf', name: 'Leaf', color: '#f0fdf4', accent: '#10b981' },
  ];

  return (
    <div className="flex flex-col h-full w-full bg-background transition-colors duration-300 animate-fade-in">
        {/* Header */}
        <div className="sticky top-0 z-30 bg-background/80 backdrop-blur-xl border-b border-border/50 px-4 py-4 flex items-center gap-4">
             <button onClick={onGoBack} className="p-2 rounded-full hover:bg-surfaceHighlight text-textMuted hover:text-textMain transition-colors -ml-2">
                <BackArrowIcon className="w-5 h-5" />
             </button>
             <h1 className="text-2xl font-bold font-display text-textMain">Settings</h1>
        </div>

        <div className="flex-1 overflow-y-auto scroll-smooth p-4 md:p-8 hide-scrollbar">
            <div className="max-w-2xl mx-auto space-y-8">
                
                {/* User Card Mini */}
                <div className="flex items-center gap-4 p-4 bg-surface rounded-2xl border border-border shadow-sm">
                    <img src={user.avatarUrl} alt="Profile" className="w-14 h-14 rounded-full object-cover border-2 border-surfaceHighlight" />
                    <div>
                        <h2 className="font-bold text-lg text-textMain">{user.name}</h2>
                        <p className="text-sm text-textMuted">Customize your experience</p>
                    </div>
                </div>

                {/* Theme Section */}
                <section>
                    <h3 className="text-sm font-bold text-textMuted uppercase tracking-wider mb-4 px-1">Appearance</h3>
                    <div className="grid grid-cols-2 gap-4">
                        {themes.map(theme => (
                            <button 
                                key={theme.id}
                                onClick={() => onThemeChange(theme.id as AppTheme)}
                                className={`
                                    relative p-4 rounded-2xl border-2 transition-all duration-300 flex flex-col items-center gap-3 group
                                    ${currentTheme === theme.id ? 'border-primary-500 bg-surface shadow-md' : 'border-border bg-surface hover:border-primary-300'}
                                `}
                            >
                                <div className="w-full h-24 rounded-xl shadow-inner relative overflow-hidden" style={{ backgroundColor: theme.color }}>
                                    <div className="absolute top-3 left-3 w-12 h-2 rounded-full bg-white/50 backdrop-blur-sm"></div>
                                    <div className="absolute top-7 left-3 w-8 h-2 rounded-full bg-white/30 backdrop-blur-sm"></div>
                                    {/* Mock Chat Bubble */}
                                    <div className="absolute bottom-3 right-3 px-3 py-1.5 rounded-lg rounded-br-none text-[10px] text-white font-bold shadow-sm" style={{ backgroundColor: theme.accent }}>
                                        Hi there!
                                    </div>
                                </div>
                                <div className="flex items-center justify-between w-full px-1">
                                    <span className={`font-bold text-sm ${currentTheme === theme.id ? 'text-primary-600' : 'text-textMain'}`}>{theme.name}</span>
                                    {currentTheme === theme.id && <div className="w-4 h-4 rounded-full bg-primary-500 flex items-center justify-center"><CheckIcon className="w-3 h-3 text-white" /></div>}
                                </div>
                            </button>
                        ))}
                    </div>
                </section>

                <div className="w-full h-px bg-border"></div>
                
                {/* Misc Links */}
                 <section className="pt-2">
                    <button className="w-full p-4 text-left text-sm font-bold text-textMain bg-surface rounded-2xl border border-border hover:bg-surfaceHighlight transition-colors mb-3">
                        Privacy & Security
                    </button>
                    <button className="w-full p-4 text-left text-sm font-bold text-rose-500 bg-surface rounded-2xl border border-border hover:bg-rose-50 dark:hover:bg-rose-900/10 transition-colors">
                        Log Out
                    </button>
                 </section>

                 {/* Spacer for Mobile Dock */}
                 <div className="h-28 md:h-0 w-full"></div> 

            </div>
        </div>
    </div>
  );
};

export default Settings;