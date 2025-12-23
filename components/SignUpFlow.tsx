
import React, { useState } from 'react';
import { signUpWithEmail, isUsernameAvailable } from '../services/firestore';
import CloseIcon from './icons/CloseIcon';

interface SignUpFlowProps {
  onBack: () => void;
}

const SignUpFlow: React.FC<SignUpFlowProps> = ({ onBack }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      // 1. Generate base username from name
      const baseUsername = name.trim().toLowerCase().replace(/\s+/g, '').replace(/[^a-z0-9]/g, '');
      if (!baseUsername || baseUsername.length < 3) {
        setError("Please enter a valid name (at least 3 letters).");
        setIsLoading(false);
        return;
      }

      // 2. Find a unique username by appending random numbers
      let finalUsername = '';
      let attempts = 0;
      while (attempts < 5) { // Try up to 5 times
        const randomSuffix = Math.floor(100 + Math.random() * 900); // 3-digit random number
        const potentialUsername = `@${baseUsername}${randomSuffix}`;
        const available = await isUsernameAvailable(potentialUsername);
        if (available) {
          finalUsername = potentialUsername;
          break;
        }
        attempts++;
      }

      // 3. Fallback if 5 attempts fail
      if (!finalUsername) {
        finalUsername = `@${baseUsername}${Date.now().toString().slice(-4)}`;
        const available = await isUsernameAvailable(finalUsername);
        if (!available) {
          setError("Could not generate a unique username. Please try a different name.");
          setIsLoading(false);
          return;
        }
      }
      
      // 4. Store profile data and create the auth account.
      // The user profile document will be created by the `useAuth` hook listener
      // to prevent a race condition with auth state propagation.
      localStorage.setItem('pendingUserProfile', JSON.stringify({ name, username: finalUsername }));
      await signUpWithEmail(email, password);
      // Success is handled by the useAuth hook which listens for auth state changes

    } catch (err: any) {
      // Greatly improved error handling to give specific feedback
      localStorage.removeItem('pendingUserProfile'); // Clean up on error
      switch (err.code) {
        case 'auth/email-already-in-use':
          setError('This email is already in use. Please sign in or use a different email.');
          break;
        case 'auth/weak-password':
          setError('Password is too weak. It should be at least 8 characters long.');
          break;
        case 'auth/invalid-email':
          setError('Please enter a valid email address.');
          break;
        case 'auth/operation-not-allowed':
          setError('Signup is currently disabled. Please contact support.');
          console.error("SIGN-UP FAILED: The Email/Password sign-in provider is likely disabled in your Firebase project's Authentication settings.");
          break;
        default:
          setError("An unexpected error occurred. Please try again.");
          console.error("Signup error:", err);
      }
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
        <div className="bg-surface rounded-2xl p-6 w-full max-w-sm relative shadow-pop">
            <button onClick={onBack} className="absolute top-4 right-4 p-2 rounded-full hover:bg-surfaceHighlight text-textMuted">
              <CloseIcon className="w-5 h-5" />
            </button>
            
            <div className="mt-8">
                <h2 className="text-xl font-bold text-center text-textMain mb-2">Create your account</h2>
                <p className="text-sm text-textMuted text-center mb-6">Join Chithi+ to connect with your circle.</p>
                
                <form onSubmit={handleSubmit} className="space-y-4">
                  <input 
                    type="text" 
                    placeholder="Full Name" 
                    value={name} 
                    onChange={(e) => setName(e.target.value)} 
                    required 
                    className="w-full bg-surfaceHighlight border border-border rounded-lg px-4 py-3 text-textMain focus:outline-none focus:border-primary-500" 
                  />
                  <input 
                    type="email" 
                    placeholder="Email" 
                    value={email} 
                    onChange={(e) => setEmail(e.target.value)} 
                    required 
                    className="w-full bg-surfaceHighlight border border-border rounded-lg px-4 py-3 text-textMain focus:outline-none focus:border-primary-500" 
                  />
                  <input 
                    type="password" 
                    placeholder="Password (8+ characters)" 
                    value={password} 
                    onChange={(e) => setPassword(e.target.value)} 
                    required 
                    minLength={8} 
                    className="w-full bg-surfaceHighlight border border-border rounded-lg px-4 py-3 text-textMain focus:outline-none focus:border-primary-500" 
                  />
                  
                  {error && <p className="text-xs text-rose-500 text-center pt-1">{error}</p>}
                  
                  <button 
                    type="submit" 
                    disabled={isLoading} 
                    className="w-full py-3 bg-primary-600 text-white font-bold rounded-lg hover:bg-primary-500 transition-colors disabled:opacity-50"
                  >
                    {isLoading ? 'Creating Account...' : 'Create Account'}
                  </button>
                </form>
            </div>
        </div>
    </div>
  );
};

export default SignUpFlow;
