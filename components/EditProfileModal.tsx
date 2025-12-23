
import React, { useState, useEffect } from 'react';
import { User, UserLink } from '../types';
import CloseIcon from './icons/CloseIcon';
import CameraIcon from './icons/CameraIcon';
import ImageIcon from './icons/ImageIcon';
import LockIcon from './icons/LockIcon';
import GlobeIcon from './icons/GlobeIcon';
import PlusIcon from './icons/PlusIcon';
import TrashIcon from './icons/TrashIcon';

interface EditProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: User;
  onUpdateProfile: (updatedUser: Partial<User>) => void;
}

const EditProfileModal: React.FC<EditProfileModalProps> = ({ isOpen, onClose, currentUser, onUpdateProfile }) => {
  const [name, setName] = useState('');
  const [bio, setBio] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [coverUrl, setCoverUrl] = useState('');
  const [isPrivate, setIsPrivate] = useState(false);
  const [links, setLinks] = useState<UserLink[]>([]);
  
  const [newLinkLabel, setNewLinkLabel] = useState('');
  const [newLinkUrl, setNewLinkUrl] = useState('');

  // Initialize state from current user data
  useEffect(() => {
    if (isOpen && currentUser) {
      setName(currentUser.name);
      setBio(currentUser.bio || '');
      setAvatarUrl(currentUser.avatarUrl);
      setCoverUrl(currentUser.coverUrl || '');
      setIsPrivate(currentUser.isPrivate || false);
      setLinks(currentUser.links || []);
    }
  }, [isOpen, currentUser]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>, type: 'avatar' | 'cover') => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (type === 'avatar') setAvatarUrl(reader.result as string);
        else setCoverUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAddLink = () => {
      if (newLinkLabel.trim() && newLinkUrl.trim()) {
          const newLink: UserLink = {
              id: `link-${Date.now()}`,
              label: newLinkLabel.trim(),
              url: newLinkUrl.trim().startsWith('http') ? newLinkUrl.trim() : `https://${newLinkUrl.trim()}`
          };
          setLinks([...links, newLink]);
          setNewLinkLabel('');
          setNewLinkUrl('');
      }
  };

  const handleRemoveLink = (id: string) => {
      setLinks(links.filter(l => l.id !== id));
  };

  const handleSave = () => {
      onUpdateProfile({
          name,
          bio,
          avatarUrl,
          coverUrl,
          isPrivate,
          links
      });
      onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
        <div className="bg-surface w-full max-w-lg rounded-3xl shadow-2xl max-h-[90vh] flex flex-col overflow-hidden">
            
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-border">
                <h2 className="text-lg font-bold text-textMain">Edit Profile</h2>
                <button onClick={onClose} className="p-2 rounded-full hover:bg-surfaceHighlight text-textMuted hover:text-textMain">
                    <CloseIcon className="w-6 h-6" />
                </button>
            </div>

            {/* Scrollable Content */}
            <div className="flex-1 overflow-y-auto p-4 space-y-6">
                
                {/* Images Section */}
                <div className="space-y-4">
                    <div className="relative h-40 rounded-xl overflow-hidden group bg-surfaceHighlight">
                        {coverUrl ? (
                            <img src={coverUrl} alt="Cover" className="w-full h-full object-cover" />
                        ) : (
                            <div className="w-full h-full flex items-center justify-center text-textMuted">No Cover Photo</div>
                        )}
                        <label className="absolute inset-0 bg-black/30 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
                            <input type="file" accept="image/*" className="hidden" onChange={(e) => handleImageUpload(e, 'cover')} />
                            <div className="bg-black/50 text-white p-2 rounded-full backdrop-blur-md">
                                <CameraIcon className="w-6 h-6" />
                            </div>
                        </label>
                    </div>

                    <div className="flex justify-center -mt-16 relative z-10">
                        <div className="relative w-28 h-28 rounded-full border-4 border-surface group bg-surface">
                            <img src={avatarUrl} alt="Avatar" className="w-full h-full rounded-full object-cover" />
                            <label className="absolute inset-0 bg-black/30 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
                                <input type="file" accept="image/*" className="hidden" onChange={(e) => handleImageUpload(e, 'avatar')} />
                                <div className="bg-black/50 text-white p-2 rounded-full backdrop-blur-md">
                                    <CameraIcon className="w-5 h-5" />
                                </div>
                            </label>
                        </div>
                    </div>
                </div>

                {/* Info Section */}
                <div className="space-y-4">
                    <div>
                        <label className="text-xs font-bold text-textMuted uppercase tracking-wider mb-1 block">Display Name</label>
                        <input 
                            type="text" 
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className="w-full bg-surfaceHighlight border border-border rounded-xl px-4 py-3 text-textMain focus:outline-none focus:border-primary-500 transition-colors"
                            placeholder="Your Name"
                        />
                    </div>
                    
                    <div>
                        <label className="text-xs font-bold text-textMuted uppercase tracking-wider mb-1 block">Bio</label>
                        <textarea 
                            value={bio}
                            onChange={(e) => setBio(e.target.value)}
                            className="w-full bg-surfaceHighlight border border-border rounded-xl px-4 py-3 text-textMain focus:outline-none focus:border-primary-500 transition-colors min-h-[100px] resize-none"
                            placeholder="Tell the world about yourself..."
                        />
                    </div>
                </div>

                {/* Links Section */}
                <div className="space-y-3">
                    <label className="text-xs font-bold text-textMuted uppercase tracking-wider block">Links</label>
                    
                    {links.map(link => (
                        <div key={link.id} className="flex items-center gap-2 bg-surfaceHighlight p-2 rounded-xl border border-border/50">
                            <div className="flex-1 min-w-0">
                                <p className="text-xs font-bold text-textMain truncate">{link.label}</p>
                                <p className="text-[10px] text-textMuted truncate">{link.url}</p>
                            </div>
                            <button onClick={() => handleRemoveLink(link.id)} className="p-2 text-rose-500 hover:bg-rose-50 rounded-lg">
                                <TrashIcon className="w-4 h-4" />
                            </button>
                        </div>
                    ))}

                    <div className="flex gap-2">
                        <input 
                            type="text" 
                            value={newLinkLabel} 
                            onChange={(e) => setNewLinkLabel(e.target.value)}
                            placeholder="Label (e.g. Website)"
                            className="flex-1 bg-surfaceHighlight border border-border rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-primary-500"
                        />
                        <input 
                            type="text" 
                            value={newLinkUrl} 
                            onChange={(e) => setNewLinkUrl(e.target.value)}
                            placeholder="URL"
                            className="flex-[2] bg-surfaceHighlight border border-border rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-primary-500"
                        />
                        <button onClick={handleAddLink} className="p-2 bg-primary-500 text-white rounded-xl hover:bg-primary-600 transition-colors">
                            <PlusIcon className="w-5 h-5" />
                        </button>
                    </div>
                </div>

                {/* Privacy Toggle */}
                <div className="bg-surfaceHighlight rounded-xl p-4 flex items-center justify-between border border-border">
                    <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-full ${isPrivate ? 'bg-textMain text-background' : 'bg-surface text-textMuted'}`}>
                            {isPrivate ? <LockIcon className="w-5 h-5" /> : <GlobeIcon className="w-5 h-5" />}
                        </div>
                        <div>
                            <p className="font-bold text-textMain text-sm">{isPrivate ? 'Private Profile' : 'Public Profile'}</p>
                            <p className="text-xs text-textMuted">
                                {isPrivate 
                                    ? 'Only bonded users and followers can see your posts.' 
                                    : 'Anyone can see your posts and follow you.'}
                            </p>
                        </div>
                    </div>
                    <button 
                        onClick={() => setIsPrivate(!isPrivate)}
                        className={`w-12 h-7 rounded-full transition-colors relative ${isPrivate ? 'bg-primary-500' : 'bg-gray-300 dark:bg-zinc-700'}`}
                    >
                        <div className={`absolute top-1 w-5 h-5 bg-white rounded-full shadow-sm transition-all duration-200 ${isPrivate ? 'left-6' : 'left-1'}`}></div>
                    </button>
                </div>
            </div>

            {/* Footer */}
            <div className="p-4 border-t border-border bg-surface flex justify-end gap-3">
                <button onClick={onClose} className="px-6 py-2.5 rounded-xl font-bold text-sm text-textMuted hover:bg-surfaceHighlight transition-colors">
                    Cancel
                </button>
                <button onClick={handleSave} className="px-6 py-2.5 rounded-xl font-bold text-sm bg-primary-600 text-white hover:bg-primary-500 shadow-lg shadow-primary-500/20 transition-colors">
                    Save Changes
                </button>
            </div>
        </div>
    </div>
  );
};

export default EditProfileModal;
