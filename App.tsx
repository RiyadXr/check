
import React from 'react';
import { useAuth } from './hooks/useAuth';
import AuthScreen from './components/AuthScreen';
import MainApp from './MainApp';

const App: React.FC = () => {
  const { user: currentUser, loading: authLoading } = useAuth();

  if (authLoading) {
    return <div className="w-full h-full flex items-center justify-center bg-background text-textMain"><p>Loading Chithi+...</p></div>;
  }

  if (!currentUser) {
    return <AuthScreen />;
  }

  // Once authenticated, render the main application and pass the user object.
  // All data fetching is now handled within MainApp.
  return <MainApp currentUser={currentUser} />;
};

export default App;
