
import React, { useState } from 'react';
import { User } from '../types';
import CloseIcon from './icons/CloseIcon';
import CheckIcon from './icons/CheckIcon';
import PlusIcon from './icons/PlusIcon';
import BondedIcon from './icons/BondedIcon';
import UserIcon from './icons/UserIcon';

interface BondRequestsModalProps {
  isOpen: boolean;
  onClose: () => void;
  users: User[];
  currentUser: User;
  onAcceptBond: (userId: string) => void;
  onRejectBond: (userId: string) => void;
  onAcceptFollow: (userId: string) => void;
  onRejectFollow: (userId: string) => void;
}

const BondRequestsModal: React.FC<BondRequestsModalProps> = ({ 
    isOpen, 
    onClose, 
    users, 
    currentUser,
    onAcceptBond, 
    onRejectBond,
    onAcceptFollow,
    onRejectFollow 
}) => {
  const [activeTab, setActiveTab] = useState<'bonds' | 'follows'>('bonds');

  const pendingBondRequests = users.filter(u => u.incomingBondRequest);
  const pendingFollowRequests = users.filter(u => u.incomingFollowRequest);

  // If user is private, show tabs. If public, mostly just bonds unless we want to allow follow requests anyway.
  // Assuming follows are auto-accepted for public profiles, so this tab is mainly for private.
  const showFollowTab = currentUser.isPrivate;

  if (!isOpen) return null;

  const renderList = (
      requests: User[], 
      onAccept: (id: string) => void, 
      onReject: (id: string) => void,
      emptyMessage: string
  ) => {
      if (requests.length === 0) {
          return (
            <div className="flex flex-col items-center justify-center py-10 text-textMuted opacity-60">
                <p className="font-medium">{emptyMessage}</p>
            </div>
          );
      }

      return requests.map(user => (
        <div key={user.id} className="flex items-center justify-between bg-surfaceHighlight p-3 rounded-2xl border border-border/50">
            <div className="flex items-center gap-3">
                <img src={user.avatarUrl} className="w-10 h-10 rounded-full object-cover border border-border" />
                <div>
                    <p className="font-bold text-textMain text-sm">{user.name}</p>
                    <p className="text-[11px] text-textMuted">{user.username}</p>
                </div>
            </div>
            <div className="flex gap-2">
                <button 
                    onClick={() => onReject(user.id)}
                    className="p-2 rounded-full bg-surface border border-border text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/20 transition-colors"
                    title="Reject"
                >
                    <CloseIcon className="w-5 h-5" />
                </button>
                <button 
                    onClick={() => onAccept(user.id)}
                    className="p-2 rounded-full bg-emerald-500 text-white hover:bg-emerald-600 shadow-md transition-colors"
                    title="Accept"
                >
                    <CheckIcon className="w-5 h-5" />
                </button>
            </div>
        </div>
      ));
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
        <div className="bg-surface w-full max-w-md rounded-3xl shadow-2xl max-h-[80vh] flex flex-col overflow-hidden">
            
            {/* Header */}
            <div className="p-4 border-b border-border">
                <div className="flex items-center justify-between mb-2">
                    <h2 className="text-lg font-bold text-textMain">Requests</h2>
                    <button onClick={onClose} className="p-2 rounded-full hover:bg-surfaceHighlight text-textMuted hover:text-textMain">
                        <CloseIcon className="w-6 h-6" />
                    </button>
                </div>

                {/* Tabs */}
                {showFollowTab && (
                    <div className="flex p-1 bg-surfaceHighlight rounded-xl">
                        <button 
                            onClick={() => setActiveTab('bonds')}
                            className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-bold transition-all ${activeTab === 'bonds' ? 'bg-surface shadow-sm text-textMain' : 'text-textMuted hover:text-textMain'}`}
                        >
                            <BondedIcon className="w-4 h-4" />
                            <span>Bonds</span>
                            {pendingBondRequests.length > 0 && (
                                <span className="bg-rose-500 text-white text-[10px] px-1.5 rounded-full">{pendingBondRequests.length}</span>
                            )}
                        </button>
                        <button 
                            onClick={() => setActiveTab('follows')}
                            className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-bold transition-all ${activeTab === 'follows' ? 'bg-surface shadow-sm text-textMain' : 'text-textMuted hover:text-textMain'}`}
                        >
                            <UserIcon className="w-4 h-4" />
                            <span>Follows</span>
                            {pendingFollowRequests.length > 0 && (
                                <span className="bg-rose-500 text-white text-[10px] px-1.5 rounded-full">{pendingFollowRequests.length}</span>
                            )}
                        </button>
                    </div>
                )}
            </div>

            {/* List */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {(!showFollowTab || activeTab === 'bonds') ? (
                     renderList(pendingBondRequests, onAcceptBond, onRejectBond, 'No pending bond requests')
                ) : (
                     renderList(pendingFollowRequests, onAcceptFollow, onRejectFollow, 'No pending follow requests')
                )}
            </div>
        </div>
    </div>
  );
};

export default BondRequestsModal;
