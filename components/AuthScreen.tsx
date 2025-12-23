
import React, { useState } from 'react';
import LogoIcon from './icons/LogoIcon';
import SignUpFlow from './SignUpFlow';
import { signInWithEmail } from '../services/firestore';

const AuthScreen: React.FC = () => {
  const [mode, setMode] = useState<'welcome' | 'signup' | 'signin'>('welcome');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    try {
      await signInWithEmail(email, password);
      // No need to handle success, the useAuth hook will automatically update the UI
    } catch (err: any) {
      // Improved error handling
      switch (err.code) {
        case 'auth/user-not-found':
        case 'auth/wrong-password':
        case 'auth/invalid-credential':
          setError('Invalid email or password. Please try again.');
          break;
        case 'auth/invalid-email':
          setError('Please enter a valid email address.');
          break;
        default:
          setError('Failed to sign in. Please check your credentials.');
          console.error('Sign-in error:', err);
      }
      setIsLoading(false);
    }
  };

  const renderContent = () => {
    if (mode === 'signup') {
      return <SignUpFlow onBack={() => setMode('welcome')} />;
    }

    if (mode === 'signin') {
      return (
        <div className="w-full max-w-sm animate-fade-in">
          <h2 className="text-2xl font-bold text-center text-textMain mb-2">Welcome Back!</h2>
          <p className="text-sm text-textMuted text-center mb-6">Sign in to continue your conversations.</p>
          
          <form onSubmit={handleSignIn} className="space-y-4">
            <input 
              type="email" 
              placeholder="Email" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-surfaceHighlight border border-border rounded-lg px-4 py-3 text-textMain focus:outline-none focus:border-primary-500"
            />
            <input 
              type="password" 
              placeholder="Password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-surfaceHighlight border border-border rounded-lg px-4 py-3 text-textMain focus:outline-none focus:border-primary-500"
            />
            {error && <p className="text-xs text-rose-500 text-center">{error}</p>}
            <button 
              type="submit" 
              disabled={isLoading}
              className="w-full py-3 bg-primary-600 text-white font-bold rounded-lg hover:bg-primary-500 transition-colors disabled:opacity-50"
            >
              {isLoading ? 'Signing In...' : 'Sign In'}
            </button>
          </form>
          
          <button onClick={() => setMode('welcome')} className="text-xs text-textMuted hover:text-textMain mt-4 w-full">
            Back to welcome
          </button>
        </div>
      );
    }
    
    // Welcome mode
    return (
      <div className="flex flex-col items-center text-center animate-fade-in">
        <div className="bg-gradient-to-tr from-primary-600 to-purple-400 text-white p-4 rounded-3xl shadow-lg shadow-purple-900/20 mb-6">
          <LogoIcon className="w-10 h-10" />
        </div>
        <h1 className="text-4xl font-extrabold text-textMain font-display">Welcome to Chithi+</h1>
        <p className="text-textMuted mt-2 max-w-xs">The modern way to connect, share, and bond with your circle.</p>
        
        <div className="mt-8 w-full max-w-xs space-y-3">
          <button 
            onClick={() => setMode('signup')}
            className="w-full py-3 bg-primary-600 text-white font-bold rounded-lg hover:bg-primary-500 transition-transform hover:scale-105 active:scale-100"
          >
            Create Account
          </button>
        </div>
        
        <p className="text-xs text-textMuted mt-6">
          Already have an account? <button onClick={() => setMode('signin')} className="font-bold text-primary-500 hover:underline">Sign In</button>
        </p>
      </div>
    );
  };

  return (
    <div className="w-full h-full flex items-center justify-center bg-background p-4">
      {renderContent()}
    </div>
  );
};

export default AuthScreen;