
import React, { useState, useRef, useEffect } from 'react';
import { User, Post } from '../types';
import BackArrowIcon from './icons/BackArrowIcon';
import MoreHorizontalIcon from './icons/MoreHorizontalIcon';
import ChatBubbleIcon from './icons/ChatBubbleIcon';
import PinIcon from './icons/PinIcon';
import BondedIcon from './icons/BondedIcon';
import PostCard from './PostCard';
import GridIcon from './icons/GridIcon';
import ShareIcon from './icons/ShareIcon';
import PlusIcon from './icons/PlusIcon';
import LinkIcon from './icons/LinkIcon';
import LockIcon from './icons/LockIcon';

interface ProfileProps {
  user: User;
  posts: Post[];
  currentUser: User;
  isCurrentUser?: boolean;
  onConnect: (userId: string) => void;
  onFollow: (userId: string) => void;
  onGoBack?: () => void;
  showBackButton?: boolean;
  onDeletePost?: (postId: string) => void;
  onEditPost?: (post: Post) => void;
  onPinPost?: (postId: string) => void;
  onRepost?: (post: Post) => void;
  onOpenEditProfile?: () => void;
  onOpenBondRequests?: () => void;
  onOpenSettings?: () => void;
  onStartChat: (user: User) => void;
  users?: User[];
}

type Tab = 'pinned' | 'posts' | 'shared';

