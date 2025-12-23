
import React from 'react';
import { User, Notification } from '../types';
import HeartIcon from './icons/HeartIcon';
import UserIcon from './icons/UserIcon';
import ChatBubbleIcon from './icons/ChatBubbleIcon';
import BackArrowIcon from './icons/BackArrowIcon';

interface NotificationsProps {
    users: User[];
    onViewProfile: (userId: string) => void;
    notifications: Notification[];
    onGoBack?: () => void;
}

const Notifications: React.FC<NotificationsProps> = ({ users, onViewProfile, notifications, onGoBack }) => {
  return (
    <div className="flex flex-col h-full w-full bg-background transition-colors duration-300">
      {/* Header */}
      <div className="sticky top-0 z-30 bg-background/80 backdrop-blur-xl border-b border-border/50 px-4 py-4">
         <div className="max-w-2xl mx-auto w-full flex items-center justify-between">
            <div className="flex items-center gap-3">
                {onGoBack && (
                    <button onClick={onGoBack} className="p-2 rounded-full hover:bg-surfaceHighlight text-textMuted hover:text-textMain transition-colors -ml-2">
                        <BackArrowIcon className="w-5 h-5" />
                    </button>
                )}
                <h1 className="text-2xl font-bold font-display text-textMain">
                Notifications
                </h1>
            </div>
            <div className="w-8 h-8 flex items-center justify-center bg-surface rounded-full border border-border text-xs font-bold text-primary-500 shadow-sm">
                {notifications.length}
            </div>
         </div>
      </div>

      <div className="flex-1 overflow-y-auto scroll-smooth p-4 pb-24 hide-scrollbar">
         <div className="max-w-2xl mx-auto w-full space-y-2">
            {notifications.map((notif) => {
                const user = users.find(u => u.id === notif.userId);
                if (!user) return null;

                return (
                    <div 
                        key={notif.id}
                        onClick={() => onViewProfile(user.id)}
                        className={`
                            flex items-center gap-4 p-4 rounded-2xl transition-colors cursor-pointer border border-transparent
                            ${notif.read ? 'bg-background hover:bg-surface' : 'bg-surface hover:bg-surfaceHighlight border-border/50'}
                        `}
                    >
                        <div className="relative shrink-0">
                            <img src={user.avatarUrl} className="w-12 h-12 rounded-full object-cover border border-border" />
                            <div className={`
                                absolute -bottom-1 -right-1 w-6 h-6 rounded-full flex items-center justify-center border-2 border-surface
                                ${notif.type === 'like' ? 'bg-gradient-to-tr from-pink-500 to-rose-500' : ''}
                                ${notif.type === 'follow' ? 'bg-gradient-to-tr from-primary-500 to-blue-500' : ''}
                                ${notif.type === 'comment' ? 'bg-gradient-to-tr from-emerald-500 to-teal-500' : ''}
                            `}>
                                {notif.type === 'like' && <HeartIcon className="w-3 h-3 text-white fill-white" />}
                                {notif.type === 'follow' && <UserIcon className="w-3 h-3 text-white" />}
                                {notif.type === 'comment' && <ChatBubbleIcon className="w-3 h-3 text-white" />}
                            </div>
                        </div>

                        <div className="flex-1">
                            <p className="text-sm text-textMain leading-snug">
                                <span className="font-bold mr-1">{user.name}</span>
                                <span className={notif.read ? 'text-textMuted' : 'text-textMain'}>{notif.content}</span>
                            </p>
                            <p className="text-xs text-textMuted font-medium mt-1">{notif.time}</p>
                        </div>

                        {!notif.read && (
                            <div className="w-2.5 h-2.5 bg-primary-500 rounded-full shrink-0 shadow-[0_0_8px_rgba(139,92,246,0.6)]"></div>
                        )}
                    </div>
                );
            })}
         </div>
      </div>
    </div>
  );
};

export default Notifications;
