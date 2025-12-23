import React, { useState, useRef, useEffect } from 'react';
import { Conversation, User } from '../types';
import ConversationItem from './ConversationItem';
import SearchIcon from './icons/SearchIcon';
import MoreHorizontalIcon from './icons/MoreHorizontalIcon';
import PlusIcon from './icons/PlusIcon';
import BondedIcon from './icons/BondedIcon';
import BellIcon from './icons/BellIcon';
import BackArrowIcon from './icons/BackArrowIcon';
import CheckIcon from './icons/CheckIcon';
// FIX: Changed import path from '../App' to '../MainApp' where NotificationTone is exported.
import { NotificationTone } from '../MainApp';

interface ChatSidebarProps {
  conversations: Conversation[];
  onSelectConversation: (id: string) => void;
  selectedConversationId: string | null;
  onStartChat?: (user: User) => void;
  users?: User[];
  currentUser: User;
  currentTone: NotificationTone;
  onToneChange: (tone: NotificationTone) => void;
}

const ChatSidebar: React.FC<ChatSidebarProps> = ({ 
    conversations, 
    onSelectConversation, 
    selectedConversationId, 
    onStartChat, 
    users = [],
    currentUser,
    currentTone,
    onToneChange
}) => {
  const [activeTab, setActiveTab] = useState<'chats' | 'groups' | 'bond'>('chats');
  const [showSearch, setShowSearch] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [isTonePickerOpen, setIsTonePickerOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Close menu on click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setShowMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const activeUsers = users.filter(u => u.id !== currentUser.id && u.isOnline);
  const bondedUsers = users.filter(u => u.connectionStatus === 'connected' && u.id !== currentUser.id);
  
  // Filter for active/accepted chats
  const chatConversations = conversations.filter(c => c.status !== 'blocked');
  const requestConversations = conversations.filter(c => c.status === 'request' && c.initiatorId !== currentUser.id);

  const handleUserClick = (user: User) => {
    if (onStartChat) {
      onStartChat(user);
    }
  };

  const tones = [
    { id: 'chithi', name: 'Chithi (Default)', color: 'bg-primary-600' },
    { id: 'tone1', name: 'Classic Pop', color: 'bg-purple-500' },
    { id: 'tone2', name: 'Ding', color: 'bg-orange-500' },
    { id: 'tone3', name: 'Ping', color: 'bg-emerald-500' },
    { id: 'mute', name: 'Mute', color: 'bg-gray-400' },
  ];

  return (
    <div className="flex flex-col h-full bg-surface w-full md:w-80 lg:w-96 transition-all duration-300 border-r border-border/40 relative overflow-hidden">
      
      {/* Header Section */}
      <div className="px-6 pt-7 pb-4">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold tracking-tight text-textMain font-display">Messages</h1>
          <div className="flex items-center gap-1">
            <button 
              onClick={() => setShowSearch(!showSearch)}
              className="p-2 rounded-full text-textMuted hover:text-textMain hover:bg-surfaceHighlight transition-all"
            >
              <SearchIcon className="w-5 h-5" />
            </button>
            <div className="relative" ref={menuRef}>
              <button 
                onClick={() => setShowMenu(!showMenu)}
                className="p-2 rounded-full text-textMuted hover:text-textMain hover:bg-surfaceHighlight transition-all relative"
              >
                <MoreHorizontalIcon className="w-5 h-5" />
                {requestConversations.length > 0 && (
                  <span className="absolute top-2 right-2 w-2 h-2 bg-primary-500 rounded-full border-2 border-surface animate-pulse"></span>
                )}
              </button>
              
              {showMenu && (
                <div className="absolute right-0 mt-2 w-60 bg-surface border border-border rounded-2xl shadow-pop z-50 py-2 animate-fade-in origin-top-right">
                  <button className="w-full flex items-center justify-between px-4 py-2.5 text-sm text-textMain hover:bg-surfaceHighlight transition-colors group">
                    <span className="font-medium">Message Requests</span>
                    {requestConversations.length > 0 && (
                      <span className="bg-primary-500 text-white text-[10px] px-1.5 py-0.5 rounded-full font-bold">
                        {requestConversations.length}
                      </span>
                    )}
                  </button>
                  <button className="w-full text-left px-4 py-2.5 text-sm text-textMain hover:bg-surfaceHighlight transition-colors font-medium">
                    Blocked Accounts
                  </button>
                  
                  <div className="h-px bg-border my-1 mx-2" />
                  
                  {/* Notification Tone Option */}
                  <button 
                    onClick={() => {
                        setIsTonePickerOpen(true);
                        setShowMenu(false);
                    }}
                    className="w-full flex items-center justify-between px-4 py-2.5 text-sm text-textMain hover:bg-surfaceHighlight transition-colors group"
                  >
                    <div className="flex items-center gap-2">
                        <BellIcon className="w-4 h-4 text-textMuted group-hover:text-primary-500" />
                        <span className="font-medium">Notification Tone</span>
                    </div>
                    <span className="text-[10px] text-textMuted font-bold uppercase tracking-wider">{currentTone === 'chithi' ? 'Default' : currentTone}</span>
                  </button>

                  <div className="h-px bg-border my-1 mx-2" />
                  
                  <button className="w-full text-left px-4 py-2.5 text-sm text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/10 transition-colors font-medium">
                    Report a Problem
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Search Bar - Toggleable */}
        {showSearch && (
          <div className="mb-6 animate-slide-up">
            <div className="relative group">
              <input
                type="text"
                placeholder="Search conversations..."
                className="w-full bg-surfaceHighlight border border-border/50 rounded-2xl py-2.5 pl-10 pr-4 text-sm text-textMain placeholder-textMuted/60 focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500/20 transition-all shadow-inner"
              />
              <SearchIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-textMuted" />
            </div>
          </div>
        )}

        {/* Active Users Bubble Section */}
        <div className="mb-6 -mx-2">
          <div className="flex gap-4 overflow-x-auto hide-scrollbar px-2 pb-1">
            {/* Create New Group/Chat Bubble */}
            <div className="flex flex-col items-center gap-2 shrink-0 cursor-pointer group">
              <div className="w-14 h-14 rounded-full border-2 border-dashed border-border flex items-center justify-center text-textMuted group-hover:border-primary-500 group-hover:text-primary-500 transition-all">
                <PlusIcon className="w-6 h-6" />
              </div>
              <span className="text-[10px] font-bold text-textMuted uppercase tracking-wider">New</span>
            </div>

            {activeUsers.map(user => (
              <div 
                key={user.id} 
                className="flex flex-col items-center gap-2 shrink-0 cursor-pointer group"
                onClick={() => handleUserClick(user)}
              >
                <div className="relative w-14 h-14 rounded-full p-[2px] bg-gradient-to-tr from-emerald-400 to-emerald-600 transition-transform group-hover:scale-105 active:scale-95">
                  <div className="w-full h-full rounded-full border-2 border-surface overflow-hidden bg-surfaceHighlight">
                    <img src={user.avatarUrl} className="w-full h-full object-cover" alt={user.name} />
                  </div>
                  <div className="absolute bottom-0.5 right-0.5 w-3.5 h-3.5 bg-emerald-500 rounded-full border-2 border-surface shadow-sm"></div>
                </div>
                <span className="text-[10px] font-bold text-textMain truncate w-14 text-center">{user.name.split(' ')[0]}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Slim Minimal Tabs */}
        <div className="flex items-center gap-8 border-b border-border/30 mb-2 px-1">
          <button 
            onClick={() => setActiveTab('chats')}
            className={`pb-3 text-sm font-bold relative transition-colors ${activeTab === 'chats' ? 'text-primary-600' : 'text-textMuted hover:text-textMain'}`}
          >
            Chats
            {activeTab === 'chats' && <div className="absolute bottom-0 left-0 w-full h-0.5 bg-primary-600 rounded-full animate-fade-in" />}
          </button>
          <button 
            onClick={() => setActiveTab('groups')}
            className={`pb-3 text-sm font-bold relative transition-colors ${activeTab === 'groups' ? 'text-primary-600' : 'text-textMuted hover:text-textMain'}`}
          >
            Groups
            {activeTab === 'groups' && <div className="absolute bottom-0 left-0 w-full h-0.5 bg-primary-600 rounded-full animate-fade-in" />}
          </button>
          <button 
            onClick={() => setActiveTab('bond')}
            className={`pb-3 text-sm font-bold relative transition-colors ${activeTab === 'bond' ? 'text-primary-600' : 'text-textMuted hover:text-textMain'}`}
          >
            Bond
            {activeTab === 'bond' && <div className="absolute bottom-0 left-0 w-full h-0.5 bg-primary-600 rounded-full animate-fade-in" />}
          </button>
        </div>
      </div>

      {/* Chat List Section */}
      <div className="flex-1 overflow-y-auto px-3 pb-24 md:pb-6 hide-scrollbar">
        {activeTab === 'groups' ? (
          <div className="flex flex-col items-center justify-center py-20 text-center px-6">
            <div className="w-16 h-16 rounded-full bg-surfaceHighlight flex items-center justify-center mb-4 text-textMuted">
              <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
            </div>
            <h3 className="text-sm font-bold text-textMain">Community Groups</h3>
            <p className="text-xs text-textMuted mt-1">Start a group conversation with your bonds.</p>
          </div>
        ) : activeTab === 'bond' ? (
          <div className="flex flex-col gap-0.5">
            {bondedUsers.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 text-textMuted opacity-40">
                <p className="text-sm font-medium">No bonds found</p>
              </div>
            ) : (
              bondedUsers.map(user => (
                <div 
                  key={user.id}
                  onClick={() => handleUserClick(user)}
                  className="flex items-center gap-3 p-3 rounded-2xl cursor-pointer hover:bg-surfaceHighlight transition-all duration-300"
                >
                  <div className="relative">
                    <img src={user.avatarUrl} className="w-12 h-12 rounded-full object-cover border border-border" alt={user.name} />
                    {user.isOnline && (
                      <span className="absolute bottom-0.5 right-0.5 block h-3 w-3 rounded-full bg-emerald-500 ring-2 ring-surface"></span>
                    )}
                  </div>
                  <div className="flex-1 overflow-hidden">
                    <div className="flex items-center gap-2">
                        <h3 className="font-bold text-textMain text-sm truncate">{user.name}</h3>
                        <BondedIcon className="w-3 h-3 text-emerald-500" />
                    </div>
                    <p className="text-[11px] text-textMuted truncate">{user.bio || user.username}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        ) : chatConversations.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-textMuted opacity-40">
            <p className="text-sm font-medium">No conversations yet</p>
          </div>
        ) : (
          <div className="flex flex-col gap-0.5">
            {chatConversations.map(conv => {
              const otherParticipant = conv.participants.find(p => p.id !== currentUser.id);
              if (!otherParticipant) return null;

              return (
                <ConversationItem
                  key={conv.id}
                  participant={otherParticipant}
                  currentUser={currentUser}
                  lastMessage={conv.messages?.[conv.messages.length - 1] || { id: `new-conv-${conv.id}`, senderId: '', text: 'New conversation', timestamp: new Date().toISOString(), read: true }}
                  isSelected={conv.id === selectedConversationId}
                  onClick={() => onSelectConversation(conv.id)}
                />
              );
            })}
          </div>
        )}
      </div>

      {/* Tone Picker Sub-view (Sliding in from the side) */}
      <div 
        className={`absolute inset-0 bg-surface z-[100] transition-transform duration-300 ease-[cubic-bezier(0.25,1,0.5,1)] ${isTonePickerOpen ? 'translate-x-0' : 'translate-x-full'}`}
      >
        <div className="flex items-center gap-4 p-6 border-b border-border/50">
            <button 
                onClick={() => setIsTonePickerOpen(false)} 
                className="p-2.5 rounded-full hover:bg-surfaceHighlight text-textMuted hover:text-textMain transition-all active:scale-90"
            >
                <BackArrowIcon className="w-6 h-6" />
            </button>
            <h2 className="text-xl font-bold text-textMain font-display">Notification Tone</h2>
        </div>
        
        <div className="p-4 space-y-2">
            {tones.map((tone) => (
                <button
                    key={tone.id}
                    onClick={() => {
                        onToneChange(tone.id as NotificationTone);
                    }}
                    className={`
                        w-full flex items-center justify-between p-4 rounded-2xl transition-all border
                        ${currentTone === tone.id 
                            ? 'bg-primary-500/5 border-primary-500/20 shadow-sm' 
                            : 'bg-transparent border-transparent hover:bg-surfaceHighlight'}
                    `}
                >
                    <div className="flex items-center gap-3">
                        <div className={`w-3.5 h-3.5 rounded-full ${tone.color} shadow-sm`}></div>
                        <span className={`font-bold text-sm ${currentTone === tone.id ? 'text-primary-600' : 'text-textMain'}`}>
                            {tone.name}
                        </span>
                    </div>
                    {currentTone === tone.id && (
                        <CheckIcon className="w-5 h-5 text-primary-500" />
                    )}
                </button>
            ))}
        </div>
        
        <div className="p-8 text-center">
            <p className="text-xs text-textMuted max-w-[200px] mx-auto leading-relaxed">
                This sound will play whenever you receive a new message in Chithi+.
            </p>
        </div>
      </div>
    </div>
  );
};

export default ChatSidebar;