const Profile: React.FC<ProfileProps> = ({ 
    user, 
    posts, 
    currentUser,
    isCurrentUser = false, 
    onConnect,
    onFollow,
    onGoBack,
    showBackButton = false,
    onDeletePost,
    onEditPost,
    onPinPost,
    onRepost,
    onOpenEditProfile,
    onOpenBondRequests,
    onOpenSettings,
    onStartChat,
    users = []
}) => {
  const [showMenu, setShowMenu] = useState(false);
  const [activeTab, setActiveTab] = useState<Tab>('pinned');
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setShowMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const showActiveStatus = user.isOnline && (isCurrentUser || user.connectionStatus === 'connected');
  const isContentVisible = isCurrentUser || !user.isPrivate || user.isFollowing || user.connectionStatus === 'connected';
  const pendingRequestsCount = users.filter(u => u.incomingBondRequest).length + users.filter(u => u.incomingFollowRequest).length;

  const filteredPosts = posts.filter(post => {
    if (activeTab === 'pinned') return post.isPinned;
    if (activeTab === 'posts') return true; 
    if (activeTab === 'shared') return post.isRepost;
    return true;
  });

  const renderButtons = () => {
      if (isCurrentUser) {
          return (
              <div className="flex gap-3 w-full max-w-sm mx-auto">
                  <button onClick={onOpenEditProfile} className="flex-1 py-2.5 rounded-full bg-primary-600 text-white font-bold text-sm shadow-lg shadow-primary-500/30 hover:bg-primary-500 transition-colors">Edit Profile</button>
                  <button onClick={onOpenBondRequests} className="flex-1 py-2.5 rounded-full bg-surface border border-border text-textMain font-bold text-sm hover:bg-surfaceHighlight transition-colors relative">
                      {user.isPrivate ? 'Requests' : 'Bond Requests'}
                      {pendingRequestsCount > 0 && <span className="absolute -top-1 -right-1 w-5 h-5 bg-rose-500 rounded-full text-[10px] text-white flex items-center justify-center border-2 border-surface">{pendingRequestsCount}</span>}
                  </button>
              </div>
          );
      }

      return (
          <div className="flex gap-3 w-full max-w-sm mx-auto">
             <button 
                onClick={() => onFollow(user.id)}
                className={`flex-1 py-2.5 rounded-full font-bold text-sm shadow-sm transition-colors flex items-center justify-center gap-2
                    ${user.isFollowing ? 'bg-surface border border-primary-500 text-primary-500 hover:bg-primary-50' : user.followRequestSent ? 'bg-surface border border-border text-textMuted' : 'bg-primary-600 text-white shadow-primary-500/30 hover:bg-primary-500'}
                `}
             >
                 {user.isFollowing ? 'Following' : user.followRequestSent ? 'Requested' : 'Follow'}
             </button>

             <button 
                onClick={() => onConnect(user.id)}
                className={`flex-1 py-2.5 rounded-full border text-sm font-bold transition-colors flex items-center justify-center gap-2 
                    ${user.connectionStatus === 'connected' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-600' : user.connectionStatus === 'pending' ? 'bg-surface border-border text-textMuted' : 'bg-surface border-border text-textMain hover:bg-surfaceHighlight'}
                `}
             >
                 {user.connectionStatus === 'connected' ? <><BondedIcon className="w-4 h-4" /><span>Bonded</span></> : user.connectionStatus === 'pending' ? 'Requested' : <><PlusIcon className="w-4 h-4" /><span>Bond</span></>}
             </button>
             
             <button onClick={() => onStartChat(user)} className="p-2.5 rounded-full bg-surface border border-border text-textMain hover:bg-surfaceHighlight transition-colors group">
                 <ChatBubbleIcon className="w-5 h-5 group-active:scale-90 transition-transform" />
             </button>
          </div>
      );
  };

  const handleMenuClick = () => {
    if (isCurrentUser && onOpenSettings) onOpenSettings();
    else setShowMenu(!showMenu);
  };

  return (
    <div className="flex flex-col h-full w-full bg-background transition-colors duration-300 relative overflow-hidden">
        <div className="flex-1 overflow-y-auto scroll-smooth hide-scrollbar">
            <div className="relative">
                <div className="absolute top-0 left-0 w-full z-20 flex justify-between items-center p-4">
                     {onGoBack ? <button onClick={onGoBack} className="p-2 rounded-full bg-black/20 hover:bg-black/40 text-white backdrop-blur-md transition-colors"><BackArrowIcon className="w-5 h-5" /></button> : <div></div>}
                    <div className="relative" ref={menuRef}>
                        <button onClick={handleMenuClick} className="p-2 rounded-full bg-black/20 hover:bg-black/40 text-white backdrop-blur-md transition-colors"><MoreHorizontalIcon className="w-6 h-6" /></button>
                        {showMenu && !isCurrentUser && (
                            <div className="absolute right-0 top-full mt-2 w-56 bg-surface rounded-2xl shadow-xl border border-border overflow-hidden z-50 animate-fade-in origin-top-right">
                                <div className="py-2"><button className="w-full text-left px-4 py-2.5 text-sm text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/20 transition-colors font-medium">Report User</button></div>
                            </div>
                        )}
                    </div>
                </div>
                <div className="h-56 w-full relative"><img src={user.coverUrl || 'https://images.unsplash.com/photo-1579546929518-9e396f3cc809?w=1000&q=80'} className="w-full h-full object-cover" alt="Cover" /><div className="absolute inset-0 bg-gradient-to-b from-black/30 via-transparent to-black/10"></div></div>
                <div className="absolute -bottom-14 left-1/2 transform -translate-x-1/2"><div className="w-28 h-28 rounded-full p-1 bg-background shadow-xl"><img src={user.avatarUrl} alt={user.name} className="w-full h-full rounded-full object-cover" /></div>{showActiveStatus && <div className="absolute bottom-2 right-2 w-5 h-5 bg-emerald-500 rounded-full border-4 border-background" title="Online"></div>}</div>
            </div>

            <div className="pt-16 pb-6 px-4 text-center">
                <h1 className="text-3xl font-extrabold text-textMain flex items-center justify-center gap-2 tracking-tight">{user.name}</h1>
                {user.bio && <p className="text-sm font-medium text-textMuted mt-3 max-w-md mx-auto leading-relaxed whitespace-pre-line">{user.bio}</p>}
                
                {user.links && user.links.length > 0 && isContentVisible && (
                    <div className="flex justify-center items-center gap-3 mt-6 flex-wrap">
                        {user.links.map(link => (
                            <a 
                                key={link.id} 
                                href={link.url} 
                                target="_blank" 
                                rel="noopener noreferrer"
                                className="flex items-center gap-2 text-xs font-bold text-primary-500 bg-primary-500/10 hover:bg-primary-500/20 px-3 py-1.5 rounded-full transition-colors group"
                            >
                                <LinkIcon className="w-3.5 h-3.5 group-hover:scale-110 transition-transform" />
                                <span>{link.label}</span>
                            </a>
                        ))}
                    </div>
                )}

                <div className="grid grid-cols-4 gap-4 max-w-sm mx-auto mt-6 mb-8">
                     <div className="flex flex-col items-center p-2 rounded-2xl hover:bg-surfaceHighlight/50 transition-all duration-300"><span className="text-2xl font-extrabold text-textMain">{isContentVisible ? posts.length : '-'}</span><span className="text-[10px] font-bold text-textMuted uppercase tracking-widest mt-1">Posts</span></div>
                     <div className="flex flex-col items-center p-2 rounded-2xl hover:bg-surfaceHighlight/50 transition-all duration-300"><span className="text-2xl font-extrabold text-textMain">{user.bonds || 0}</span><span className="text-[10px] font-bold text-textMuted uppercase tracking-widest mt-1">Bonds</span></div>
                     <div className="flex flex-col items-center p-2 rounded-2xl hover:bg-surfaceHighlight/50 transition-all duration-300"><span className="text-2xl font-extrabold text-textMain">{user.followers || 0}</span><span className="text-[10px] font-bold text-textMuted uppercase tracking-widest mt-1">Followers</span></div>
                     <div className="flex flex-col items-center p-2 rounded-2xl hover:bg-surfaceHighlight/50 transition-all duration-300"><span className="text-2xl font-extrabold text-textMain">{user.following || 0}</span><span className="text-[10px] font-bold text-textMuted uppercase tracking-widest mt-1">Following</span></div>
                </div>
                {renderButtons()}
            </div>

            <div className="bg-surface rounded-t-[32px] border-t border-border min-h-[500px] shadow-[0_-5px_20px_-10px_rgba(0,0,0,0.05)]">
                 {!isContentVisible ? (
                     <div className="flex flex-col items-center justify-center pt-24 pb-10 text-center px-4"><div className="w-16 h-16 rounded-full bg-surfaceHighlight flex items-center justify-center mb-4 border border-border"><LockIcon className="w-8 h-8 text-textMuted" /></div><h3 className="text-lg font-bold text-textMain">This Account is Private</h3><p className="text-sm text-textMuted mt-2 max-w-xs">Follow this account to see their photos and videos.</p></div>
                 ) : (
                     <>
                        <div className="flex border-b border-border/50 sticky top-0 bg-surface/95 backdrop-blur-md z-10 rounded-t-[32px] overflow-hidden">
                            <button onClick={() => setActiveTab('pinned')} className={`flex-1 py-4 text-sm font-bold relative transition-colors flex items-center justify-center gap-2 ${activeTab === 'pinned' ? 'text-primary-600' : 'text-textMuted hover:text-textMain'}`}><PinIcon className="w-4 h-4" /><span>Pinned</span>{activeTab === 'pinned' && <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-8 h-1 bg-primary-600 rounded-t-full"></div>}</button>
                            <button onClick={() => setActiveTab('posts')} className={`flex-1 py-4 text-sm font-bold relative transition-colors flex items-center justify-center gap-2 ${activeTab === 'posts' ? 'text-primary-600' : 'text-textMuted hover:text-textMain'}`}><GridIcon className="w-4 h-4" /><span>Posts</span>{activeTab === 'posts' && <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-8 h-1 bg-primary-600 rounded-t-full"></div>}</button>
                            <button onClick={() => setActiveTab('shared')} className={`flex-1 py-4 text-sm font-bold relative transition-colors flex items-center justify-center gap-2 ${activeTab === 'shared' ? 'text-primary-600' : 'text-textMuted hover:text-textMain'}`}><ShareIcon className="w-4 h-4" /><span>Shared</span>{activeTab === 'shared' && <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-8 h-1 bg-primary-600 rounded-t-full"></div>}</button>
                        </div>
                        <div className="p-1 md:p-4 bg-background/50 min-h-[400px]">
                            {filteredPosts.length === 0 ? <div className="flex flex-col items-center justify-center py-20 text-textMuted/60"><div className="w-16 h-16 rounded-full bg-surface border border-border flex items-center justify-center mb-4">{activeTab === 'pinned' && <PinIcon className="w-6 h-6" />}{activeTab === 'posts' && <GridIcon className="w-6 h-6" />}{activeTab === 'shared' && <ShareIcon className="w-6 h-6" />}</div><p className="font-medium">No {activeTab} yet</p></div> : <div className="grid grid-cols-1 gap-6">{filteredPosts.map(post => <PostCard key={post.id} post={post} author={user} currentUser={currentUser} users={users} onConnect={onConnect} onFollow={onFollow} onViewProfile={() => {}} onDelete={onDeletePost} onEdit={onEditPost} onPin={onPinPost} onRepost={onRepost} />)}</div>}
                        </div>
                     </>
                 )}
            </div>
            <div className="h-24 md:h-0"></div>
        </div>
    </div>
  );
};

export default Profile;