
import { useState, useEffect } from 'react';
import { onAuthStateChanged, User as FirebaseUser, signOut } from 'firebase/auth';
import { doc, onSnapshot } from 'firebase/firestore';
import { auth, db } from '../firebaseConfig';
import { User } from '../types';
import { createNewUserProfile } from '../services/firestore';

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser: FirebaseUser | null) => {
      if (firebaseUser) {
        const userRef = doc(db, 'users', firebaseUser.uid);
        
        const unsubProfile = onSnapshot(userRef, async (snapshot) => {
          if (snapshot.exists()) {
            setUser({ id: snapshot.id, ...snapshot.data() } as User);
            if (localStorage.getItem('pendingUserProfile')) {
              localStorage.removeItem('pendingUserProfile');
            }
          } else {
            // User exists in Auth, but not in Firestore. Create the profile now.
            const pendingProfileRaw = localStorage.getItem('pendingUserProfile');
            if (pendingProfileRaw) {
              try {
                const { name, username } = JSON.parse(pendingProfileRaw);
                // Create the profile now that we are in a stable auth context
                await createNewUserProfile(firebaseUser, name, username);
                // The onSnapshot listener will be called again with the new data.
                localStorage.removeItem('pendingUserProfile'); // Clean up
              } catch (createError) {
                console.error("Failed to create user profile from auth hook:", createError);
                // If profile creation fails, sign the user out to prevent an inconsistent state
                signOut(auth);
              }
            } else {
              // This can happen if a user is deleted from Firestore but not Auth.
              // Signing them out is a safe way to handle it.
              console.warn("User authenticated but no profile document found and no pending profile data.");
              signOut(auth);
            }
          }
          setLoading(false);
        }, (error) => {
            console.error("Error in user profile snapshot:", error);
            setLoading(false);
            signOut(auth);
        });
        return () => unsubProfile();
      } else {
        // User is signed out
        setUser(null);
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  return { user, loading };
}
