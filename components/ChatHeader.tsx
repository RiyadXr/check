
import React from 'react';
import { User } from '../types';
import BackArrowIcon from './icons/BackArrowIcon';
import MoreHorizontalIcon from './icons/MoreHorizontalIcon';

interface ChatHeaderProps {
  participant: User;
  onGoBack: () => void;
  onOpenSettings: () => void;
  onViewProfile?: () => void;
}

const ChatHeader: React.FC<ChatHeaderProps> = ({ participant, onGoBack, onOpenSettings, onViewProfile }) => {
  return (
    <div className="flex items-center px-4 py-4 md:px-8 border-b border-border/30 bg-background/80 backdrop-blur-xl z-20 sticky top-0 transition-all duration-300">
      <button onClick={onGoBack} className="md:hidden mr-4 p-2.5 rounded-full hover:bg-surfaceHighlight text-textMuted hover:text-textMain transition-all active:scale-90">
        <BackArrowIcon className="w-5 h-5" />
      </button>
      
      <div 
        className="flex items-center flex-1 min-w-0 cursor-pointer group"
        onClick={onViewProfile}
      >
        <div className="relative shrink-0">
          <div className="p-[2px] rounded-full bg-gradient-to-tr from-primary-500 to-purple-500 group-hover:scale-105 transition-transform duration-300">
            <img 
              src={participant.avatarUrl} 
              alt={participant.name} 
              className="w-10 h-10 rounded-full object-cover border-2 border-surface shadow-sm" 
            />
          </div>
          {participant.isOnline && (
            <span className="absolute bottom-0 right-0 block h-3 w-3 rounded-full bg-emerald-500 ring-2 ring-background shadow-sm animate-pulse"></span>
          )}
        </div>
        
        <div className="ml-4 overflow-hidden">
          <h2 className="text-[16px] font-bold text-textMain leading-none truncate font-display group-hover:text-primary-500 transition-colors">
            {participant.name}
          </h2>
          <div className="flex items-center gap-1.5 mt-1">
            {participant.isOnline ? (
              <p className="text-[11px] text-emerald-500 font-bold flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                Active Now
              </p>
            ) : (
              <p className="text-[11px] text-textMuted font-medium italic">Last seen recently</p>
            )}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button className="hidden sm:flex p-2.5 rounded-full text-textMuted hover:text-primary-500 hover:bg-primary-500/5 transition-all active:scale-90">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
            </svg>
        </button>
        <button className="hidden sm:flex p-2.5 rounded-full text-textMuted hover:text-primary-500 hover:bg-primary-500/5 transition-all active:scale-90">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2-2v8a2 2 0 002 2z" />
            </svg>
        </button>
        <button 
          onClick={(e) => { e.stopPropagation(); onOpenSettings(); }} 
          className="p-2.5 rounded-full text-textMuted hover:text-textMain hover:bg-surfaceHighlight transition-all active:scale-90"
        >
          <MoreHorizontalIcon className="w-6 h-6" />
        </button>
      </div>
    </div>
  );
};

export default ChatHeader;
