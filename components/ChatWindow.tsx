
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Conversation, User, Message as MessageType } from '../types';
import ChatHeader from './ChatHeader';
import Message from './Message';
import ChatUserProfile from './ChatUserProfile';
import { getThemeGradient, themes as chatThemesList } from './chatThemes';
import SearchIcon from './icons/SearchIcon';
import CheckIcon from './icons/CheckIcon';
import CloseIcon from './icons/CloseIcon';
import UserIcon from './icons/UserIcon';
import BackArrowIcon from './icons/BackArrowIcon';

interface ChatWindowProps {
  conversation: Conversation;
  onGoBack: () => void;
  currentUser: User;
  onUpdateStatus: (convId: string, status: 'active' | 'blocked' | 'request') => void;
  onSetTheme: (theme: string) => void;
  inputHeight: number;
  onReply: (message: MessageType) => void;
  onEdit: (message: MessageType) => void;
  onUnsend: (messageId: string) => void;
  onReact: (messageId: string, emoji: string) => void;
  onViewMainProfile?: (userId: string) => void;
}

const ChatWindow: React.FC<ChatWindowProps> = ({ 
  conversation, 
  onGoBack, 
  currentUser, 
  onUpdateStatus, 
  onSetTheme, 
  inputHeight, 
  onReply, 
  onEdit, 
  onUnsend, 
  onReact,
  onViewMainProfile
}) => {
  const otherParticipant = conversation.participants.find(p => p.id !== currentUser.id)!;
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const isAtBottomRef = useRef(true);
  
  // Menu & Search States
  const [showDropdown, setShowDropdown] = useState(false);
  const [showThemePicker, setShowThemePicker] = useState(false);
  const [isUserProfileOpen, setIsUserProfileOpen] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const scrollToBottom = (instant = false) => {
    if (scrollContainerRef.current) {
        const container = scrollContainerRef.current;
        container.scrollTo({
            top: container.scrollHeight,
            behavior: instant ? "auto" : "smooth"
        });
    }
  };

  useEffect(() => {
    const container = scrollContainerRef.current;
    const handleScroll = () => {
        if (!container) return;
        const { scrollTop, scrollHeight, clientHeight } = container;
        const isBottom = scrollHeight - scrollTop - clientHeight < 100;
        isAtBottomRef.current = isBottom;
    };
    if (container) {
        container.addEventListener('scroll', handleScroll);
        handleScroll();
    }
    return () => container?.removeEventListener('scroll', handleScroll);
  }, []);

  useLayoutEffect(() => {
    scrollToBottom(true);
    isAtBottomRef.current = true;
  }, [conversation.id]);

  useEffect(() => {
    if (!conversation.messages) return;
    const lastMsg = conversation.messages[conversation.messages.length - 1];
    const isMyMessage = lastMsg?.senderId === currentUser.id;
    if (isMyMessage || isAtBottomRef.current) {
        scrollToBottom(false);
    }
  }, [conversation.messages, currentUser.id]);

  useLayoutEffect(() => {
    if (isAtBottomRef.current) {
      scrollToBottom(true);
    }
  }, [inputHeight]);

  const themeGradient = getThemeGradient(conversation.theme);
  const isDefaultTheme = !conversation.theme || conversation.theme === 'default';
  const spacerHeight = inputHeight > 0 ? inputHeight : 60;

  const handleReport = () => {
    alert(`Report submitted for ${otherParticipant.name}. Our safety team will review the conversation.`);
    setShowDropdown(false);
  };

  const filteredMessages = searchQuery.trim() && conversation.messages
    ? conversation.messages.filter(m => m.text.toLowerCase().includes(searchQuery.toLowerCase()))
    : conversation.messages || [];

  if (!conversation || !otherParticipant) {
    return null; 
  }

  return (
    <div className="absolute inset-0 flex flex-col w-full bg-background overflow-hidden">
      <div 
        className="absolute inset-0 z-0 transition-all duration-500"
        style={{ 
            background: themeGradient, 
            opacity: isDefaultTheme ? 1 : 0.1
        }} 
      />

      <ChatHeader 
        participant={otherParticipant} 
        onGoBack={onGoBack} 
        onOpenSettings={() => setShowDropdown(!showDropdown)} 
        onViewProfile={() => setIsUserProfileOpen(true)}
      />

      {isSearching && (
        <div className="absolute top-0 left-0 right-0 z-40 bg-surface/95 backdrop-blur-xl border-b border-border/50 px-4 py-3 flex items-center gap-3 animate-slide-up shadow-sm">
           <button onClick={() => { setIsSearching(false); setSearchQuery(''); }} className="p-2 rounded-full hover:bg-surfaceHighlight text-textMuted">
              <BackArrowIcon className="w-5 h-5" />
           </button>
           <div className="flex-1 relative">
              <input 
                type="text"
                autoFocus
                placeholder="Search messages..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-surfaceHighlight border border-border/50 rounded-2xl py-2 pl-10 pr-4 text-[14px] text-textMain placeholder-textMuted/60 focus:outline-none focus:border-primary-500/50 transition-all"
              />
              <SearchIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-textMuted" />
           </div>
           {searchQuery && (
             <button onClick={() => setSearchQuery('')} className="text-xs font-bold text-primary-500 px-2 py-1 rounded-lg hover:bg-primary-500/5 transition-colors uppercase tracking-widest">
               Clear
             </button>
           )}
        </div>
      )}

      {showDropdown && (
        <>
          <div className="fixed inset-0 z-[80]" onClick={() => setShowDropdown(false)} />
          <div className="absolute top-16 right-4 w-60 z-[90] animate-pop origin-top-right">
            <div className="bg-surface/95 dark:bg-zinc-900/95 backdrop-blur-2xl border border-border/40 dark:border-white/10 rounded-[24px] shadow-pop overflow-hidden py-2">
              <button 
                onClick={() => { setIsUserProfileOpen(true); setShowDropdown(false); }}
                className="w-full text-left px-5 py-3 text-[14px] font-bold text-textMain hover:bg-surfaceHighlight transition-colors font-display"
              >
                View Contact
              </button>
              <button 
                onClick={() => { setIsSearching(true); setShowDropdown(false); }}
                className="w-full text-left px-5 py-3 text-[14px] font-bold text-textMain hover:bg-surfaceHighlight transition-colors font-display flex items-center justify-between"
              >
                Search
                <SearchIcon className="w-4 h-4 opacity-40" />
              </button>
              <button 
                onClick={() => { setShowThemePicker(true); setShowDropdown(false); }}
                className="w-full text-left px-5 py-3 text-[14px] font-bold text-textMain hover:bg-surfaceHighlight transition-colors font-display"
              >
                Chat Theme
              </button>
              <button 
                className="w-full text-left px-5 py-3 text-[14px] font-bold text-textMain hover:bg-surfaceHighlight transition-colors font-display"
              >
                Mute Notifications
              </button>
              
              <div className="h-px bg-border/20 mx-3 my-1" />
              
              <button 
                onClick={handleReport}
                className="w-full text-left px-5 py-3 text-[14px] font-bold text-rose-500 hover:bg-rose-50/5 transition-colors font-display"
              >
                Report User
              </button>
            </div>
          </div>
        </>
      )}

      {showThemePicker && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-6 animate-fade-in">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowThemePicker(false)} />
          <div className="relative w-full max-w-sm bg-surface rounded-[40px] shadow-2xl overflow-hidden border border-border/40 animate-slide-up">
            <div className="p-6 border-b border-border/10 flex justify-between items-center">
              <h3 className="text-xl font-black text-textMain font-display">Chat Theme</h3>
              <button onClick={() => setShowThemePicker(false)} className="p-2 rounded-full bg-surfaceHighlight">
                <CloseIcon className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 grid grid-cols-3 gap-4">
              {chatThemesList.map(theme => (
                <button 
                  key={theme.id}
                  onClick={() => { onSetTheme(theme.id); setShowThemePicker(false); }}
                  className={`
                    flex flex-col items-center gap-2 group
                  `}
                >
                  <div 
                    className={`
                      w-16 h-16 rounded-full shadow-inner border-4 transition-all group-hover:scale-110 flex items-center justify-center
                      ${(conversation.theme === theme.id || (!conversation.theme && theme.id === 'default')) ? 'border-primary-500' : 'border-transparent'}
                    `}
                    style={{ background: theme.gradient }}
                  >
                    {(conversation.theme === theme.id || (!conversation.theme && theme.id === 'default')) && (
                      <CheckIcon className="w-6 h-6 text-white drop-shadow-md" />
                    )}
                  </div>
                  <span className="text-[10px] font-black uppercase tracking-widest text-textMuted group-hover:text-textMain">{theme.name}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
      
      <div 
        ref={scrollContainerRef}
        className="flex-1 px-4 md:px-10 overflow-y-auto hide-scrollbar z-10 bg-transparent flex flex-col relative"
      >
        <div className="flex flex-col space-y-0.5 mt-auto min-h-full">
          {!searchQuery && (
            <>
              <div className="h-10 shrink-0" />
              <div className="flex flex-col items-center py-10 mb-8 text-center animate-fade-in">
                  <div 
                    className="p-1 rounded-full bg-gradient-to-tr from-primary-500/20 to-purple-500/20 mb-4 ring-8 ring-background cursor-pointer hover:scale-105 transition-transform"
                    onClick={() => setIsUserProfileOpen(true)}
                  >
                    <img src={otherParticipant.avatarUrl} className="w-20 h-20 rounded-full object-cover" alt={otherParticipant.name} />
                  </div>
                  <h3 
                    className="text-xl font-extrabold text-textMain tracking-tight cursor-pointer hover:text-primary-500 transition-colors"
                    onClick={() => setIsUserProfileOpen(true)}
                  >
                    {otherParticipant.name}
                  </h3>
                  <p className="text-xs text-textMuted max-w-[240px] mt-2 font-medium opacity-60 italic">This is the beginning of your conversation with {otherParticipant.name.split(' ')[0]}.</p>
              </div>
            </>
          )}

          {searchQuery && filteredMessages.length === 0 && (
             <div className="flex flex-col items-center justify-center py-20 text-center animate-fade-in">
                <div className="w-16 h-16 rounded-3xl bg-surfaceHighlight flex items-center justify-center mb-4 border border-border/40">
                   <SearchIcon className="w-8 h-8 text-textMuted/40" />
                </div>
                <p className="text-sm font-bold text-textMuted uppercase tracking-widest">No results for "{searchQuery}"</p>
             </div>
          )}
          
          {filteredMessages.map((msg, index) => {
            const nextMsg = filteredMessages[index + 1];
            const isGrouped = nextMsg && nextMsg.senderId === msg.senderId;
            return (
              <Message 
                key={msg.id} 
                message={msg} 
                currentUser={currentUser}
                isSender={msg.senderId === currentUser.id} 
                animate={true}
                isGrouped={isGrouped}
                onReply={onReply}
                onEdit={onEdit}
                onUnsend={onUnsend}
                onReact={onReact}
                repliedToMessage={conversation.messages.find(m => m.id === msg.replyToId)}
              />
            );
          })}
          <div style={{ height: `${spacerHeight + 24}px` }} className="w-full shrink-0 transition-[height] duration-100 ease-out" />
        </div>
      </div>

      {isUserProfileOpen && (
        <ChatUserProfile
          user={otherParticipant}
          onClose={() => setIsUserProfileOpen(false)}
          onBlockUser={() => onUpdateStatus(conversation.id, 'blocked')}
          onViewMainProfile={() => {
            onViewMainProfile?.(otherParticipant.id);
            setIsUserProfileOpen(false);
          }}
        />
      )}
    </div>
  );
};

export default ChatWindow;
