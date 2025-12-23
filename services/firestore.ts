
import { 
    doc, 
    collection, 
    addDoc, 
    setDoc, 
    updateDoc, 
    deleteDoc,
    arrayUnion,
    arrayRemove,
    serverTimestamp,
    query,
    where,
    getDocs,
    writeBatch,
    limit
} from 'firebase/firestore';
import { 
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signOut,
    UserCredential
} from 'firebase/auth';
import { auth, db } from '../firebaseConfig';
import { User, Post, StoryPrivacy } from '../types';

// --- NEW AUTHENTICATION FUNCTIONS ---

export const isUsernameAvailable = async (username: string): Promise<boolean> => {
    const q = query(collection(db, 'users'), where('username', '==', username), limit(1));
    const querySnapshot = await getDocs(q);
    return querySnapshot.empty;
};

export const createNewUserProfile = async (firebaseUser: UserCredential['user'], name: string, username: string) => {
    const batch = writeBatch(db);
    const userRef = doc(db, 'users', firebaseUser.uid);
    
    // Explicitly define every field for the new user profile to ensure data consistency
    const newUserProfile: Omit<User, 'id'> = {
        name,
        username,
        avatarUrl: firebaseUser.photoURL || `https://avatar.vercel.sh/${firebaseUser.uid}.png?text=${encodeURIComponent(name.substring(0,1))}`,
        isOnline: true,
        lastSeen: new Date().toISOString(),
        createdAt: serverTimestamp(),
        bio: 'Just joined Chithi+! ✨',
        followers: 0,
        following: 0,
        bonds: 0,
        isPrivate: false,
        connectionStatus: 'none',
        isFollowing: false,
        followRequestSent: false,
        incomingBondRequest: false,
        incomingFollowRequest: false,
        coverUrl: `https://images.unsplash.com/photo-1579546929518-9e396f3cc809?w=1000&q=80`,
        links: [],
    };

    batch.set(userRef, newUserProfile);
    await batch.commit();
};

export const signUpWithEmail = async (email: string, password: string) => {
    // This function now ONLY handles the auth part.
    // Profile creation is deferred to the onAuthStateChanged listener in useAuth.ts
    // to prevent a race condition that causes the "insufficient permissions" error.
    return await createUserWithEmailAndPassword(auth, email, password);
};

export const signInWithEmail = async (email: string, password: string) => {
    return await signInWithEmailAndPassword(auth, email, password);
};

export const signOutUser = async () => {
    await signOut(auth);
};

// --- CHAT / CONVERSATION FUNCTIONS ---

export const startChat = async (currentUser: User, targetUser: User, conversations: any[]): Promise<string> => {
    // Check if a conversation already exists
    let existingConv = conversations.find(c => 
        c.participants.length === 2 && c.participants.some((p: User) => p.id === targetUser.id) && c.participants.some((p: User) => p.id === currentUser.id)
    );

    if (existingConv) {
        return existingConv.id;
    }

    // Create a new conversation
    const newConvRef = await addDoc(collection(db, 'conversations'), {
        participantIds: [currentUser.id, targetUser.id],
        participants: [
            { id: currentUser.id, name: currentUser.name, avatarUrl: currentUser.avatarUrl },
            { id: targetUser.id, name: targetUser.name, avatarUrl: targetUser.avatarUrl }
        ],
        lastMessageTimestamp: serverTimestamp(),
        theme: 'default'
    });

    return newConvRef.id;
};

export const sendMessage = async (convId: string, senderId: string, text: string, replyToId?: string) => {
    const messagesColRef = collection(db, 'conversations', convId, 'messages');
    await addDoc(messagesColRef, {
        senderId,
        text,
        timestamp: serverTimestamp(),
        read: false,
        replyToId: replyToId || null,
    });
    await updateDoc(doc(db, 'conversations', convId), {
        lastMessageTimestamp: serverTimestamp()
    });
};

export const updateMessage = async (convId: string, messageId: string, text: string) => {
    const messageRef = doc(db, 'conversations', convId, 'messages', messageId);
    await updateDoc(messageRef, { text, isEdited: true });
};

export const unsendMessage = async (convId: string, messageId: string) => {
    const messageRef = doc(db, 'conversations', convId, 'messages', messageId);
    await deleteDoc(messageRef);
};

export const reactToMessage = async (convId: string, messageId: string, userId: string, emoji: string) => {
    const messageRef = doc(db, 'conversations', convId, 'messages', messageId);
    // This is a simplified reaction system. A more robust one might check for existing reactions first.
    await updateDoc(messageRef, {
        reactions: arrayUnion({ userId, type: emoji })
    });
};

export const updateConversationStatus = async (convId: string, status: 'active' | 'blocked' | 'request') => {
    await updateDoc(doc(db, 'conversations', convId), { status });
};

export const setConversationTheme = async (convId: string, theme: string) => {
    await updateDoc(doc(db, 'conversations', convId), { theme });
};

// --- POST FUNCTIONS ---

export const createPost = async (userId: string, content: string, imageUrl?: string) => {
    await addDoc(collection(db, 'posts'), {
        userId,
        content,
        imageUrl: imageUrl || null,
        likes: 0,
        comments: 0,
        timestamp: serverTimestamp(),
        reaction: null,
        isPinned: false,
        isRepost: false,
    });
};

export const updatePost = async (postId: string, content: string, imageUrl?: string) => {
    await updateDoc(doc(db, 'posts', postId), {
        content,
        imageUrl: imageUrl !== undefined ? imageUrl : null,
    });
};

export const deletePost = async (postId: string) => {
    await deleteDoc(doc(db, 'posts', postId));
};

export const pinPost = async (postId: string, currentPinStatus: boolean) => {
    await updateDoc(doc(db, 'posts', postId), { isPinned: !currentPinStatus });
};

export const repost = async (post: Post, currentUser: User) => {
    await addDoc(collection(db, 'posts'), {
        userId: currentUser.id,
        content: `Reposted from ${post.userId}`,
        imageUrl: post.imageUrl || null,
        likes: 0,
        comments: 0,
        timestamp: serverTimestamp(),
        isRepost: true,
        originalPostId: post.id,
    });
};

// --- STORY FUNCTIONS ---

export const createStory = async (userId: string, type: 'text' | 'image', content: string, styles?: any, privacy: StoryPrivacy = 'public') => {
    await addDoc(collection(db, 'stories'), {
        userId,
        type,
        content,
        styles: styles || null,
        privacy,
        timestamp: serverTimestamp(),
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
        viewedBy: []
    });
};
