
import React, { useState, useRef, useEffect } from 'react';
import ReactDOM from 'react-dom';
import { Post } from '../types';
import MoreHorizontalIcon from './icons/MoreHorizontalIcon';
import PinIcon from './icons/PinIcon';
import EditIcon from './icons/EditIcon';
import TrashIcon from './icons/TrashIcon';

interface PostOptionsMenuProps {
  post: Post;
  isAuthor: boolean;
  onDelete?: (postId: string) => void;
  onEdit?: (post: Post) => void;
  onPin?: (postId: string) => void;
}

interface MenuPosition {
  top?: number | string;
  bottom?: number | string;
  right?: number | string;
}

const PostOptionsMenu: React.FC<PostOptionsMenuProps> = ({ post, isAuthor, onDelete, onEdit, onPin }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [position, setPosition] = useState<MenuPosition>({});
  const [originClass, setOriginClass] = useState('origin-top-right');
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const portalRoot = document.getElementById('portal-root');

  const handleToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect();
      const spaceBelow = window.innerHeight - rect.bottom;
      const estimatedMenuHeight = 160; // Approximate height for a 3-item menu with padding
      const spaceAbove = rect.top;

      // Decide whether to open upwards
      if (spaceBelow < estimatedMenuHeight && spaceAbove > estimatedMenuHeight) {
        setPosition({
          bottom: window.innerHeight - rect.top + 8, // 8px margin from button
          right: window.innerWidth - rect.right,
        });
        setOriginClass('origin-bottom-right');
      } else {
        // Default to opening downwards
        setPosition({
          top: rect.bottom + 8,
          right: window.innerWidth - rect.right,
        });
        setOriginClass('origin-top-right');
      }
    }
    setIsOpen(!isOpen);
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  const MenuContent = () => (
    <div
      ref={menuRef}
      style={{ 
        top: position.top, 
        bottom: position.bottom,
        right: position.right,
      }}
      className={`fixed z-[200] w-48 bg-surface dark:bg-zinc-900 backdrop-blur-xl rounded-[22px] shadow-pop border border-border dark:border-white/10 overflow-hidden animate-pop ${originClass}`}
    >
      <div className="py-2">
        {isAuthor && onPin && (
          <button onClick={() => { setIsOpen(false); onPin(post.id); }} className="w-full text-left px-5 py-2.5 text-sm font-bold text-textMain hover:bg-surfaceHighlight flex items-center gap-3 transition-colors">
            <PinIcon className="w-4 h-4 opacity-40" /> {post.isPinned ? 'Unpin Post' : 'Pin to Profile'}
          </button>
        )}
        {isAuthor && onEdit && (
          <button onClick={() => { setIsOpen(false); onEdit(post); }} className="w-full text-left px-5 py-2.5 text-sm font-bold text-textMain hover:bg-surfaceHighlight flex items-center gap-3 transition-colors">
            <EditIcon className="w-4 h-4 opacity-40" /> Edit
          </button>
        )}
        {isAuthor && onDelete && (
          <button onClick={() => { setIsOpen(false); onDelete(post.id); }} className="w-full text-left px-5 py-2.5 text-sm font-bold text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/10 flex items-center gap-3 transition-colors">
            <TrashIcon className="w-4 h-4" /> Delete
          </button>
        )}
        {!isAuthor && (
          <>
            <button className="w-full text-left px-5 py-2.5 text-sm font-bold text-textMain hover:bg-surfaceHighlight flex items-center gap-3 transition-colors">Not interested</button>
            <button className="w-full text-left px-5 py-2.5 text-sm font-bold text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/10 flex items-center gap-3 transition-colors">Report Post</button>
          </>
        )}
      </div>
    </div>
  );

  return (
    <>
      <button
        ref={buttonRef}
        onClick={handleToggle}
        className={`w-10 h-10 flex items-center justify-center rounded-2xl transition-all active:scale-90 ${isOpen ? 'bg-primary-500 text-white shadow-lg' : 'text-textMuted hover:text-textMain hover:bg-surfaceHighlight'}`}
        aria-label="Post Options"
      >
        <MoreHorizontalIcon className="w-5 h-5" />
      </button>
      {isOpen && portalRoot && ReactDOM.createPortal(<MenuContent />, portalRoot)}
    </>
  );
};

export default PostOptionsMenu;
