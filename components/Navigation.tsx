
import React from 'react';
import HomeIcon from './icons/HomeIcon';
import ChatBubbleIcon from './icons/ChatBubbleIcon';
import UserIcon from './icons/UserIcon';
import LogoIcon from './icons/LogoIcon';
import PlusIcon from './icons/PlusIcon';
import SearchIcon from './icons/SearchIcon';
import BellIcon from './icons/BellIcon';
import { User } from '../types';

interface NavigationProps {
  currentView: string;
  onChangeView: (view: 'home' | 'explore' | 'notifications' | 'messages' | 'profile') => void;
  hideMobileDock?: boolean;
  onOpenCreatePost?: () => void;
  hasUnreadMessages?: boolean;
  currentUser: User;
}

const Navigation: React.FC<NavigationProps> = ({ currentView, onChangeView, hideMobileDock = false, onOpenCreatePost, hasUnreadMessages = false, currentUser }) => {
  const navItems = [
    { id: 'home', icon: HomeIcon, label: 'Home' },
    { id: 'explore', icon: SearchIcon, label: 'Search' }, 
    { id: 'messages', icon: ChatBubbleIcon, label: 'Messages', hasBadge: hasUnreadMessages },
    { id: 'profile', icon: UserIcon, label: 'Profile' },
  ];

  return (
    <>
      {/* Desktop Sidebar Navigation */}
      <div className="hidden md:flex flex-col w-20 lg:w-64 h-full bg-surface pt-6 pb-4 justify-between z-50 transition-colors duration-300 shadow-xl shadow-black/5 dark:shadow-none border-r border-transparent dark:border-border">
        <div>
          <div className="px-4 lg:px-6 mb-8">
             <div className="flex items-center gap-3">
                <div className="bg-gradient-to-tr from-primary-600 to-purple-400 text-white p-2.5 rounded-2xl shadow-lg shadow-purple-900/20 shrink-0">
                  <LogoIcon className="w-6 h-6" />
                </div>
                <div className="hidden lg:flex flex-col justify-center">
                    <div className="flex items-center gap-0.5">
                        <span className="text-2xl font-extrabold tracking-tight text-textMain font-display leading-none">Chithi</span>
                        <span className="text-2xl font-extrabold text-primary-500 font-display leading-none">+</span>
                    </div>
                    <span className="text-xs font-semibold text-textMuted leading-none mt-1">by Riyad</span>
                </div>
             </div>
          </div>
          
          <nav className="px-2 lg:px-4 space-y-1.5">
            {navItems.map((item) => (
               <button
                key={item.id}
                onClick={() => onChangeView(item.id as any)}
                className={`
                  w-full flex items-center gap-3 p-3 rounded-xl transition-all duration-300 group relative overflow-hidden
                  ${currentView === item.id 
                    ? 'text-white bg-textMain shadow-md shadow-black/5 dark:shadow-black/40' 
                    : 'text-textMuted hover:text-textMain hover:bg-surfaceHighlight'}
                `}
              >
                {currentView === item.id && (
                  <div className="absolute inset-0 bg-gradient-to-r from-primary-600/20 to-transparent opacity-50" />
                )}
                <div className="relative">
                  <item.icon className={`w-5 h-5 relative z-10 ${currentView === item.id ? 'text-primary-400' : ''}`} />
                  {item.hasBadge && (
                    <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 bg-rose-500 rounded-full border-2 border-surface z-20"></span>
                  )}
                </div>
                <span className={`hidden lg:block text-sm font-semibold relative z-10 ${currentView === item.id ? 'text-white' : ''}`}>{item.label}</span>
            </button>
            ))}
            
            {/* Desktop Create Button */}
            <button
                onClick={onOpenCreatePost}
                className="w-full flex items-center gap-3 p-3 rounded-xl transition-all duration-300 group relative overflow-hidden text-textMuted hover:text-textMain hover:bg-surfaceHighlight mt-4"
            >
                <div className="p-1 bg-gradient-to-tr from-primary-500 to-purple-600 rounded-lg text-white">
                    <PlusIcon className="w-3.5 h-3.5" />
                </div>
                <span className="hidden lg:block text-sm font-semibold relative z-10">Create Post</span>
            </button>
          </nav>
        </div>

        <div className="px-2 lg:px-4">
           <div className="flex items-center gap-3 p-2.5 bg-surfaceHighlight rounded-xl cursor-pointer hover:bg-background transition-colors border border-border/50">
              <div className="w-9 h-9 rounded-full bg-surface flex items-center justify-center overflow-hidden border border-white dark:border-border shadow-sm shrink-0">
                  <img src={currentUser.avatarUrl} className="w-full h-full object-cover" />
              </div>
               <div className="hidden lg:block overflow-hidden">
                  <p className="text-base font-bold text-textMain truncate leading-tight">{currentUser.name.split(' ')[0]}</p>
                  <p className="text-[11px] text-textMuted leading-tight">{currentUser.username}</p>
               </div>
           </div>
        </div>
      </div>

      {/* Mobile Bottom Navigation - Minimal Floating Dock */}
      <div className={`
        md:hidden fixed bottom-6 left-1/2 -translate-x-1/2 z-[250] w-full px-4 max-w-[390px]
        transition-transform duration-500 ease-[cubic-bezier(0.32,0.72,0,1)]
        ${hideMobileDock ? 'translate-y-[250%]' : 'translate-y-0'}
      `}>
        <div className="relative bg-white/40 dark:bg-black/40 backdrop-blur-xl rounded-[32px] px-2 h-[54px] flex items-center justify-between shadow-pop dark:shadow-black/80 border border-white/40 dark:border-white/10">
          
          {/* Home */}
          <button 
            onClick={() => onChangeView('home')} 
            className="flex-1 flex flex-col items-center justify-center h-full group active:scale-95 transition-transform"
          >
            <HomeIcon className={`w-6 h-6 transition-colors duration-300 ${currentView === 'home' ? 'text-textMain' : 'text-textMuted group-hover:text-textMain'}`} strokeWidth={currentView === 'home' ? 2.5 : 2} />
            {currentView === 'home' && <div className="absolute bottom-1.5 w-1 h-1 bg-textMain rounded-full"></div>}
          </button>

          {/* Search */}
          <button 
            onClick={() => onChangeView('explore')} 
            className="flex-1 flex flex-col items-center justify-center h-full group active:scale-95 transition-transform"
          >
            <SearchIcon className={`w-6 h-6 transition-colors duration-300 ${currentView === 'explore' ? 'text-textMain' : 'text-textMuted group-hover:text-textMain'}`} strokeWidth={currentView === 'explore' ? 2.5 : 2} />
          </button>

          {/* Middle Plus - Triggers Modal */}
          {/* Increased width to w-20 to separate Search and Message icons */}
          <div className="relative w-20 h-full flex items-center justify-center">
             <button 
                onClick={onOpenCreatePost}
                className="absolute -top-4 w-14 h-14 bg-gradient-to-tr from-primary-500 to-purple-600 rounded-full flex items-center justify-center text-white shadow-[0_8px_20px_-6px_rgba(124,58,237,0.5)] hover:scale-105 active:scale-95 transition-all duration-300 z-50 border-[3px] border-white/80 dark:border-black/50"
             >
                <PlusIcon className="w-6 h-6" strokeWidth={3} />
             </button>
          </div>

          {/* Messages */}
          <button 
            onClick={() => onChangeView('messages')} 
            className="flex-1 flex flex-col items-center justify-center h-full group active:scale-95 transition-transform relative"
          >
            <div className="relative">
              <ChatBubbleIcon className={`w-6 h-6 transition-colors duration-300 ${currentView === 'messages' ? 'text-textMain' : 'text-textMuted group-hover:text-textMain'}`} strokeWidth={currentView === 'messages' ? 2.5 : 2} />
              {hasUnreadMessages && (
                <div className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 bg-rose-500 rounded-full ring-2 ring-white/50 dark:ring-black/50 animate-pulse"></div>
              )}
            </div>
            {currentView === 'messages' && <div className="absolute bottom-1.5 w-1 h-1 bg-textMain rounded-full"></div>}
          </button>

          {/* Profile Avatar */}
          <button 
            onClick={() => onChangeView('profile')} 
            className="flex-1 flex flex-col items-center justify-center h-full group active:scale-95 transition-transform relative"
          >
             {currentView === 'profile' && (
                <div className="absolute inset-y-1.5 right-1.5 w-16 bg-gradient-to-l from-primary-500/20 via-primary-500/10 to-transparent rounded-full" />
             )}
             <div className={`relative z-10 p-[1.5px] rounded-full transition-all ${currentView === 'profile' ? 'bg-white shadow-md' : 'bg-transparent'}`}>
               <img 
                 src={currentUser.avatarUrl} 
                 alt="Profile" 
                 className="w-6 h-6 rounded-full object-cover border border-border"
               />
             </div>
          </button>
          
        </div>
      </div>
    </>
  );
};

export default Navigation;
