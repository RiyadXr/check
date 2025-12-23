
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import Navigation from './components/Navigation';
import Home from './Home';
import ChatSidebar from './components/ChatSidebar';
import ChatWindow from './components/ChatWindow';
import Profile from './components/Profile';
import CreatePostModal from './CreatePostModal';
import CreateStoryModal from './CreateStoryModal';
import EditProfileModal from './components/EditProfileModal';
import BondRequestsModal from './components/BondRequestsModal';
import StoryViewer from './components/StoryViewer';
import Explore from './components/Explore';
import Notifications from './components/Notifications';
import Settings from './components/Settings';
import MessageInput from './components/MessageInput';
import { Conversation, Message, Post, User, Notification, Story, StoryPrivacy } from './types';
import { 
  useUsers, 
  useConversations, 
  usePosts, 
  useStories, 
  useNotifications 
} from './hooks/useFirestoreData';
import { 
  sendMessage, 
  updateMessage, 
  unsendMessage, 
  reactToMessage,
  startChat,
  updateConversationStatus,
  setConversationTheme,
  createPost,
  updatePost,
  deletePost,
  pinPost,
  repost,
  createStory
} from './services/firestore';

const CHITHI_TONE_URL = 'https://res.cloudinary.com/dgz0hwuyo/video/upload/v1766501078/audio_76f254e734-1_1_srazg2.mp3';
const TONE_1_URL = 'https://res.cloudinary.com/dgz0hwuyo/video/upload/v1766480116/new-notification-024-370048_1_gwsd6a.mp3';
const TONE_2_URL = 'https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3';
const TONE_3_URL = 'https://res.cloudinary.com/dgz0hwuyo/video/upload/v1766480210/bell-notification-337658_1_hjkh99.mp3';

type ViewState = 'home' | 'explore' | 'messages' | 'profile' | 'notifications' | 'settings';
export type NotificationTone = 'chithi' | 'tone1' | 'tone2' | 'tone3' | 'mute';
export type AppTheme = 'light' | 'dark' | 'rosie' | 'leaf';

interface MainAppProps {
  currentUser: User;
}

