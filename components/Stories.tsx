
import React from 'react';
import { User, Story } from '../types';
import PlusIcon from './icons/PlusIcon';

interface StoriesProps {
  users: User[];
  currentUser: User;
  onViewProfile?: (userId: string) => void;
  onAddStory: () => void;
  onViewStory: (userId: string) => void;
  userStoryStatus: Record<string, { hasStory: boolean; allViewed: boolean }>;
  stories?: Story[];
}

const Stories: React.FC<StoriesProps> = ({ users, currentUser, onViewProfile, onAddStory, onViewStory, userStoryStatus, stories = [] }) => {
  
  const myStatus = userStoryStatus[currentUser.id] || { hasStory: false, allViewed: true };

  return (
    <div className="flex gap-4 overflow-x-auto hide-scrollbar pb-2 pt-1 -mx-4 px-4 md:mx-0 md:px-0">
      
      {/* Create Story / My Story Item */}
      <div 
        className="flex flex-col items-center gap-1.5 cursor-pointer group min-w-[72px]"
        onClick={myStatus.hasStory ? () => onViewStory(currentUser.id) : onAddStory}
      >
        <div className="relative w-[72px] h-[72px]">
            {/* Container for the shape */}
            <div className={`
                w-full h-full rounded-[22px] p-[2px] transition-transform duration-300 group-hover:scale-105
                ${myStatus.hasStory && !myStatus.allViewed 
                    ? 'bg-gradient-to-tr from-primary-500 to-purple-500' 
                    : 'bg-transparent border border-border'}
            `}>
                <div className="w-full h-full rounded-[20px] bg-surface overflow-hidden relative border-2 border-surface">
                    <img 
                        src={currentUser.avatarUrl} 
                        alt="Your Story" 
                        className="w-full h-full object-cover" 
                    />
                    
                    {/* Add Button Badge (Only if no story) */}
                    {!myStatus.hasStory && (
                        <div className="absolute bottom-1 right-1">
                            <div className="w-6 h-6 rounded-full bg-primary-500 text-white flex items-center justify-center shadow-lg border-2 border-surface">
                                <PlusIcon className="w-3.5 h-3.5" strokeWidth={4} />
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
        <span className="text-xs font-medium text-textMain truncate w-full text-center">
            {myStatus.hasStory ? 'Your Story' : 'Add Story'}
        </span>
      </div>

      {/* Other Users Stories */}
      {users.map((user) => {
        const status = userStoryStatus[user.id] || { hasStory: false, allViewed: true };
        
        return (
          <div 
            key={user.id} 
            className="flex flex-col items-center gap-1.5 cursor-pointer group min-w-[72px]"
            onClick={() => status.hasStory ? onViewStory(user.id) : (onViewProfile && onViewProfile(user.id))}
          >
             <div className="relative w-[72px] h-[72px]">
                {/* Ring Container */}
                <div className={`
                    w-full h-full rounded-[22px] p-[2px] transition-transform duration-300 group-hover:scale-105
                    ${status.hasStory && !status.allViewed 
                        ? 'bg-gradient-to-tr from-primary-500 to-purple-500 shadow-sm' 
                        : status.hasStory && status.allViewed
                            ? 'bg-border' // Viewed story ring
                            : 'bg-transparent border border-border'} // No story
                `}>
                    <div className="w-full h-full rounded-[20px] bg-surface overflow-hidden border-2 border-surface">
                        <img 
                            src={user.avatarUrl} 
                            alt={user.name} 
                            className={`w-full h-full object-cover ${!status.hasStory ? 'grayscale-[0.5] opacity-90' : ''}`}
                        />
                    </div>
                </div>
             </div>
             <span className="text-xs font-medium text-textMain truncate w-full text-center max-w-[80px]">
                 {user.name.split(' ')[0]}
             </span>
          </div>
        );
      })}
    </div>
  );
};

export default Stories;
