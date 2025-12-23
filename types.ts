
export interface UserLink {
  id: string;
  url: string;
  label: string;
}

export interface User {
  id: string;
  name: string;
  username: string;
  avatarUrl: string;
  isOnline: boolean;
  lastSeen?: string;
  bio?: string;
  followers?: number;
  following?: number;
  connectionStatus?: 'none' | 'pending' | 'connected';
  isFollowing?: boolean;
  followRequestSent?: boolean; // For private profiles
  incomingBondRequest?: boolean; // For bond requests received
  incomingFollowRequest?: boolean; // For follow requests received (private profile)
  coverUrl?: string;
  bonds?: number;
  links?: UserLink[];
  isPrivate?: boolean;
  createdAt?: any;
}

export interface MessageReaction {
  userId: string;
  type: string;
}

export interface Message {
  id: string;
  text: string;
  timestamp: string;
  senderId: string;
  read?: boolean;
  replyToId?: string;
  isEdited?: boolean;
  reactions?: MessageReaction[];
}

export interface Conversation {
  id:string;
  participants: User[];
  messages: Message[];
  status?: 'active' | 'request' | 'blocked';
  initiatorId?: string;
  theme?: string; // e.g., 'default', 'sunset', 'ocean'
}

export interface Comment {
  id: string;
  userId: string;
  text: string;
  timestamp: string;
}

export type ReactionType = 'love' | 'dislike' | 'sad' | 'celebrate' | 'angry' | 'wow' | 'clown' | null;

export interface Post {
  id: string;
  userId: string;
  content: string;
  imageUrl?: string;
  likes: number; // Used for total reaction count
  comments: number; // Display count
  timestamp: string;
  reaction?: ReactionType; // Current user's reaction
  commentList?: Comment[];
  isPinned?: boolean;
  isRepost?: boolean;
}

export interface Notification {
  id: string | number;
  type: 'like' | 'follow' | 'comment';
  userId: string;
  content: string;
  time: string;
  read: boolean;
}

export type StoryType = 'image' | 'text';
export type StoryPrivacy = 'public' | 'bonded' | 'custom';

export interface Story {
  id: string;
  userId: string;
  type: StoryType;
  content: string; // Image URL or Text content
  styles?: {
    background: string; // Gradient or solid color
    fontFamily?: string;
    textColor?: string;
  };
  timestamp: string;
  expiresAt: string;
  privacy: StoryPrivacy;
  viewed?: boolean;
}