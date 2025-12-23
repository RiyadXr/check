
import React, { useState, useRef, useEffect } from 'react';
import { Message as MessageType, User } from '../types';
import { format } from 'date-fns';
import CheckIcon from './icons/CheckIcon';
import EditIcon from './icons/EditIcon';
import TrashIcon from './icons/TrashIcon';
import ShareIcon from './icons/ShareIcon';

interface MessageProps {
  message: MessageType;
  isSender: boolean;
  currentUser: User;
  animate?: boolean;
  onReply?: (message: MessageType) => void;
  onEdit?: (message: MessageType) => void;
  onUnsend?: (messageId: string) => void;
  onReact?: (messageId: string, type: string) => void;
  repliedToMessage?: MessageType;
  isGrouped?: boolean;
}

const Message: React.FC<MessageProps> = ({ 
  message, 
  isSender, 
  currentUser,
  animate, 
  onReply, 
  onEdit, 
  onUnsend, 
  onReact,
  repliedToMessage,
  isGrouped 
}) => {
  const [showMenu, setShowMenu] = useState(false);
  const [touchStartPos, setTouchStartPos] = useState<{ x: number; y: number } | null>(null);
  const longPressTimer = useRef<number | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const lastOpenTime = useRef<number>(0);
  
  const reactionEmojis = ['❤️', '😂', '😮', '😢', '🔥'];

  // Handle outside click dismissal
  useEffect(() => {
    if (!showMenu) return;

    const handleDismiss = (event: MouseEvent | TouchEvent) => {
      // Small cooldown to prevent immediate closing from the same event chain
      if (Date.now() - lastOpenTime.current < 150) return;

      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setShowMenu(false);
      }
    };

    document.addEventListener('mousedown', handleDismiss, true);
    document.addEventListener('touchstart', handleDismiss, true);
    return () => {
      document.removeEventListener('mousedown', handleDismiss, true);
      document.removeEventListener('touchstart', handleDismiss, true);
    };
  }, [showMenu]);

  const startLongPress = (e: React.MouseEvent | React.TouchEvent) => {
    if (showMenu) return;

    const x = 'touches' in e ? e.touches[0].clientX : (e as React.MouseEvent).clientX;
    const y = 'touches' in e ? e.touches[0].clientY : (e as React.MouseEvent).clientY;
    setTouchStartPos({ x, y });

    longPressTimer.current = window.setTimeout(() => {
      setShowMenu(true);
      lastOpenTime.current = Date.now();
      if (navigator.vibrate) navigator.vibrate([40]);
      setTouchStartPos(null);
    }, 250); // Decreased to 0.25s for instant feel
  };

  const cancelLongPress = (e: React.MouseEvent | React.TouchEvent) => {
    if (longPressTimer.current) {
      clearTimeout(longPressTimer.current);
      longPressTimer.current = null;
    }

    // Secondary Swipe logic (Only if not already long-pressing)
    if (touchStartPos && 'touches' in e && !showMenu) {
      const currentX = e.changedTouches[0].clientX;
      const diff = currentX - touchStartPos.x;
      if (diff > 80) {
        onReply?.(message);
        if (navigator.vibrate) navigator.vibrate(20);
      }
    }
    setTouchStartPos(null);
  };

  const handleMove = (e: React.TouchEvent) => {
    if (!touchStartPos) return;
    const currentX = e.touches[0].clientX;
    const currentY = e.touches[0].clientY;
    
    // Cancel if moving too much (scrolling)
    const dist = Math.sqrt(Math.pow(currentX - touchStartPos.x, 2) + Math.pow(currentY - touchStartPos.y, 2));
    if (dist > 15) {
      if (longPressTimer.current) {
        clearTimeout(longPressTimer.current);
        longPressTimer.current = null;
      }
    }
  };

  return (
    <div className={`flex w-full mb-0.5 group relative ${isSender ? 'justify-end' : 'justify-start'} ${animate ? 'animate-slide-up' : ''}`}>
      
      <div className={`flex flex-col relative transition-transform duration-200 ease-out ${isSender ? 'items-end' : 'items-start'} max-w-[85%] md:max-w-[65%]`}>
        
        {/* OPAQUE CONTEXT MENU */}
        {showMenu && (
          <div 
            ref={menuRef}
            className={`absolute bottom-full mb-3 z-[150] animate-pop origin-bottom ${isSender ? 'right-0' : 'left-0'}`}
            onContextMenu={(e) => e.preventDefault()}
          >
             <div className="bg-surface dark:bg-zinc-800 border-2 border-border/80 dark:border-white/10 rounded-[24px] shadow-[0_25px_50px_-12px_rgba(0,0,0,0.5)] overflow-hidden p-1 flex flex-col min-w-[145px]">
                {/* Opaque Reactions Pill */}
                <div className="flex gap-1 justify-between px-3 py-2 bg-surfaceHighlight/50 dark:bg-black/20 rounded-[18px] mb-1">
                    {reactionEmojis.map(emoji => (
                        <button 
                            key={emoji} 
                            onClick={(e) => { 
                              e.stopPropagation(); 
                              onReact?.(message.id, emoji); 
                              setShowMenu(false); 
                            }}
                            className="hover:scale-135 active:scale-90 transition-transform text-xl"
                        >
                            {emoji}
                        </button>
                    ))}
                </div>
                {/* Actions */}
                <div className="flex flex-col p-1">
                    <button 
                        onClick={(e) => { e.stopPropagation(); onReply?.(message); setShowMenu(false); }}
                        className="flex items-center gap-3 px-3 py-2.5 text-[13px] font-bold text-textMain hover:bg-surfaceHighlight dark:hover:bg-white/5 rounded-xl transition-colors"
                    >
                        <ShareIcon className="w-4 h-4 -scale-x-100 opacity-60" />
                        Reply
                    </button>
                    {isSender && (
                        <>
                            <button 
                                onClick={(e) => { e.stopPropagation(); onEdit?.(message); setShowMenu(false); }}
                                className="flex items-center gap-3 px-3 py-2.5 text-[13px] font-bold text-textMain hover:bg-surfaceHighlight dark:hover:bg-white/5 rounded-xl transition-colors"
                            >
                                <EditIcon className="w-4 h-4 opacity-60" />
                                Edit
                            </button>
                            <button 
                                onClick={(e) => { e.stopPropagation(); onUnsend?.(message.id); setShowMenu(false); }}
                                className="flex items-center gap-3 px-3 py-2.5 text-[13px] font-bold text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/10 rounded-xl transition-colors"
                            >
                                <TrashIcon className="w-4 h-4" />
                                Unsend
                            </button>
                        </>
                    )}
                </div>
             </div>
          </div>
        )}

        {/* Replying Context Block */}
        {repliedToMessage && (
          <div className={`mb-[-12px] px-3 pt-2 pb-5 text-[11px] rounded-t-[18px] bg-surfaceHighlight/50 border border-border/20 border-b-0 backdrop-blur-sm max-w-full truncate ${isSender ? 'text-right rounded-bl-[18px]' : 'text-left rounded-br-[18px]'}`}>
             <div className="flex items-center gap-1.5 mb-0.5 opacity-60 font-bold uppercase tracking-widest text-[8px]">
               <div className="w-0.5 h-2.5 bg-primary-500 rounded-full"></div>
               {repliedToMessage.senderId === currentUser.id ? 'You' : 'Replied'}
             </div>
             <span className="opacity-70 line-clamp-1 italic text-[10px]">{repliedToMessage.text}</span>
          </div>
        )}

        {/* Message Bubble */}
        <div
          onMouseDown={startLongPress}
          onMouseUp={cancelLongPress}
          onMouseLeave={cancelLongPress}
          onTouchStart={startLongPress}
          onTouchEnd={cancelLongPress}
          onTouchMove={handleMove}
          onContextMenu={(e) => e.preventDefault()}
          className={`
            px-4 py-2.5 text-[14.5px] leading-[1.5] relative transition-all duration-300 select-none cursor-default whitespace-pre-wrap break-all
            ${isSender 
              ? 'bg-gradient-to-br from-primary-600 to-primary-500 text-white shadow-sm font-medium' 
              : 'bg-surface dark:bg-zinc-800 border border-border/40 text-textMain shadow-sm'}
            
            ${isSender ? 'rounded-[18px]' : 'rounded-[18px]'}
            ${isSender && !isGrouped ? 'rounded-br-[4px]' : ''}
            ${!isSender && !isGrouped ? 'rounded-bl-[4px]' : ''}
            ${repliedToMessage ? 'rounded-t-none' : ''}
            ${showMenu ? 'scale-[0.98] brightness-90 ring-4 ring-primary-500/20' : 'active:scale-[0.98]'}
          `}
        >
          {message.text}

          {/* Minimal Reactions Badge */}
          {message.reactions && message.reactions.length > 0 && (
            <div className={`absolute -bottom-2.5 ${isSender ? 'right-2' : 'left-2'} flex -space-x-1.5`}>
              {message.reactions.map((r, i) => (
                <div key={i} className="bg-surface dark:bg-zinc-700 shadow-pop border border-border/40 rounded-full px-1.5 py-0.5 text-[11px] animate-fade-in ring-2 ring-background">
                  {r.type}
                </div>
              ))}
            </div>
          )}
        </div>
        
        {/* Meta Info */}
        <div className={`flex items-center mt-1.5 space-x-2 px-2 transition-opacity duration-300 ${showMenu ? 'opacity-0' : 'opacity-40'}`}>
           <span className="text-[10px] font-bold uppercase tracking-tight text-textMuted">
             {message.timestamp ? format(new Date(message.timestamp), 'h:mm a') : ''}
             {message.isEdited && <span className="ml-1 font-normal italic lowercase">(edited)</span>}
           </span>
           {isSender && (
             <CheckIcon className={`w-2.5 h-2.5 ${message.read ? 'text-primary-500' : 'text-textMuted'}`} />
           )}
        </div>
      </div>
    </div>
  );
};

export default Message;
