
import React, { useState, useMemo } from 'react';
import { User, Post } from '../types';
import SearchIcon from './icons/SearchIcon';
import ConnectIcon from './icons/ConnectIcon';
import BondedIcon from './icons/BondedIcon';
import HeartIcon from './icons/HeartIcon';
import FireIcon from './icons/FireIcon';
import UserIcon from './icons/UserIcon';
import ImageIcon from './icons/ImageIcon';

interface ExploreProps {
  users: User[];
  posts: Post[];
  currentUser: User;
  onConnect: (userId: string) => void;
  onViewProfile: (userId: string) => void;
}

const Explore: React.FC<ExploreProps> = ({ users, posts, currentUser, onConnect, onViewProfile }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'people' | 'posts' | 'trending'>('people');

  const filteredUsers = useMemo(() => {
    if (!searchQuery.trim()) return [];
    return users.filter(user => 
      user.id !== currentUser.id &&
      (user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
       user.username.toLowerCase().includes(searchQuery.toLowerCase()))
    );
  }, [users, searchQuery, currentUser.id]);

  const filteredPosts = useMemo(() => {
    if (!searchQuery.trim()) return [];
    return posts.filter(post => 
      post.content.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [posts, searchQuery]);

  const trendingPosts = useMemo(() => {
    // Mock trending algorithm: sort by likes
    let sorted = [...posts].sort((a, b) => b.likes - a.likes);
    if (searchQuery.trim()) {
        sorted = sorted.filter(post => post.content.toLowerCase().includes(searchQuery.toLowerCase()));
    }
    return sorted;
  }, [posts, searchQuery]);

  const renderContent = () => {
    // Trending Tab Logic
    if (activeTab === 'trending') {
        if (trendingPosts.length === 0) {
            return (
                <div className="flex flex-col items-center justify-center py-20 text-textMuted opacity-60">
                    <FireIcon className="w-12 h-12 mb-4 opacity-50" />
                    <p className="text-base font-medium">No trending posts found</p>
                </div>
            );
        }
        return (
            <div className="animate-fade-in">
                 <h2 className="text-base font-bold text-textMain mb-4 flex items-center gap-2">
                    <FireIcon className="w-5 h-5 text-orange-500" />
                    Trending Now
                 </h2>
                 <div className="columns-2 md:columns-3 gap-3 space-y-3">
                    {trendingPosts.map((post, idx) => {
                         const author = users.find(u => u.id === post.userId);
                         if (!author) return null;
                         return (
                             <div 
                                key={post.id} 
                                className="break-inside-avoid bg-surface rounded-2xl overflow-hidden border border-border shadow-sm hover:shadow-lg transition-all duration-300 group cursor-pointer relative"
                             >
                                {post.imageUrl ? (
                                    <div className="relative">
                                        <img src={post.imageUrl} className="w-full object-cover" loading="lazy" />
                                        <div className="absolute top-2 right-2 bg-black/50 backdrop-blur-md px-2 py-1 rounded-full flex items-center gap-1">
                                            <HeartIcon className="w-3 h-3 text-white fill-white" />
                                            <span className="text-white text-[10px] font-bold">{post.likes}</span>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="p-5 bg-gradient-to-br from-surface to-surfaceHighlight flex flex-col justify-between min-h-[140px]">
                                        <p className="text-sm font-medium text-textMain line-clamp-4 leading-relaxed">"{post.content}"</p>
                                        <div className="flex items-center gap-1 mt-4 text-textMuted text-xs">
                                             <HeartIcon className="w-3.5 h-3.5" />
                                             <span>{post.likes}</span>
                                        </div>
                                    </div>
                                )}
                                
                                <div 
                                    className="absolute bottom-0 left-0 w-full p-3 bg-gradient-to-t from-black/80 via-black/40 to-transparent flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity"
                                    onClick={(e) => { e.stopPropagation(); onViewProfile(author.id); }}
                                >
                                    <img src={author.avatarUrl} className="w-6 h-6 rounded-full object-cover border border-white/50" />
                                    <span className="text-xs font-bold text-white truncate">{author.username}</span>
                                </div>
                             </div>
                         );
                    })}
                 </div>
            </div>
        );
    }

    // Empty Search State for People/Posts
    if (!searchQuery.trim()) {
        return (
            <div className="flex flex-col items-center justify-center py-20 text-textMuted/50 animate-fade-in">
                <SearchIcon className="w-16 h-16 mb-4 stroke-1 opacity-70" />
                <p className="text-lg font-medium text-textMuted">Search for {activeTab}</p>
                <p className="text-sm mt-2 max-w-xs text-center">Type in the search bar above to find what you are looking for.</p>
            </div>
        );
    }

    // People Search Results
    if (activeTab === 'people') {
        if (filteredUsers.length === 0) {
            return (
                <div className="flex flex-col items-center justify-center py-20 text-textMuted opacity-60">
                    <p className="text-base font-medium">No people found</p>
                </div>
            );
        }
        return (
            <div className="animate-fade-in">
                <div className="grid grid-cols-1 gap-3">
                    {filteredUsers.map(user => (
                        <div key={user.id} className="group flex items-center justify-between p-3 bg-surface rounded-2xl border border-transparent hover:border-primary-500/20 shadow-sm hover:shadow-md transition-all duration-200">
                            <div 
                                className="flex items-center gap-3 cursor-pointer flex-1"
                                onClick={() => onViewProfile(user.id)}
                            >
                                <div className="relative">
                                    <img src={user.avatarUrl} className="w-12 h-12 rounded-full object-cover border border-surface shadow-sm group-hover:scale-105 transition-transform" />
                                    {user.connectionStatus === 'connected' && user.id !== currentUser.id && (
                                        <div className="absolute -bottom-1 -right-1 bg-surface rounded-full p-0.5 border border-border">
                                            <BondedIcon className="w-3.5 h-3.5 text-emerald-500" />
                                        </div>
                                    )}
                                </div>
                                <div className="overflow-hidden">
                                    <h3 className="font-semibold text-textMain text-sm truncate">{user.name}</h3>
                                    <p className="text-xs text-textMuted truncate">{user.username}</p>
                                    {user.bio && <p className="text-[11px] text-textMuted/80 truncate mt-0.5 max-w-[200px]">{user.bio}</p>}
                                </div>
                            </div>
                            <div className="ml-2">
                                {user.connectionStatus === 'connected' ? (
                                        <button className="p-2 rounded-xl bg-emerald-500/10 text-emerald-500 cursor-default">
                                            <BondedIcon className="w-4 h-4" />
                                        </button>
                                ) : user.connectionStatus === 'pending' ? (
                                    <button onClick={() => onConnect(user.id)} className="px-3 py-1.5 rounded-lg bg-surfaceHighlight border border-border text-[10px] font-bold text-textMuted">
                                        Pending
                                    </button>
                                ) : (
                                    <button 
                                        onClick={() => onConnect(user.id)}
                                        className="p-2 rounded-xl bg-primary-50 text-primary-600 hover:bg-primary-600 hover:text-white dark:bg-primary-900/20 dark:text-primary-400 dark:hover:bg-primary-600 dark:hover:text-white transition-all shadow-sm"
                                    >
                                        <ConnectIcon className="w-4 h-4" />
                                    </button>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        );
    }

    // Posts Search Results
    if (activeTab === 'posts') {
        if (filteredPosts.length === 0) {
            return (
                <div className="flex flex-col items-center justify-center py-20 text-textMuted opacity-60">
                    <p className="text-base font-medium">No posts found</p>
                </div>
            );
        }
        return (
            <div className="animate-fade-in">
                 <div className="columns-2 md:columns-2 gap-3 space-y-3">
                    {filteredPosts.map(post => {
                         const author = users.find(u => u.id === post.userId);
                         if (!author) return null;
                         return (
                             <div 
                                key={post.id} 
                                className="break-inside-avoid bg-surface rounded-2xl overflow-hidden border border-border shadow-sm hover:shadow-lg transition-all duration-300 group cursor-pointer"
                             >
                                {post.imageUrl ? (
                                    <div className="relative">
                                        <img src={post.imageUrl} className="w-full object-cover" />
                                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-3">
                                            <div className="flex items-center gap-3 text-white">
                                                <div className="flex items-center gap-1">
                                                    <HeartIcon className="w-3.5 h-3.5 fill-white" />
                                                    <span className="text-[10px] font-bold">{post.likes}</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="p-4 bg-gradient-to-br from-surface to-surfaceHighlight">
                                        <p className="text-xs font-medium text-textMain line-clamp-4 leading-relaxed">"{post.content}"</p>
                                    </div>
                                )}
                                <div className="p-3 flex items-center gap-2" onClick={() => onViewProfile(author.id)}>
                                    <img src={author.avatarUrl} className="w-5 h-5 rounded-full object-cover" />
                                    <span className="text-[10px] font-bold text-textMain truncate">{author.username}</span>
                                </div>
                             </div>
                         );
                    })}
                 </div>
            </div>
        );
    }

    return null;
  };

  return (
    <div className="flex flex-col h-full w-full bg-background transition-colors duration-300">
      {/* Search Header */}
      <div className="sticky top-0 z-30 bg-background/80 backdrop-blur-xl border-b border-border/50 px-4 pt-4 pb-2">
         <div className="max-w-2xl mx-auto w-full">
            <h1 className="text-2xl font-bold mb-3 font-display bg-gradient-to-r from-textMain to-textMuted bg-clip-text text-transparent">
              Explore
            </h1>
            <div className="relative group mb-3">
              <input
                type="text"
                placeholder={`Search ${activeTab === 'trending' ? 'trends' : activeTab}...`}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-surface border border-border rounded-xl py-3 pl-10 pr-4 text-sm text-textMain placeholder-textMuted focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500 transition-all shadow-sm group-hover:shadow-md"
                autoFocus={activeTab !== 'trending'}
              />
              <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                <SearchIcon className="w-5 h-5 text-textMuted group-focus-within:text-primary-500 transition-colors" />
              </div>
            </div>

            {/* Tabs */}
            <div className="flex gap-2 overflow-x-auto hide-scrollbar pb-1">
                <button
                    onClick={() => setActiveTab('people')}
                    className={`
                        px-4 py-2 rounded-xl text-xs font-bold capitalize transition-all duration-300 flex items-center gap-1.5
                        ${activeTab === 'people'
                            ? 'bg-textMain text-background shadow-md scale-105' 
                            : 'bg-surface text-textMuted border border-border hover:bg-surfaceHighlight hover:text-textMain'}
                    `}
                >
                    <UserIcon className="w-3.5 h-3.5" />
                    People
                </button>
                <button
                    onClick={() => setActiveTab('posts')}
                    className={`
                        px-4 py-2 rounded-xl text-xs font-bold capitalize transition-all duration-300 flex items-center gap-1.5
                        ${activeTab === 'posts'
                            ? 'bg-textMain text-background shadow-md scale-105' 
                            : 'bg-surface text-textMuted border border-border hover:bg-surfaceHighlight hover:text-textMain'}
                    `}
                >
                    <ImageIcon className="w-3.5 h-3.5" />
                    Posts
                </button>
                <button
                    onClick={() => setActiveTab('trending')}
                    className={`
                        px-4 py-2 rounded-xl text-xs font-bold capitalize transition-all duration-300 flex items-center gap-1.5
                        ${activeTab === 'trending'
                            ? 'bg-gradient-to-r from-orange-500 to-rose-500 text-white shadow-lg shadow-orange-500/20 scale-105 border-transparent' 
                            : 'bg-surface text-textMuted border border-border hover:bg-surfaceHighlight hover:text-textMain'}
                    `}
                >
                    <FireIcon className={`w-3.5 h-3.5 ${activeTab === 'trending' ? 'text-white' : 'text-orange-500'}`} />
                    Trending
                </button>
            </div>
         </div>
      </div>

      <div className="flex-1 overflow-y-auto scroll-smooth p-4 pb-24 hide-scrollbar">
        <div className="max-w-2xl mx-auto w-full space-y-8">
            {renderContent()}
        </div>
      </div>
    </div>
  );
};

export default Explore;