const MainApp: React.FC<MainAppProps> = ({ currentUser }) => {
  const [currentView, setCurrentView] = useState<ViewState>('home');
  
  // Fetch real-time data from Firebase using custom hooks
  const { users, loading: usersLoading } = useUsers();
  const { conversations, loading: conversationsLoading } = useConversations(currentUser?.id);
  const { posts, loading: postsLoading } = usePosts();
  const { stories, loading: storiesLoading } = useStories();
  const { notifications, loading: notificationsLoading } = useNotifications(currentUser?.id);
  
  const [selectedConversationId, setSelectedConversationId] = useState<string | null>(null);
  const [selectedUserProfileId, setSelectedUserProfileId] = useState<string | null>(null);

  const [isCreatePostOpen, setIsCreatePostOpen] = useState(false);
  const [editingPost, setEditingPost] = useState<Post | null>(null);
  
  const [isCreateStoryOpen, setIsCreateStoryOpen] = useState(false);
  const [viewingStoryUserId, setViewingStoryUserId] = useState<string | null>(null);

  const [isEditProfileOpen, setIsEditProfileOpen] = useState(false);
  const [isBondRequestsOpen, setIsBondRequestsOpen] = useState(false);

  // State lifted for floating MessageInput
  const [replyingTo, setReplyingTo] = useState<Message | null>(null);
  const [editingMessage, setEditingMessage] = useState<Message | null>(null);
  const [messageInputHeight, setMessageInputHeight] = useState(0);

  const [currentTheme, setCurrentTheme] = useState<AppTheme>(() => (localStorage.getItem('appTheme') as AppTheme) || 'light');
  const [notificationTone, setNotificationTone] = useState<NotificationTone>(() => (localStorage.getItem('notificationTone') as NotificationTone) || 'chithi');

  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('dark');
    root.removeAttribute('data-theme');
    if (currentTheme === 'dark') root.classList.add('dark');
    else if (currentTheme === 'rosie') root.setAttribute('data-theme', 'rosie');
    else if (currentTheme === 'leaf') root.setAttribute('data-theme', 'leaf');
    localStorage.setItem('appTheme', currentTheme);
  }, [currentTheme]);

  const playNotificationSound = useCallback((tone: NotificationTone = notificationTone) => {
    if (tone === 'mute') return;
    let url = CHITHI_TONE_URL;
    if (tone === 'tone1') url = TONE_1_URL;
    if (tone === 'tone2') url = TONE_2_URL;
    if (tone === 'tone3') url = TONE_3_URL;
    
    new Audio(url).play().catch(console.error);
  }, [notificationTone]);

  const handleStartChat = async (targetUser: User) => {
    if (!currentUser) return;
    const convId = await startChat(currentUser, targetUser, conversations);
    setSelectedConversationId(convId);
    setCurrentView('messages');
  };

  const handleSendMessage = async (text: string, replyToId?: string) => {
    if (!selectedConversationId || !currentUser) return;
    setReplyingTo(null);
    await sendMessage(selectedConversationId, currentUser.id, text, replyToId);
  };

  const handleUpdateMessage = async (messageId: string, text: string) => {
    if (!selectedConversationId) return;
    setEditingMessage(null);
    await updateMessage(selectedConversationId, messageId, text);
  };

  const handleUnsendMessage = async (messageId: string, convId: string) => {
    await unsendMessage(convId, messageId);
  };
  
  const handleReactMessage = async (messageId: string, emoji: string, convId: string) => {
    if (!currentUser) return;
    await reactToMessage(convId, messageId, currentUser.id, emoji);
  };

  const hasUnreadMessages = conversations.some(conv => conv.messages.some(m => !m.read && m.senderId !== currentUser?.id));

  const activeStories = useMemo(() => stories.filter(s => new Date(s.expiresAt) > new Date()).sort((a,b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()), [stories]);

  
  const handleCreatePost = async (content: string, imageUrl?: string) => {
    if (!currentUser) return;
    await createPost(currentUser.id, content, imageUrl);
  };

  const handleUpdatePost = async (postId: string, content: string, imageUrl?: string) => {
    await updatePost(postId, content, imageUrl);
    setEditingPost(null);
    setIsCreatePostOpen(false);
  };

  const handleDeletePost = async (postId: string) => {
    if (window.confirm('Are you sure you want to delete this post?')) {
      await deletePost(postId);
    }
  };

  const handleOpenEditPost = (post: Post) => {
    setEditingPost(post);
    setIsCreatePostOpen(true);
  };
  
  const handleCreateStory = async (type: 'text' | 'image', content: string, styles?: any, privacy?: StoryPrivacy) => {
    if (!currentUser) return;
    await createStory(currentUser.id, type, content, styles, privacy);
    setIsCreateStoryOpen(false);
  };

  const isLoading = usersLoading || conversationsLoading || postsLoading || storiesLoading || notificationsLoading;

  if (isLoading) {
    return <div className="w-full h-full flex items-center justify-center bg-background text-textMain"><p>Loading your space...</p></div>;
  }
  
  const profileUser = selectedUserProfileId ? users.find(u => u.id === selectedUserProfileId) || currentUser : currentUser;
  const isChatOpen = currentView === 'messages' && selectedConversationId !== null;
  const isAnyModalOpen = isCreatePostOpen || isCreateStoryOpen || isEditProfileOpen || isBondRequestsOpen || !!viewingStoryUserId;

  return (
    <div className="fixed inset-0 w-full h-full bg-background text-textMain flex overflow-hidden font-sans transition-colors duration-300">
      <Navigation 
        currentView={currentView} 
        onChangeView={(view) => { setCurrentView(view); if (view !== 'messages') setSelectedConversationId(null); if (view === 'profile') setSelectedUserProfileId(null); }} 
        hideMobileDock={isChatOpen || isAnyModalOpen}
        onOpenCreatePost={() => setIsCreatePostOpen(true)}
        hasUnreadMessages={hasUnreadMessages}
        currentUser={currentUser}
      />

      <div className="flex-1 flex flex-col relative overflow-hidden h-full">
        {currentView === 'home' && <Home />}
        {currentView === 'explore' && <Explore users={users} posts={posts} currentUser={currentUser} onConnect={(id) => {}} onViewProfile={(id) => { setSelectedUserProfileId(id); setCurrentView('profile'); }} />}
        {currentView === 'notifications' && <Notifications users={users} onViewProfile={(id) => { setSelectedUserProfileId(id); setCurrentView('profile'); }} notifications={notifications} onGoBack={() => setCurrentView('home')} />}
        {currentView === 'settings' && <Settings onGoBack={() => setCurrentView('profile')} currentTheme={currentTheme} onThemeChange={setCurrentTheme} user={currentUser} />}
        {currentView === 'profile' && <Profile user={profileUser} currentUser={currentUser} isCurrentUser={profileUser.id === currentUser.id} posts={posts.filter(p => p.userId === profileUser.id)} onConnect={(id) => {}} onFollow={(id) => {}} onGoBack={() => { setSelectedUserProfileId(null); setCurrentView('home'); }} showBackButton={!!selectedUserProfileId} onOpenSettings={() => setCurrentView('settings')} onOpenEditProfile={() => setIsEditProfileOpen(true)} onOpenBondRequests={() => setIsBondRequestsOpen(true)} onStartChat={handleStartChat} users={users} onDeletePost={handleDeletePost} onEditPost={handleOpenEditPost} onPinPost={(id) => pinPost(id, posts.find(p=>p.id===id)?.isPinned || false)} onRepost={(p) => repost(p, currentUser)} />}
        {currentView === 'messages' && (
          <div className="flex h-full w-full">
            <div className={`${selectedConversationId ? 'hidden md:flex' : 'flex'} w-full md:w-auto h-full z-20`}>
              <ChatSidebar 
                conversations={conversations} 
                onSelectConversation={setSelectedConversationId} 
                selectedConversationId={selectedConversationId} 
                onStartChat={handleStartChat} 
                users={users}
                currentUser={currentUser}
                currentTone={notificationTone}
                onToneChange={(t) => { setNotificationTone(t); playNotificationSound(t); localStorage.setItem('notificationTone', t); }}
              />
            </div>
            <div className={`${!selectedConversationId ? 'hidden md:flex' : 'flex'} flex-1 h-full bg-background relative border-l border-border transition-colors duration-300`}>
              {selectedConversationId ? (
                <ChatWindow
                  key={selectedConversationId}
                  conversation={conversations.find(c => c.id === selectedConversationId)!}
                  onGoBack={() => setSelectedConversationId(null)}
                  currentUser={currentUser}
                  onUpdateStatus={updateConversationStatus}
                  onSetTheme={(theme) => setConversationTheme(selectedConversationId, theme)}
                  inputHeight={messageInputHeight}
                  onReply={setReplyingTo}
                  onEdit={setEditingMessage}
                  onUnsend={(msgId) => handleUnsendMessage(msgId, selectedConversationId!)}
                  onReact={(msgId, emoji) => handleReactMessage(msgId, emoji, selectedConversationId!)}
                  onViewMainProfile={(userId) => {
                    setSelectedUserProfileId(userId);
                    setCurrentView('profile');
                  }}
                />
              ) : (
                <div className="hidden md:flex flex-col items-center justify-center h-full w-full bg-background opacity-60"><div className="p-6 rounded-full bg-surface border border-border mb-4"><span className="text-5xl">📨</span></div><h2 className="text-xl font-bold text-textMain">Select a chat</h2></div>
              )}
            </div>
          </div>
        )}
      </div>

      <CreatePostModal isOpen={isCreatePostOpen} onClose={() => {setIsCreatePostOpen(false); setEditingPost(null);}} currentUser={currentUser} onCreatePost={handleCreatePost} onUpdatePost={handleUpdatePost} editPostData={editingPost} />
      <CreateStoryModal isOpen={isCreateStoryOpen} onClose={() => setIsCreateStoryOpen(false)} currentUser={currentUser} onCreateStory={handleCreateStory} />
      <EditProfileModal isOpen={isEditProfileOpen} onClose={() => setIsEditProfileOpen(false)} currentUser={currentUser} onUpdateProfile={() => {}} />
      <BondRequestsModal isOpen={isBondRequestsOpen} onClose={() => setIsBondRequestsOpen(false)} users={users} currentUser={currentUser} onAcceptBond={() => {}} onRejectBond={() => {}} onAcceptFollow={() => {}} onRejectFollow={() => {}} />
      {viewingStoryUserId && <StoryViewer user={users.find(u => u.id === viewingStoryUserId)!} stories={activeStories.filter(s => s.userId === viewingStoryUserId)} initialStoryIndex={0} onClose={() => setViewingStoryUserId(null)} onStoryViewed={() => {}} currentUser={currentUser} />}

      {isChatOpen && (
        <MessageInput
          key={selectedConversationId}
          onSendMessage={handleSendMessage}
          replyingTo={replyingTo}
          onCancelReply={() => setReplyingTo(null)}
          editingMessage={editingMessage}
          onUpdateMessage={handleUpdateMessage}
          onCancelEdit={() => setEditingMessage(null)}
          onHeightChange={setMessageInputHeight}
        />
      )}
    </div>
  );
};

export default MainApp;
