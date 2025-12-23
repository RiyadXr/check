
import React, { useState, useRef, useEffect } from 'react';
import { Post, User, ReactionType, Comment } from '../types';
import { formatDistanceToNow } from 'date-fns';
import HeartIcon from './icons/HeartIcon';
import ChatBubbleIcon from './icons/ChatBubbleIcon';
import SendIcon from './icons/SendIcon';
import BondedIcon from './icons/BondedIcon';
import RepostIcon from './icons/RepostIcon';
import PlusIcon from './icons/PlusIcon';
import PinIcon from './icons/PinIcon';
import PostOptionsMenu from './PostOptionsMenu';

interface PostCardProps {
  post: Post;
  author: User;
  currentUser: User;
  users: User[];
  onConnect: (userId: string) => void;
  onFollow?: (userId: string) => void;
  onViewProfile: (userId: string) => void;
  onDelete?: (postId: string) => void;
  onEdit?: (post: Post) => void;
  onPin?: (postId: string) => void;
  onRepost?: (post: Post) => void;
}

const PostCard: React.FC<PostCardProps> = ({ 
    post, 
    author,
    currentUser,
    users,
    onConnect, 
    onFollow, 
    onViewProfile, 
    onDelete, 
    onEdit, 
    onPin,
    onRepost
}) => {
  // Reaction State
  const [reaction, setReaction] = useState<ReactionType>(post.reaction || null);
  const [likeCount, setLikeCount] = useState(post.likes);
  const [showReactionMenu, setShowReactionMenu] = useState(false);
  const [animationReaction, setAnimationReaction] = useState<ReactionType>(null);

  // Comment State
  const [showComments, setShowComments] = useState(false);
  const [comments, setComments] = useState<Comment[]>(post.commentList || []);
  const [newComment, setNewComment] = useState('');

  // Caption Expansion State
  const [isExpanded, setIsExpanded] = useState(false);

  const isAuthor = currentUser.id === author.id;

  // --- REACTION LOGIC ---
  const handleReactionClick = () => {
    setShowReactionMenu(!showReactionMenu);
  };

  const handleSelectReaction = (type: ReactionType) => {
    if (reaction === type) {
        setReaction(null);
        setLikeCount(prev => Math.max(0, prev - 1));
    } else {
        if (reaction === null) {
            setLikeCount(prev => prev + 1);
        }
        setReaction(type);
        setAnimationReaction(type);
        setTimeout(() => setAnimationReaction(null), 1500);
    }
    setShowReactionMenu(false);
  };

  const getReactionIcon = () => {
      switch (reaction) {
          case 'love': return <span className="text-xl animate-fade-in">❤️</span>;
          case 'wow': return <span className="text-xl animate-fade-in">😮</span>;
          case 'sad': return <span className="text-xl animate-fade-in">😢</span>;
          case 'angry': return <span className="text-xl animate-fade-in">😡</span>;
          case 'celebrate': return <span className="text-xl animate-fade-in">🎉</span>;
          case 'clown': return <span className="text-xl animate-fade-in">🤡</span>;
          case 'dislike': return <span className="text-xl animate-fade-in">👎</span>;
          default: return <HeartIcon className="w-6 h-6 text-textMain hover:text-rose-500 transition-colors" strokeWidth={2.5} />;
      }
  };

  // --- COMMENT LOGIC ---
  const handleToggleComments = () => {
      setShowComments(!showComments);
  };

  const handleSubmitComment = (e: React.FormEvent) => {
      e.preventDefault();
      if (!newComment.trim()) return;

      const comment: Comment = {
          id: `c-${Date.now()}`,
          userId: currentUser.id,
          text: newComment,
          timestamp: new Date().toISOString()
      };

      setComments([...comments, comment]);
      setNewComment('');
  };

  const handleRepostClick = () => {
      if (onRepost) {
          onRepost(post);
      }
  };

  const renderReactionAnimation = () => {
      if (!animationReaction) return null;
      
      const emoji = {
          'love': '❤️',
          'wow': '😮',
          'sad': '😢',
          'angry': '😡',
          'celebrate': '🎉',
          'clown': '🤡',
          'dislike': '👎',
      }[animationReaction];

      return (
          <div className="absolute inset-0 z-[150] flex items-center justify-center pointer-events-none rounded-[24px] overflow-hidden">
             <div className="absolute inset-0 bg-black/10 backdrop-blur-[2px] animate-fade-in"></div>
             <div className="animate-pop text-[100px] drop-shadow-2xl filter relative z-30">
                 {emoji}
             </div>
          </div>
      );
  };

  const shouldShowMore = post.content.length > 100;

  return (
    <div className="bg-surface rounded-[32px] p-5 mb-6 shadow-pop hover:shadow-lg transition-all duration-300 border border-white/50 dark:border-border/60 relative">
      
      <div className="absolute right-5 top-5 z-50">
        <PostOptionsMenu
          post={post}
          isAuthor={isAuthor}
          onDelete={onDelete}
          onEdit={onEdit}
          onPin={onPin}
        />
      </div>

      {/* Repost Header Area */}
      {post.isRepost && (
          <div className="flex items-center gap-2 mb-3 text-textMuted text-[10px] font-black uppercase tracking-widest pl-1">
              <RepostIcon className="w-3.5 h-3.5" />
              <span>Reposted</span>
          </div>
      )}

      {/* Main Header Container */}
      <div className="flex items-center justify-between mb-4 px-1 relative">
        <div className="flex items-center gap-3 pr-12 min-w-0 flex-1">
          <div 
            className="relative cursor-pointer group shrink-0"
            onClick={() => onViewProfile(author.id)}
          >
             <div className="w-11 h-11 rounded-full p-[2px] bg-gradient-to-tr from-primary-500 to-purple-500 group-hover:scale-105 transition-transform">
                <img 
                  src={author.avatarUrl} 
                  alt={author.name} 
                  className="w-full h-full rounded-full object-cover border-2 border-surface shadow-sm" 
                />
             </div>
             {author.id !== currentUser.id && author.connectionStatus === 'connected' && (
                 <div className="absolute -bottom-1 -right-1 bg-surface rounded-full p-0.5 border border-border shadow-sm">
                     <BondedIcon className="w-3 h-3 text-emerald-500" />
                 </div>
             )}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 flex-wrap">
                <h3 
                    className="font-bold text-textMain text-[15px] truncate cursor-pointer hover:underline decoration-primary-500/50"
                    onClick={() => onViewProfile(author.id)}
                >
                    {author.name}
                </h3>
                {!author.isFollowing && author.id !== currentUser.id && onFollow && (
                    <button 
                        onClick={(e) => { e.stopPropagation(); onFollow(author.id); }}
                        className="p-1 rounded-full bg-primary-500/10 text-primary-500 hover:bg-primary-500 hover:text-white transition-all shrink-0"
                    >
                        <PlusIcon className="w-2.5 h-2.5" strokeWidth={4} />
                    </button>
                )}
                {author.connectionStatus === 'pending' && (
                    <span className="text-[9px] font-black text-textMuted bg-surfaceHighlight border border-border px-1.5 py-0.5 rounded-full uppercase tracking-tighter shrink-0">Pending</span>
                )}
                {post.isPinned && (
                    <PinIcon className="w-3.5 h-3.5 text-textMuted rotate-45 shrink-0" />
                )}
            </div>
            <p className="text-textMuted text-[10px] font-bold tracking-tight mt-0.5">
                {formatDistanceToNow(new Date(post.timestamp), { addSuffix: true })}
            </p>
          </div>
        </div>
      </div>

      {/* Post Content Area */}
      <div className="mb-4 relative group">
        {post.imageUrl ? (
            <div className="rounded-[24px] overflow-hidden relative bg-surfaceHighlight/50 border border-border/30">
               {renderReactionAnimation()}
               <img 
                src={post.imageUrl} 
                alt="Post Media" 
                className="w-full h-auto max-h-[700px] object-contain mx-auto" 
               />
            </div>
        ) : (
             <div className="bg-surfaceHighlight rounded-[24px] p-10 min-h-[180px] flex items-center justify-center text-center shadow-inner relative overflow-hidden border border-border/20">
                {renderReactionAnimation()}
                <p className="text-[17px] md:text-lg font-medium text-textMain leading-relaxed relative px-2 italic font-display">
                   "{post.content}"
                </p>
             </div>
        )}
      </div>

      {/* Actions Toolbar */}
      <div className="relative flex items-center justify-between px-1 mb-2 mt-4 min-h-[44px]">
        
        {/* Left: Reaction Picker */}
        <div className="relative">
            {showReactionMenu && (
                <div className="absolute bottom-full left-0 mb-3 bg-surface/90 backdrop-blur-2xl border border-border/50 rounded-full p-2 shadow-pop flex gap-2 z-[210] animate-fade-in overflow-x-auto max-w-[280px] hide-scrollbar">
                    {['❤️', '😮', '😢', '😡', '🎉', '🤡', '👎'].map((emoji, i) => {
                        const types: ReactionType[] = ['love', 'wow', 'sad', 'angry', 'celebrate', 'clown', 'dislike'];
                        return (
                            <button 
                                key={i} 
                                onClick={() => handleSelectReaction(types[i])} 
                                className="w-9 h-9 flex items-center justify-center hover:scale-125 transition-transform text-xl flex-shrink-0"
                            >
                                {emoji}
                            </button>
                        );
                    })}
                </div>
            )}
            <button 
                onClick={handleReactionClick}
                className="transition-all active:scale-95 flex items-center justify-center p-1.5 rounded-full hover:bg-surfaceHighlight"
            >
                {getReactionIcon()}
            </button>
        </div>

        {/* Center: Expand Comments */}
        <div className="absolute left-1/2 -translate-x-1/2">
            <button 
                    onClick={handleToggleComments}
                    className={`
                        transition-all flex items-center gap-1.5 active:scale-95 p-2 rounded-full
                        ${showComments ? 'text-primary-500 bg-primary-50 dark:bg-primary-900/10' : 'text-textMain hover:bg-surfaceHighlight'}
                    `}
            >
                <ChatBubbleIcon className="w-6 h-6" strokeWidth={2.5} />
                {comments.length > 0 && <span className="text-xs font-black">{comments.length}</span>}
            </button>
        </div>

        {/* Right: Repost Toggle */}
        <div>
            <button 
                onClick={handleRepostClick}
                className={`
                    p-2 rounded-full transition-all active:scale-95 
                    ${post.isRepost ? 'text-emerald-500 bg-emerald-500/10' : 'text-textMain hover:bg-surfaceHighlight hover:text-emerald-500'}
                `}
                title="Repost"
            >
                <RepostIcon className="w-6 h-6" strokeWidth={2.5} />
            </button>
        </div>

      </div>

      {/* Reaction Count & Caption Section */}
      <div className="px-1.5 mb-2 relative">
         {likeCount > 0 && (
             <p className="font-black text-textMain text-xs mb-2 tracking-tight">
                 {likeCount.toLocaleString()} {likeCount === 1 ? 'Reaction' : 'Reactions'}
             </p>
         )}
         
         {post.imageUrl && (
             <div className="relative">
                <p className={`text-textMain text-sm leading-relaxed ${!isExpanded ? 'line-clamp-2' : ''}`}>
                    <span className="font-bold mr-1.5">{author.name}</span>
                    <span className="text-textMuted font-medium">{post.content}</span>
                </p>
                {shouldShowMore && (
                    <button 
                        onClick={() => setIsExpanded(!isExpanded)}
                        className="text-primary-500 text-[10px] font-black uppercase tracking-widest mt-1.5 focus:outline-none hover:underline"
                    >
                        {isExpanded ? 'Show less' : 'Read more'}
                    </button>
                )}
             </div>
         )}
      </div>

      {/* Comments List & Input Section */}
      {showComments && (
          <div className="mt-5 pt-5 border-t border-border/50 animate-slide-up relative">
              <div className="space-y-4 max-h-[250px] overflow-y-auto mb-5 pr-1.5 hide-scrollbar">
                  {comments.length === 0 ? (
                      <div className="flex flex-col items-center py-6 text-center text-textMuted/40">
                          <ChatBubbleIcon className="w-8 h-8 mb-2 opacity-20" />
                          <p className="text-xs font-bold italic">No comments yet. Start the conversation!</p>
                      </div>
                  ) : (
                      comments.map(comment => {
                          const commentUser = users.find(u => u.id === comment.userId);
                          return (
                              <div key={comment.id} className="flex gap-3">
                                  <img 
                                    src={commentUser?.avatarUrl || currentUser.avatarUrl} 
                                    className="w-8 h-8 rounded-full object-cover border border-border shrink-0" 
                                    alt="Commenter"
                                  />
                                  <div className="flex-1 bg-surfaceHighlight/50 rounded-2xl p-3 px-4 shadow-sm border border-border/20">
                                      <div className="flex justify-between items-center mb-0.5">
                                          <p className="text-xs font-black text-textMain">{commentUser?.name || 'User'}</p>
                                          <span className="text-[9px] font-bold text-textMuted opacity-60">
                                              {formatDistanceToNow(new Date(comment.timestamp), { addSuffix: false })}
                                          </span>
                                      </div>
                                      <p className="text-sm text-textMain/90 leading-normal">{comment.text}</p>
                                  </div>
                              </div>
                          );
                      })
                  )}
              </div>

              <form onSubmit={handleSubmitComment} className="flex items-center gap-2 group">
                  <div className="shrink-0 w-8 h-8 rounded-full overflow-hidden border border-border">
                    <img src={currentUser.avatarUrl} className="w-full h-full object-cover" alt="Me" />
                  </div>
                  <div className="flex-1 relative">
                    <input 
                        type="text" 
                        value={newComment}
                        onChange={(e) => setNewComment(e.target.value)}
                        placeholder="Say something nice..."
                        className="w-full bg-surfaceHighlight border border-border rounded-full py-2.5 px-4 text-sm text-textMain placeholder-textMuted focus:outline-none focus:border-primary-500/50 focus:bg-surfaceHighlight transition-all"
                    />
                    <button 
                        type="submit" 
                        disabled={!newComment.trim()}
                        className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-primary-500 hover:bg-primary-50 rounded-full disabled:opacity-0 disabled:scale-50 transition-all duration-300"
                    >
                        <SendIcon className="w-4 h-4" />
                    </button>
                  </div>
              </form>
          </div>
      )}
    </div>
  );
};

export default PostCard;