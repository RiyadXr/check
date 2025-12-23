
import React, { useState } from 'react';
import { User } from '../types';
import BackArrowIcon from './icons/BackArrowIcon';
import MoreHorizontalIcon from './icons/MoreHorizontalIcon';
import ChatBubbleIcon from './icons/ChatBubbleIcon';
import BellIcon from './icons/BellIcon';
import UserIcon from './icons/UserIcon';
import BondedIcon from './icons/BondedIcon';
import TrashIcon from './icons/TrashIcon';
import CloseIcon from './icons/CloseIcon';

interface ChatUserProfileProps {
  user: User;
  onClose: () => void;
  onBlockUser?: () => void;
  onUnbondUser?: () => void;
  onViewMainProfile?: () => void;
}

const ChatUserProfile: React.FC<ChatUserProfileProps> = ({ user, onClose, onBlockUser, onUnbondUser, onViewMainProfile }) => {
  const [activeTab, setActiveTab] = useState<'media' | 'files' | 'links' | 'bonds'>('media');
  const [showBondMenu, setShowBondMenu] = useState(false);

  // Mock shared media data
  const sharedMedia = [
    'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=400&q=80',
    'https://images.unsplash.com/photo-1618172193763-c511deb635ca?w=400&q=80',
    'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=400&q=80',
    'https://images.unsplash.com/photo-1626785774573-4b799314346d?w=400&q=80',
    'https://images.unsplash.com/photo-1558591710-4b4a1ae0f04d?w=400&q=80',
    'https://images.unsplash.com/photo-1579546929518-9e396f3cc809?w=400&q=80',
    'https://images.unsplash.com/photo-1614850523459-c2f4c699c52e?w=400&q=80',
    'https://images.unsplash.com/photo-1550684848-fac1c5b4e853?w=400&q=80',
    'https://images.unsplash.com/photo-1508615039623-a25605d2b022?w=400&q=80',
  ];

  const handleBlock = () => {
    if (window.confirm(`Are you sure you want to block ${user.name}?`)) {
        onBlockUser?.();
        setShowBondMenu(false);
        onClose();
    }
  };

  const handleUnbond = () => {
    if (window.confirm(`Disconnect your bond with ${user.name}?`)) {
        onUnbondUser?.();
        setShowBondMenu(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[110] bg-background animate-fade-in flex flex-col">
      {/* Top Sticky Navigation Bar */}
      <div className="fixed top-0 left-0 right-0 p-4 flex justify-between items-center z-[120] pointer-events-none">
        <button 
          onClick={onClose} 
          className="p-2.5 rounded-full bg-surface/80 backdrop-blur-xl text-textMain shadow-sm border border-border/20 pointer-events-auto active:scale-90 transition-transform"
        >
          <BackArrowIcon className="w-6 h-6" />
        </button>
        <button className="p-2.5 rounded-full bg-surface/80 backdrop-blur-xl text-textMain shadow-sm border border-border/20 pointer-events-auto active:scale-90 transition-transform">
          <MoreHorizontalIcon className="w-6 h-6" />
        </button>
      </div>

      {/* Unified Scrollable Container */}
      <div className="flex-1 overflow-y-auto hide-scrollbar overscroll-contain pb-20">
        
        {/* Profile Header Background */}
        <div className="relative h-64 w-full flex flex-col items-center justify-center overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-b from-primary-500/15 via-primary-500/5 to-transparent" />
          
          <div className="relative mt-8 group">
            <div className="w-28 h-28 rounded-full p-1 bg-gradient-to-tr from-primary-500 to-purple-500 shadow-2xl">
              <img 
                src={user.avatarUrl} 
                alt={user.name} 
                className="w-full h-full rounded-full object-cover border-4 border-background" 
              />
            </div>
            {user.isOnline && (
              <div className="absolute bottom-1 right-1 w-5 h-5 bg-emerald-500 rounded-full border-4 border-background shadow-lg animate-pulse"></div>
            )}
          </div>
          
          <div className="mt-4 text-center px-6">
            <h1 className="text-2xl font-black text-textMain tracking-tight font-display">{user.name}</h1>
            <p className="text-xs font-bold text-emerald-500 mt-1 uppercase tracking-widest">
              {user.isOnline ? 'Active Recently' : 'Last seen recently'}
            </p>
          </div>
        </div>

        {/* Quick Actions Row */}
        <div className="px-6 pb-6 flex justify-between items-center max-w-md mx-auto">
          {[
            { id: 'message', icon: ChatBubbleIcon, label: 'Message', action: onClose, primary: true },
            { id: 'mute', icon: BellIcon, label: 'Mute' },
            { id: 'profile', icon: UserIcon, label: 'Profile', action: onViewMainProfile },
            { id: 'bond', icon: BondedIcon, label: 'Bond', action: () => setShowBondMenu(true) }
          ].map((item, idx) => (
            <div 
              key={idx} 
              className="flex flex-col items-center gap-2 cursor-pointer group"
              onClick={item.action}
            >
              <div className={`
                w-14 h-14 rounded-[22px] flex items-center justify-center transition-all shadow-sm
                ${item.primary ? 'bg-primary-500 text-white' : 'bg-surfaceHighlight border border-border text-textMuted hover:text-textMain'}
                active:scale-90
                ${item.id === 'bond' && showBondMenu ? 'ring-4 ring-primary-500/20 bg-primary-500/10 text-primary-600 border-primary-500/30' : ''}
              `}>
                <item.icon className="w-6 h-6" />
              </div>
              <span className="text-[10px] font-black text-textMuted uppercase tracking-widest">{item.label}</span>
            </div>
          ))}
        </div>

        {/* Info Content Section */}
        <div className="bg-surface rounded-t-[40px] border-t border-border/40 shadow-[0_-20px_50px_-15px_rgba(0,0,0,0.05)] pt-4">
          <div className="px-8 py-4 space-y-6">
            <div className="flex items-center gap-4 group">
              <div className="w-10 h-10 rounded-2xl bg-surfaceHighlight flex items-center justify-center text-primary-500/80 transition-colors group-hover:bg-primary-500/10 shrink-0">
                <span className="text-xl font-black">@</span>
              </div>
              <div className="flex-1 overflow-hidden">
                <p className="text-[15px] font-extrabold text-textMain truncate">{user.username}</p>
                <p className="text-[10px] font-black text-textMuted uppercase tracking-tighter">Username</p>
              </div>
            </div>

            {user.bio && (
              <div className="flex items-start gap-4 group">
                <div className="w-10 h-10 rounded-2xl bg-surfaceHighlight flex items-center justify-center text-primary-500/80 shrink-0 group-hover:bg-primary-500/10 transition-colors">
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div className="flex-1">
                  <p className="text-[14px] font-medium text-textMain leading-relaxed">{user.bio}</p>
                  <p className="text-[10px] font-black text-textMuted uppercase tracking-tighter mt-1">Information</p>
                </div>
              </div>
            )}
          </div>

          {/* Tab Selection */}
          <div className="sticky top-0 bg-surface/95 backdrop-blur-md z-50 px-6 pt-2 border-b border-border/10 mt-4">
            <div className="flex">
              {['media', 'files', 'links', 'bonds'].map((tab) => (
                <button 
                  key={tab}
                  onClick={() => setActiveTab(tab as any)}
                  className={`
                    flex-1 py-4 text-[10px] font-black uppercase tracking-widest relative transition-all
                    ${activeTab === tab ? 'text-primary-600' : 'text-textMuted hover:text-textMain'}
                  `}
                >
                  {tab}
                  {activeTab === tab && (
                    <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-8 h-1 bg-primary-600 rounded-t-full animate-fade-in" />
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Tab Panels */}
          <div className="p-4 bg-surfaceHighlight/20 min-h-[400px]">
            {activeTab === 'media' && (
              <div className="grid grid-cols-3 gap-2 animate-slide-up">
                {sharedMedia.map((img, i) => (
                  <div key={i} className="aspect-square rounded-xl overflow-hidden bg-surfaceHighlight shadow-inner cursor-pointer active:scale-95 transition-all group border border-border/10">
                    <img 
                      src={img} 
                      className="w-full h-full object-cover group-hover:brightness-110 transition-all duration-500" 
                      alt="Shared media" 
                      loading="lazy"
                    />
                  </div>
                ))}
              </div>
            )}

            {activeTab !== 'media' && (
              <div className="flex flex-col items-center justify-center py-20 text-center opacity-30 animate-fade-in">
                <div className="w-16 h-16 rounded-[24px] bg-surfaceHighlight border border-border flex items-center justify-center mb-4">
                  <svg className="w-8 h-8 text-textMuted" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </div>
                <p className="text-[11px] font-black uppercase tracking-widest">No {activeTab} found</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Bond Actions Menu (Bottom Sheet Style) */}
      {showBondMenu && (
        <div className="fixed inset-0 z-[150] animate-fade-in">
           {/* Backdrop */}
           <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setShowBondMenu(false)} />
           
           {/* Menu Content */}
           <div className="absolute bottom-0 left-0 right-0 bg-surface rounded-t-[32px] p-6 pb-12 shadow-pop animate-slide-up flex flex-col gap-3">
              <div className="w-12 h-1 bg-border rounded-full mx-auto mb-4" />
              <h3 className="text-center text-sm font-black text-textMuted uppercase tracking-widest mb-2">Bond Actions</h3>
              
              <button 
                onClick={handleUnbond}
                className="w-full flex items-center gap-4 p-4 rounded-2xl bg-surfaceHighlight hover:bg-rose-500/5 group transition-all border border-transparent hover:border-rose-500/20"
              >
                 <div className="w-10 h-10 rounded-xl bg-rose-500/10 text-rose-500 flex items-center justify-center group-hover:scale-110 transition-transform">
                    <TrashIcon className="w-5 h-5" />
                 </div>
                 <div className="text-left">
                    <p className="font-extrabold text-textMain text-sm">Unbond {user.name.split(' ')[0]}</p>
                    <p className="text-[10px] text-textMuted font-bold uppercase tracking-tighter">Remove from your close circle</p>
                 </div>
              </button>

              <button 
                onClick={handleBlock}
                className="w-full flex items-center gap-4 p-4 rounded-2xl bg-surfaceHighlight hover:bg-zinc-900 group transition-all border border-transparent"
              >
                 <div className="w-10 h-10 rounded-xl bg-zinc-900 text-white flex items-center justify-center group-hover:scale-110 transition-transform">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
                    </svg>
                 </div>
                 <div className="text-left">
                    <p className="font-extrabold text-textMain text-sm group-hover:text-white">Block Account</p>
                    <p className="text-[10px] text-textMuted font-bold uppercase tracking-tighter group-hover:text-white/60">Prevent all future interactions</p>
                 </div>
              </button>

              <button 
                onClick={() => setShowBondMenu(false)}
                className="w-full p-4 rounded-2xl bg-surface border border-border text-sm font-black text-textMuted uppercase tracking-widest mt-2 hover:bg-surfaceHighlight active:scale-95 transition-all"
              >
                Cancel
              </button>
           </div>
        </div>
      )}
    </div>
  );
};

export default ChatUserProfile;
