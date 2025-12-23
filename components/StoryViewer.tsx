
import React, { useState, useEffect, useRef } from 'react';
import { Story, User } from '../types';
import BackArrowIcon from './icons/BackArrowIcon';
import TrashIcon from './icons/TrashIcon';
import HeartIcon from './icons/HeartIcon';

interface StoryViewerProps {
  stories: Story[];
  initialStoryIndex: number;
  user: User;
  onClose: () => void;
  onNextUser?: () => void;
  onPrevUser?: () => void;
  onStoryViewed: (storyId: string) => void;
  onDeleteStory?: (storyId: string) => void;
  currentUser?: User;
}

const StoryViewer: React.FC<StoryViewerProps> = ({ 
    stories, 
    initialStoryIndex, 
    user, 
    onClose, 
    onNextUser, 
    onPrevUser,
    onStoryViewed,
    onDeleteStory,
    currentUser
}) => {
  const [currentIndex, setCurrentIndex] = useState(initialStoryIndex);
  const [progress, setProgress] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isInputFocused, setIsInputFocused] = useState(false);
  
  const STORY_DURATION = 5000; // 5 seconds
  const currentStory = stories[currentIndex];
  const isOwner = currentUser?.id === user.id;
  const isEffectivelyPaused = isPaused || isInputFocused;

  useEffect(() => {
    setProgress(0);
    if (currentStory && !currentStory.viewed) {
        onStoryViewed(currentStory.id);
    }
  }, [currentIndex, currentStory, onStoryViewed]);

  useEffect(() => {
    if (isEffectivelyPaused) return;

    const interval = 10;
    const step = 100 / (STORY_DURATION / interval);

    const timer = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
            clearInterval(timer);
            handleNext();
            return 100;
        }
        return prev + step;
      });
    }, interval);

    return () => clearInterval(timer);
  }, [currentIndex, isEffectivelyPaused]);

  const handleNext = () => {
      if (currentIndex < stories.length - 1) {
          setCurrentIndex(prev => prev + 1);
      } else {
          if (onNextUser) onNextUser();
          else onClose();
      }
  };

  const handlePrev = () => {
      if (currentIndex > 0) {
          setCurrentIndex(prev => prev - 1);
      } else {
          if (onPrevUser) onPrevUser();
          else onClose();
      }
  };

  const handleDelete = () => {
      if (!currentStory || !onDeleteStory) return;
      if (window.confirm("Delete this story?")) {
        onDeleteStory(currentStory.id);
        if (stories.length > 1) {
            if (currentIndex > 0) setCurrentIndex(currentIndex - 1);
            else setCurrentIndex(0); 
        } else {
            onClose();
        }
      }
  };

  if (!currentStory) return null;

  return (
    <div className="fixed inset-0 z-[110] bg-black flex items-center justify-center animate-fade-in">
        <div 
            className="relative w-full h-full md:max-w-[400px] md:max-h-[95vh] bg-black md:rounded-2xl overflow-hidden shadow-2xl"
            onMouseDown={() => setIsPaused(true)}
            onMouseUp={() => setIsPaused(false)}
            onTouchStart={() => setIsPaused(true)}
            onTouchEnd={() => setIsPaused(false)}
        >
            
            {/* Progress Bars */}
            <div className="absolute top-0 left-0 w-full p-2 z-20 flex gap-1">
                {stories.map((story, idx) => (
                    <div key={story.id} className="h-1 flex-1 bg-white/30 rounded-full overflow-hidden">
                        <div 
                            className="h-full bg-white transition-all"
                            style={{ 
                                width: idx < currentIndex ? '100%' : idx === currentIndex ? `${progress}%` : '0%',
                                transitionDuration: isEffectivelyPaused ? '200ms' : `${(100 - progress) / 100 * STORY_DURATION}ms`,
                                transitionTimingFunction: 'linear'
                            }}
                        />
                    </div>
                ))}
            </div>

            {/* Header */}
            <div className="absolute top-4 left-0 w-full p-4 z-20 flex justify-between items-center bg-gradient-to-b from-black/50 to-transparent pt-6">
                <div className="flex items-center gap-3">
                    <img src={user.avatarUrl} className="w-8 h-8 rounded-full border border-white" />
                    <div>
                        <p className="text-white text-sm font-bold shadow-black drop-shadow-md">{user.name}</p>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                     {isOwner && (
                         <button onClick={handleDelete} className="text-white/80 hover:text-rose-500 transition-colors z-30 p-2">
                             <TrashIcon className="w-5 h-5 drop-shadow-md" />
                         </button>
                     )}
                     <button onClick={onClose} className="text-white hover:scale-110 transition-transform p-2">
                         <BackArrowIcon className="w-6 h-6 drop-shadow-md" />
                     </button>
                </div>
            </div>

            {/* Navigation Tap Zones */}
            <div className="absolute inset-0 z-10 flex">
                <div className="w-1/3 h-full" onClick={(e) => { e.stopPropagation(); handlePrev(); }}></div>
                <div className="w-2/3 h-full" onClick={(e) => { e.stopPropagation(); handleNext(); }}></div>
            </div>

            {/* Content */}
            <div className="w-full h-full flex items-center justify-center bg-zinc-900">
                {currentStory.type === 'text' ? (
                     <div 
                        className="w-full h-full flex items-center justify-center p-8 text-center"
                        style={{ background: currentStory.styles?.background || '#000' }}
                     >
                         <p className="text-3xl font-bold leading-relaxed whitespace-pre-wrap font-display" style={{color: currentStory.styles?.textColor || '#fff'}}>{currentStory.content}</p>
                     </div>
                ) : (
                    <img src={currentStory.content} className="w-full h-full object-contain" />
                )}
            </div>

            {/* Footer */}
            {isOwner ? (
                <div className="absolute bottom-0 left-0 w-full p-4 z-20 bg-gradient-to-t from-black/60 to-transparent pb-8 flex justify-between items-center">
                    <div className="flex items-center gap-2 text-white/80 text-xs font-medium">
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                        <span>{Math.floor(Math.random() * 50)} Views</span>
                    </div>
                    <div className="flex items-center gap-2 text-white/80">
                        <span className="text-lg">❤️</span>
                        <span className="text-xs font-bold">12</span>
                        <span className="text-lg ml-2">😂</span>
                        <span className="text-xs font-bold">5</span>
                    </div>
                </div>
            ) : (
                <div className="absolute bottom-0 left-0 w-full p-4 z-20 bg-gradient-to-t from-black/60 to-transparent pb-8">
                    <div className="flex items-center gap-3">
                        <input 
                            type="text" 
                            placeholder="Send message..." 
                            className="flex-1 bg-transparent border border-white/50 rounded-full py-2.5 px-4 text-white placeholder-white/70 focus:outline-none focus:border-white focus:bg-white/10 transition-colors"
                            onClick={(e) => e.stopPropagation()}
                            onFocus={() => setIsInputFocused(true)}
                            onBlur={() => setIsInputFocused(false)}
                        />
                        <button className="p-2.5 rounded-full text-white hover:text-rose-400 active:scale-90 transition-all">
                            <HeartIcon className="w-6 h-6" />
                        </button>
                    </div>
                </div>
            )}
        </div>
    </div>
  );
};

export default StoryViewer;
