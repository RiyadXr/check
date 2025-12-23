
import React from 'react';
import { User, Message } from '../types';
import { format, isToday, isYesterday } from 'date-fns';

interface ConversationItemProps {
  participant: User;
  lastMessage: Message;
  isSelected: boolean;
  onClick: () => void;
  currentUser: User;
}

const ConversationItem: React.FC<ConversationItemProps> = ({ participant, lastMessage, isSelected, onClick, currentUser }) => {

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    if (isToday(date)) {
      return format(date, 'p');
    }
    if (isYesterday(date)) {
      return 'Yesterday';
    }
    return format(date, 'MMM d');
  };

  const isUnread = !lastMessage.read && lastMessage.senderId !== currentUser.id;

  return (
    <div
      onClick={onClick}
      className={`
        group flex items-center p-3.5 rounded-2xl cursor-pointer transition-all duration-300 mb-1
        ${isSelected 
          ? 'bg-primary-600 text-white shadow-lg shadow-primary-500/30 ring-1 ring-primary-500/20' 
          : 'hover:bg-surfaceHighlight active:bg-border/30'}
      `}
    >
      <div className="relative mr-4 shrink-0">
        <div className={`p-[1.5px] rounded-full transition-all ${isSelected ? 'bg-white/40' : 'bg-transparent'}`}>
            <img 
              src={participant.avatarUrl} 
              alt={participant.name} 
              className={`w-12 h-12 rounded-full object-cover bg-surfaceHighlight border border-border shadow-sm transition-transform group-hover:scale-105 ${isSelected ? 'border-white/20' : ''}`} 
            />
        </div>
        {participant.isOnline && (
          <span className={`absolute bottom-0.5 right-0.5 block h-3 w-3 rounded-full bg-emerald-500 ring-2 ${isSelected ? 'ring-primary-600' : 'ring-surface'} shadow-sm`}></span>
        )}
      </div>

      <div className="flex-1 overflow-hidden min-w-0">
        <div className="flex justify-between items-baseline mb-0.5">
          <h3 className={`font-bold truncate text-[15px] tracking-tight ${isSelected ? 'text-white' : 'text-textMain'}`}>
            {participant.name}
          </h3>
          <span className={`text-[10px] font-bold whitespace-nowrap ml-2 ${isSelected ? 'text-white/70' : isUnread ? 'text-primary-500' : 'text-textMuted'}`}>
            {formatTimestamp(lastMessage.timestamp)}
          </span>
        </div>
        
        <div className="flex justify-between items-center gap-2">
            <p className={`text-xs truncate leading-snug ${isSelected ? 'text-white/80' : isUnread ? 'text-textMain font-bold' : 'text-textMuted group-hover:text-textMuted'}`}>
              {lastMessage.senderId === currentUser.id && <span className="mr-1 opacity-60">You:</span>}
              {lastMessage.text}
            </p>
            {isUnread && (
                <div className={`w-2 h-2 rounded-full shrink-0 ${isSelected ? 'bg-white' : 'bg-primary-500 shadow-[0_0_8px_rgba(139,92,246,0.6)]'}`}></div>
            )}
        </div>
      </div>
    </div>
  );
};

export default ConversationItem;
